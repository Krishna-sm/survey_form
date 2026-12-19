use std::collections::HashSet;
use std::thread;
use std::time::Duration;

use chrono::{DateTime, Datelike, Duration as ChronoDuration, Local, NaiveDateTime, Utc, Weekday};
use diesel::sqlite::SqliteConnection;
use tauri::{AppHandle, Manager};
use tauri_plugin_notification::{NotificationExt, PermissionState};

use crate::db::DbState;
use crate::db::models::AlarmTemplateDto;
use crate::db::repository;

const POLL_INTERVAL_SECS: u64 = 5;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct UpcomingAlert {
    pub template_id: String,
    pub time_label: String,
    pub scheduled_for: String,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct DueTrigger {
    pub template: AlarmTemplateDto,
    pub scheduled_for: String,
    pub is_snooze: bool,
}

#[derive(Debug, Default)]
pub struct TickEvaluation {
    pub upcoming: Vec<UpcomingAlert>,
    pub due: Option<DueTrigger>,
    pub notifications_enabled: bool,
}

fn weekday_key(weekday: Weekday) -> &'static str {
    match weekday {
        Weekday::Mon => "mon",
        Weekday::Tue => "tue",
        Weekday::Wed => "wed",
        Weekday::Thu => "thu",
        Weekday::Fri => "fri",
        Weekday::Sat => "sat",
        Weekday::Sun => "sun",
    }
}

pub(crate) fn matches_weekday(weekdays: &[String], weekday: Weekday) -> bool {
    let key = weekday_key(weekday);
    weekdays.is_empty() || weekdays.iter().any(|item| item == key)
}

/// Format 24-hour `"HH:mm"` into 12-hour `"hh:mm AM/PM"` for notifications and window titles.
pub fn format_time_12h(time24: &str) -> String {
    let mut parts = time24.split(':');
    let Ok(hour24) = parts.next().unwrap_or("0").parse::<u32>() else {
        return time24.to_string();
    };
    let minute = parts.next().unwrap_or("00");
    let period = if hour24 >= 12 { "PM" } else { "AM" };
    let hour12 = if hour24.is_multiple_of(12) {
        12
    } else {
        hour24 % 12
    };
    format!("{hour12:02}:{minute:0>2} {period}")
}

pub(crate) fn slot_key(local_dt: NaiveDateTime, alarm_time: &str) -> String {
    format!("{}T{}", local_dt.format("%Y-%m-%d"), alarm_time)
}

/// Evaluate upcoming 1-minute notifications and whether an alarm or snooze is currently due.
pub fn evaluate_tick(
    conn: &mut SqliteConnection,
    now_local: NaiveDateTime,
    now_utc: DateTime<Utc>,
    notified_upcoming: &mut HashSet<(String, String)>,
) -> Result<TickEvaluation, String> {
    let mut result = TickEvaluation {
        notifications_enabled: repository::get_app_settings(conn)?.notifications_enabled,
        ..TickEvaluation::default()
    };
    let templates = repository::list_alarm_templates(conn)?;
    let next_minute_local = now_local + ChronoDuration::minutes(1);
    let next_hhmm = next_minute_local.format("%H:%M").to_string();
    let current_hhmm = now_local.format("%H:%M").to_string();

    for template in &templates {
        if !template.is_enabled {
            continue;
        }
        if template.alarm_time == next_hhmm
            && matches_weekday(&template.weekdays, next_minute_local.weekday())
        {
            let upcoming_slot = slot_key(next_minute_local, &template.alarm_time);
            let completed = repository::has_schedule_response(conn, &template.id, &upcoming_slot)?;
            let snoozed = repository::has_unresolved_snooze(conn, &template.id)?;
            let dedup_key = (template.id.clone(), upcoming_slot.clone());
            if !completed && !snoozed && notified_upcoming.insert(dedup_key) {
                result.upcoming.push(UpcomingAlert {
                    template_id: template.id.clone(),
                    time_label: format_time_12h(&template.alarm_time),
                    scheduled_for: upcoming_slot,
                });
            }
        }
    }

    // Priority 1: active snoozes whose snooze_until has arrived.
    let due_snoozes = repository::list_due_unresolved_snoozes(conn, now_utc)?;
    for snooze in due_snoozes {
        if let Some(template) = templates
            .iter()
            .find(|tpl| tpl.id == snooze.template_id && tpl.is_enabled)
        {
            let scheduled_for = slot_key(now_local, &template.alarm_time);
            if !repository::has_schedule_response(conn, &template.id, &scheduled_for)? {
                result.due = Some(DueTrigger {
                    template: template.clone(),
                    scheduled_for,
                    is_snooze: true,
                });
                return Ok(result);
            }
            // Slot already completed: clean up stale snooze record.
            let _ = repository::resolve_active_snoozes_for_template(conn, &template.id);
        }
    }

    // Priority 2: scheduled alarms matching current HH:mm + weekday, not completed or snoozed.
    for template in templates {
        if !template.is_enabled {
            continue;
        }
        if template.alarm_time == current_hhmm
            && matches_weekday(&template.weekdays, now_local.weekday())
        {
            let scheduled_for = slot_key(now_local, &template.alarm_time);
            let completed = repository::has_schedule_response(conn, &template.id, &scheduled_for)?;
            let snoozed = repository::has_unresolved_snooze(conn, &template.id)?;
            if !completed && !snoozed {
                result.due = Some(DueTrigger {
                    template,
                    scheduled_for,
                    is_snooze: false,
                });
                break;
            }
        }
    }

    Ok(result)
}

/// Send a native OS notification cleanly without crashing if permissions are unavailable.
pub fn send_notification(app: &AppHandle, title: &str, body: &str) {
    let _ = app.notification().builder().title(title).body(body).show();
}

fn ensure_notification_permission(app: &AppHandle) {
    if let Ok(state) = app.notification().permission_state() {
        if state == PermissionState::Prompt || state == PermissionState::PromptWithRationale {
            let _ = app.notification().request_permission();
        }
    }
}

/// Spawn the background scheduler thread checking scheduled alarms & active snoozes every 5s.
pub fn start_scheduler(app: AppHandle) {
    ensure_notification_permission(&app);

    thread::spawn(move || {
        let mut notified_upcoming: HashSet<(String, String)> = HashSet::new();

        loop {
            let evaluation = {
                let db_state = app.state::<DbState>();
                let result = match db_state.0.lock() {
                    Ok(mut conn) => evaluate_tick(
                        &mut conn,
                        Local::now().naive_local(),
                        Utc::now(),
                        &mut notified_upcoming,
                    ),
                    Err(_) => Err("Database connection lock poisoned".to_string()),
                };
                result
            };

            if let Ok(tick) = evaluation {
                if tick.notifications_enabled {
                    for alert in tick.upcoming {
                        send_notification(
                            &app,
                            "Upcoming Alarm",
                            &format!("Alarm scheduled at {} is coming up.", alert.time_label),
                        );
                    }
                }

                if let Some(trigger) = tick.due {
                    if app.get_webview_window("alarm-popup").is_none() {
                        let time_label = format_time_12h(&trigger.template.alarm_time);
                        if tick.notifications_enabled {
                            let notification_body = if trigger.is_snooze {
                                format!("Snoozed alarm ({time_label}) is ready.")
                            } else {
                                format!("Alarm for {time_label} is active.")
                            };
                            send_notification(&app, "Daily Survey", &notification_body);
                        }

                        let _ = crate::show_alert_window(
                            &app,
                            trigger.template.id,
                            time_label,
                            Some(trigger.scheduled_for),
                            true,
                        );
                    }
                }
            }

            thread::sleep(Duration::from_secs(POLL_INTERVAL_SECS));
        }
    });
}

#[cfg(test)]
mod tests {
    use chrono::TimeZone;

    use super::*;
    use crate::db::init_in_memory;
    use crate::db::models::{
        CreateAlarmTemplateInput, CreateScheduleResponseInput, CreateSnoozeInput,
    };

    #[test]
    fn evaluates_upcoming_notification_due_trigger_and_completion_dedup() {
        let mut conn = init_in_memory();
        let mut notified = HashSet::new();

        let template = repository::create_alarm_template(
            &mut conn,
            CreateAlarmTemplateInput {
                alarm_time: "10:45".to_string(),
                snooze_minutes: Some(10),
                is_enabled: Some(true),
                weekdays: Some(vec!["fri".to_string()]),
                todos: None,
            },
        )
        .expect("create template");

        // 2026-12-18 is a Friday. At 10:44 local, emit upcoming notification once.
        let dt_1044 = NaiveDateTime::parse_from_str("2026-12-18 10:44:10", "%Y-%m-%d %H:%M:%S")
            .expect("valid dt");
        let utc_now = Utc.with_ymd_and_hms(2026, 12, 18, 5, 14, 10).unwrap();

        let first = evaluate_tick(&mut conn, dt_1044, utc_now, &mut notified).unwrap();
        assert_eq!(first.upcoming.len(), 1);
        assert_eq!(first.upcoming[0].time_label, "10:45 AM");
        assert!(first.due.is_none());

        let second = evaluate_tick(&mut conn, dt_1044, utc_now, &mut notified).unwrap();
        assert!(second.upcoming.is_empty());

        // At 10:45 Friday -> due trigger fires.
        let dt_1045 = NaiveDateTime::parse_from_str("2026-12-18 10:45:00", "%Y-%m-%d %H:%M:%S")
            .expect("valid dt");
        let due_tick = evaluate_tick(&mut conn, dt_1045, utc_now, &mut notified).unwrap();
        let trigger = due_tick.due.expect("alarm should be due");
        assert_eq!(trigger.template.id, template.id);
        assert_eq!(trigger.scheduled_for, "2026-12-18T10:45");
        assert!(!trigger.is_snooze);

        // Once completed for 2026-12-18T10:45, it does NOT fire again on that slot.
        repository::create_schedule_response(
            &mut conn,
            CreateScheduleResponseInput {
                template_id: template.id.clone(),
                scheduled_for: "2026-12-18T10:45".to_string(),
                checked_items: vec![],
                status: None,
                note: None,
            },
        )
        .expect("complete");

        let after_complete = evaluate_tick(&mut conn, dt_1045, utc_now, &mut notified).unwrap();
        assert!(after_complete.due.is_none());

        // Saturday 10:45 does not match "fri".
        let sat_1045 = NaiveDateTime::parse_from_str("2026-12-19 10:45:00", "%Y-%m-%d %H:%M:%S")
            .expect("valid dt");
        assert!(
            evaluate_tick(&mut conn, sat_1045, utc_now, &mut notified)
                .unwrap()
                .due
                .is_none()
        );

        // Next Friday 10:45 DOES trigger again!
        let next_fri_1045 =
            NaiveDateTime::parse_from_str("2026-12-25 10:45:00", "%Y-%m-%d %H:%M:%S")
                .expect("valid dt");
        let next_due = evaluate_tick(&mut conn, next_fri_1045, utc_now, &mut notified).unwrap();
        assert_eq!(
            next_due.due.expect("next Friday due").scheduled_for,
            "2026-12-25T10:45"
        );
    }

    #[test]
    fn snooze_suppresses_base_trigger_and_refires_when_snooze_until_arrives() {
        let mut conn = init_in_memory();
        let mut notified = HashSet::new();

        let template = repository::create_alarm_template(
            &mut conn,
            CreateAlarmTemplateInput {
                alarm_time: "10:45".to_string(),
                snooze_minutes: Some(10),
                is_enabled: Some(true),
                weekdays: Some(vec!["fri".to_string()]),
                todos: None,
            },
        )
        .expect("create template");

        let snooze = repository::create_snooze(
            &mut conn,
            CreateSnoozeInput {
                template_id: template.id.clone(),
                snooze_minutes: 10,
            },
        )
        .expect("create snooze");

        let dt_1045 = NaiveDateTime::parse_from_str("2026-12-18 10:45:00", "%Y-%m-%d %H:%M:%S")
            .expect("valid dt");
        let snooze_until = DateTime::parse_from_rfc3339(&snooze.snooze_until)
            .unwrap()
            .with_timezone(&Utc);

        // Before snooze_until: suppressed (neither base alarm nor snooze triggers).
        let before = evaluate_tick(
            &mut conn,
            dt_1045,
            snooze_until - ChronoDuration::seconds(30),
            &mut notified,
        )
        .unwrap();
        assert!(before.due.is_none());

        // At snooze_until: snooze fires!
        let at_due = evaluate_tick(&mut conn, dt_1045, snooze_until, &mut notified).unwrap();
        let trigger = at_due.due.expect("snooze should fire");
        assert!(trigger.is_snooze);
        assert_eq!(trigger.template.id, template.id);
        assert!(at_due.notifications_enabled);

        repository::update_app_settings(
            &mut conn,
            crate::db::models::UpdateAppSettingsInput {
                theme: "system".to_string(),
                notifications_enabled: false,
                default_snooze_minutes: None,
                default_notes: vec![],
            },
        )
        .expect("disable notifications");
        let muted = evaluate_tick(&mut conn, dt_1045, snooze_until, &mut notified).unwrap();
        assert!(!muted.notifications_enabled);
    }
}
