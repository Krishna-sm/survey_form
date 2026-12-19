use chrono::{DateTime, Duration, Utc};
use diesel::prelude::*;
use diesel::sqlite::SqliteConnection;
use uuid::Uuid;

use super::models::{
    AlarmTemplateDto, AlarmTemplateRow, AlarmTodoDto, AlarmTodoInput, AppSettingsDto,
    AppSettingsRow, CreateAlarmTemplateInput, CreateScheduleResponseInput, CreateSnoozeInput,
    HistoryEntryDto, NewAlarmTemplateRow, NewScheduleResponseRow, NewSnoozeRow,
    ScheduleResponseDto, ScheduleResponseRow, SnoozeDto, SnoozeRow, UpdateAlarmTemplateInput,
    UpdateAlarmTemplateRow, UpdateAppSettingsInput, UpsertAppSettingsRow,
};
use super::schema::{alarm_templates, app_settings, schedule_response, snooze};

const DEFAULT_SETTINGS_ID: &str = "default";

fn next_id() -> String {
    Uuid::new_v4().to_string()
}

fn now_iso() -> String {
    Utc::now().to_rfc3339()
}

fn normalize_todos(inputs: Vec<AlarmTodoInput>) -> Vec<AlarmTodoDto> {
    inputs
        .into_iter()
        .map(|todo| {
            let id = todo
                .id
                .filter(|existing| !existing.trim().is_empty())
                .unwrap_or_else(next_id);
            AlarmTodoDto {
                id,
                label: todo.label,
            }
        })
        .collect()
}

/// List all alarm templates ordered newest-updated first.
pub fn list_alarm_templates(conn: &mut SqliteConnection) -> Result<Vec<AlarmTemplateDto>, String> {
    let rows = alarm_templates::table
        .order(alarm_templates::updated_at.desc())
        .select(AlarmTemplateRow::as_select())
        .load(conn)
        .map_err(|err| err.to_string())?;

    rows.into_iter().map(AlarmTemplateDto::try_from).collect()
}

/// Fetch a single alarm template by ID; returns `Ok(None)` if not found.
pub fn get_alarm_template(
    conn: &mut SqliteConnection,
    template_id: &str,
) -> Result<Option<AlarmTemplateDto>, String> {
    let row = alarm_templates::table
        .find(template_id)
        .select(AlarmTemplateRow::as_select())
        .first(conn)
        .optional()
        .map_err(|err| err.to_string())?;

    row.map(AlarmTemplateDto::try_from).transpose()
}

/// Insert a new alarm template with Rust-generated UUIDs for the record and any new todo items.
pub fn create_alarm_template(
    conn: &mut SqliteConnection,
    input: CreateAlarmTemplateInput,
) -> Result<AlarmTemplateDto, String> {
    let now = now_iso();
    let todos = normalize_todos(input.todos.unwrap_or_default());
    let weekdays = input.weekdays.unwrap_or_default();

    let new_row = NewAlarmTemplateRow {
        id: next_id(),
        alarm_time: input.alarm_time,
        snooze_minutes: input.snooze_minutes,
        is_enabled: input.is_enabled.unwrap_or(true),
        weekdays_json: serde_json::to_string(&weekdays).map_err(|e| e.to_string())?,
        todos_json: serde_json::to_string(&todos).map_err(|e| e.to_string())?,
        created_at: now.clone(),
        updated_at: now,
    };

    let inserted = diesel::insert_into(alarm_templates::table)
        .values(&new_row)
        .returning(AlarmTemplateRow::as_returning())
        .get_result(conn)
        .map_err(|err| err.to_string())?;

    AlarmTemplateDto::try_from(inserted)
}

/// Update an existing alarm template by ID; new todo items without IDs receive Rust-generated UUIDs.
pub fn update_alarm_template(
    conn: &mut SqliteConnection,
    input: UpdateAlarmTemplateInput,
) -> Result<AlarmTemplateDto, String> {
    let todos = normalize_todos(input.todos);
    let changeset = UpdateAlarmTemplateRow {
        alarm_time: input.alarm_time,
        is_enabled: input.is_enabled,
        weekdays_json: serde_json::to_string(&input.weekdays).map_err(|e| e.to_string())?,
        todos_json: serde_json::to_string(&todos).map_err(|e| e.to_string())?,
        updated_at: now_iso(),
    };

    let updated = diesel::update(alarm_templates::table.find(&input.id))
        .set((
            &changeset,
            alarm_templates::snooze_minutes.eq(input.snooze_minutes),
        ))
        .returning(AlarmTemplateRow::as_returning())
        .get_result(conn)
        .map_err(|err| err.to_string())?;

    AlarmTemplateDto::try_from(updated)
}

/// Toggle `is_enabled` on an alarm template and refresh `updated_at`.
pub fn toggle_alarm_template(
    conn: &mut SqliteConnection,
    template_id: &str,
    enabled: bool,
) -> Result<AlarmTemplateDto, String> {
    let updated = diesel::update(alarm_templates::table.find(template_id))
        .set((
            alarm_templates::is_enabled.eq(enabled),
            alarm_templates::updated_at.eq(now_iso()),
        ))
        .returning(AlarmTemplateRow::as_returning())
        .get_result(conn)
        .map_err(|err| err.to_string())?;

    AlarmTemplateDto::try_from(updated)
}

/// Delete an alarm template by ID (cascades to `schedule_response` and `snooze`).
pub fn delete_alarm_template(
    conn: &mut SqliteConnection,
    template_id: &str,
) -> Result<bool, String> {
    let deleted = diesel::delete(alarm_templates::table.find(template_id))
        .execute(conn)
        .map_err(|err| err.to_string())?;
    Ok(deleted > 0)
}

fn normalize_note(note: Option<String>) -> Option<String> {
    note.and_then(|value| {
        let trimmed = value.trim();
        if trimmed.is_empty() {
            None
        } else {
            Some(trimmed.to_string())
        }
    })
}

/// Record a schedule response row with a Rust-generated UUID.
pub fn create_schedule_response(
    conn: &mut SqliteConnection,
    input: CreateScheduleResponseInput,
) -> Result<ScheduleResponseDto, String> {
    let new_row = NewScheduleResponseRow {
        id: next_id(),
        template_id: input.template_id,
        scheduled_for: input.scheduled_for,
        checked_items_json: serde_json::to_string(&input.checked_items)
            .map_err(|e| e.to_string())?,
        status: input.status.unwrap_or_else(|| "completed".to_string()),
        completed_at: now_iso(),
        note: normalize_note(input.note),
    };

    let inserted = diesel::insert_into(schedule_response::table)
        .values(&new_row)
        .on_conflict((
            schedule_response::template_id,
            schedule_response::scheduled_for,
        ))
        .do_nothing()
        .returning(ScheduleResponseRow::as_returning())
        .get_result(conn)
        .optional()
        .map_err(|err| err.to_string())?;

    let row = match inserted {
        Some(row) => row,
        None => schedule_response::table
            .filter(schedule_response::template_id.eq(&new_row.template_id))
            .filter(schedule_response::scheduled_for.eq(&new_row.scheduled_for))
            .select(ScheduleResponseRow::as_select())
            .first(conn)
            .map_err(|err| err.to_string())?,
    };

    ScheduleResponseDto::try_from(row)
}

/// List recorded schedule responses, optionally filtered by `template_id`.
pub fn list_schedule_responses(
    conn: &mut SqliteConnection,
    template_id_filter: Option<&str>,
) -> Result<Vec<ScheduleResponseDto>, String> {
    let mut query = schedule_response::table.into_boxed();
    if let Some(tid) = template_id_filter {
        query = query.filter(schedule_response::template_id.eq(tid));
    }

    let rows = query
        .order(schedule_response::completed_at.desc())
        .select(ScheduleResponseRow::as_select())
        .load(conn)
        .map_err(|err| err.to_string())?;

    rows.into_iter()
        .map(ScheduleResponseDto::try_from)
        .collect()
}

/// List read-only history entries joined with parent alarm time and checklist snapshot, newest first.
pub fn list_history_entries(
    conn: &mut SqliteConnection,
    template_id_filter: Option<&str>,
) -> Result<Vec<HistoryEntryDto>, String> {
    let mut query = schedule_response::table
        .inner_join(alarm_templates::table)
        .into_boxed();
    if let Some(tid) = template_id_filter {
        query = query.filter(schedule_response::template_id.eq(tid));
    }

    let rows: Vec<(ScheduleResponseRow, AlarmTemplateRow)> = query
        .order((
            schedule_response::scheduled_for.desc(),
            schedule_response::completed_at.desc(),
        ))
        .select((
            ScheduleResponseRow::as_select(),
            AlarmTemplateRow::as_select(),
        ))
        .load(conn)
        .map_err(|err| err.to_string())?;

    rows.into_iter()
        .map(|(resp, tpl)| {
            let checked_items: Vec<AlarmTodoDto> =
                serde_json::from_str(&resp.checked_items_json).map_err(|e| e.to_string())?;
            let checklist_items: Vec<AlarmTodoDto> =
                serde_json::from_str(&tpl.todos_json).map_err(|e| e.to_string())?;
            Ok(HistoryEntryDto {
                id: resp.id,
                template_id: resp.template_id,
                alarm_time: tpl.alarm_time,
                scheduled_for: resp.scheduled_for,
                checked_items,
                checklist_items,
                status: resp.status,
                completed_at: resp.completed_at,
                note: resp.note,
            })
        })
        .collect()
}

/// Create a snooze record with a Rust-generated UUID and computed `snooze_until` timestamp.
pub fn create_snooze(
    conn: &mut SqliteConnection,
    input: CreateSnoozeInput,
) -> Result<SnoozeDto, String> {
    let now = Utc::now();
    let until = now + Duration::minutes(i64::from(input.snooze_minutes));

    let new_row = NewSnoozeRow {
        id: next_id(),
        template_id: input.template_id,
        snooze_minutes: input.snooze_minutes,
        snooze_until: until.to_rfc3339(),
        created_at: now.to_rfc3339(),
        resolved_at: None,
    };

    let inserted = diesel::insert_into(snooze::table)
        .values(&new_row)
        .returning(SnoozeRow::as_returning())
        .get_result(conn)
        .map_err(|err| err.to_string())?;

    Ok(SnoozeDto::from(inserted))
}

/// List snooze rows, optionally filtered by `template_id` and `active_only` (`resolved_at IS NULL`).
pub fn list_snoozes(
    conn: &mut SqliteConnection,
    template_id_filter: Option<&str>,
    active_only: bool,
) -> Result<Vec<SnoozeDto>, String> {
    let mut query = snooze::table.into_boxed();
    if let Some(tid) = template_id_filter {
        query = query.filter(snooze::template_id.eq(tid));
    }
    if active_only {
        query = query.filter(snooze::resolved_at.is_null());
    }

    let rows = query
        .order(snooze::created_at.desc())
        .select(SnoozeRow::as_select())
        .load(conn)
        .map_err(|err| err.to_string())?;

    Ok(rows.into_iter().map(SnoozeDto::from).collect())
}

/// Mark a snooze record as resolved with the current UTC timestamp.
pub fn resolve_snooze(conn: &mut SqliteConnection, snooze_id: &str) -> Result<SnoozeDto, String> {
    let updated = diesel::update(snooze::table.find(snooze_id))
        .set(snooze::resolved_at.eq(Some(now_iso())))
        .returning(SnoozeRow::as_returning())
        .get_result(conn)
        .map_err(|err| err.to_string())?;

    Ok(SnoozeDto::from(updated))
}

/// Return true if a completion response already exists for `(template_id, scheduled_for)`.
pub fn has_schedule_response(
    conn: &mut SqliteConnection,
    template_id: &str,
    scheduled_for: &str,
) -> Result<bool, String> {
    let count: i64 = schedule_response::table
        .filter(schedule_response::template_id.eq(template_id))
        .filter(schedule_response::scheduled_for.eq(scheduled_for))
        .count()
        .get_result(conn)
        .map_err(|err| err.to_string())?;
    Ok(count > 0)
}

/// Return true if any unresolved snooze row exists for `template_id`.
pub fn has_unresolved_snooze(
    conn: &mut SqliteConnection,
    template_id: &str,
) -> Result<bool, String> {
    let count: i64 = snooze::table
        .filter(snooze::template_id.eq(template_id))
        .filter(snooze::resolved_at.is_null())
        .count()
        .get_result(conn)
        .map_err(|err| err.to_string())?;
    Ok(count > 0)
}

/// List unresolved snooze rows whose `snooze_until <= now_utc`, oldest due first.
pub fn list_due_unresolved_snoozes(
    conn: &mut SqliteConnection,
    now_utc: DateTime<Utc>,
) -> Result<Vec<SnoozeDto>, String> {
    let rows = snooze::table
        .filter(snooze::resolved_at.is_null())
        .order(snooze::snooze_until.asc())
        .select(SnoozeRow::as_select())
        .load(conn)
        .map_err(|err| err.to_string())?;

    let mut due = Vec::new();
    for row in rows {
        let parsed = DateTime::parse_from_rfc3339(&row.snooze_until)
            .map(|dt| dt.with_timezone(&Utc))
            .map_err(|err| err.to_string())?;
        if parsed <= now_utc {
            due.push(SnoozeDto::from(row));
        }
    }
    Ok(due)
}

/// Resolve all open snooze records for a template (used on complete or re-snooze).
pub fn resolve_active_snoozes_for_template(
    conn: &mut SqliteConnection,
    template_id: &str,
) -> Result<usize, String> {
    diesel::update(
        snooze::table
            .filter(snooze::template_id.eq(template_id))
            .filter(snooze::resolved_at.is_null()),
    )
    .set(snooze::resolved_at.eq(Some(now_iso())))
    .execute(conn)
    .map_err(|err| err.to_string())
}

/// Fetch singleton application settings, seeding the `'default'` row if absent.
pub fn get_app_settings(conn: &mut SqliteConnection) -> Result<AppSettingsDto, String> {
    let existing = app_settings::table
        .find(DEFAULT_SETTINGS_ID)
        .select(AppSettingsRow::as_select())
        .first(conn)
        .optional()
        .map_err(|err| err.to_string())?;

    if let Some(row) = existing {
        return AppSettingsDto::try_from(row);
    }

    let initial = UpsertAppSettingsRow {
        id: DEFAULT_SETTINGS_ID.to_string(),
        theme: "system".to_string(),
        notifications_enabled: true,
        default_snooze_minutes: None,
        default_notes_json: "[]".to_string(),
        updated_at: now_iso(),
    };

    let inserted = diesel::insert_into(app_settings::table)
        .values(&initial)
        .returning(AppSettingsRow::as_returning())
        .get_result(conn)
        .map_err(|err| err.to_string())?;

    AppSettingsDto::try_from(inserted)
}

/// Validate and persist singleton application settings, assigning Rust UUIDs to new default notes.
pub fn update_app_settings(
    conn: &mut SqliteConnection,
    input: UpdateAppSettingsInput,
) -> Result<AppSettingsDto, String> {
    if !matches!(input.theme.as_str(), "system" | "light" | "dark") {
        return Err(format!("Invalid appearance theme: {}", input.theme));
    }
    if let Some(mins) = input.default_snooze_minutes {
        if !matches!(mins, 5 | 10 | 15) {
            return Err(format!("Invalid default snooze duration: {mins}"));
        }
    }

    let sanitized_notes: Vec<AlarmTodoInput> = input
        .default_notes
        .into_iter()
        .filter_map(|item| {
            let trimmed = item.label.trim().to_string();
            if trimmed.is_empty() {
                None
            } else {
                Some(AlarmTodoInput {
                    id: item.id,
                    label: trimmed,
                })
            }
        })
        .collect();
    let default_notes = normalize_todos(sanitized_notes);

    let record = UpsertAppSettingsRow {
        id: DEFAULT_SETTINGS_ID.to_string(),
        theme: input.theme,
        notifications_enabled: input.notifications_enabled,
        default_snooze_minutes: input.default_snooze_minutes,
        default_notes_json: serde_json::to_string(&default_notes).map_err(|e| e.to_string())?,
        updated_at: now_iso(),
    };

    let saved = diesel::insert_into(app_settings::table)
        .values(&record)
        .on_conflict(app_settings::id)
        .do_update()
        .set(&record)
        .returning(AppSettingsRow::as_returning())
        .get_result(conn)
        .map_err(|err| err.to_string())?;

    AppSettingsDto::try_from(saved)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db::init_in_memory;

    #[test]
    fn crud_alarm_template_with_rust_generated_ids() {
        let mut conn = init_in_memory();

        let created = create_alarm_template(
            &mut conn,
            CreateAlarmTemplateInput {
                alarm_time: "10:45".to_string(),
                snooze_minutes: Some(10),
                is_enabled: Some(true),
                weekdays: Some(vec!["mon".to_string(), "tue".to_string()]),
                todos: Some(vec![
                    AlarmTodoInput {
                        id: None,
                        label: "Pitch".to_string(),
                    },
                    AlarmTodoInput {
                        id: Some("   ".to_string()),
                        label: "Laptop".to_string(),
                    },
                ]),
            },
        )
        .expect("create template");

        assert!(Uuid::parse_str(&created.id).is_ok());
        assert_eq!(created.todos.len(), 2);
        assert!(Uuid::parse_str(&created.todos[0].id).is_ok());
        assert!(Uuid::parse_str(&created.todos[1].id).is_ok());
        assert_eq!(created.weekdays, vec!["mon", "tue"]);

        let fetched = get_alarm_template(&mut conn, &created.id)
            .expect("get template")
            .expect("template exists");
        assert_eq!(fetched.alarm_time, "10:45");

        let toggled = toggle_alarm_template(&mut conn, &created.id, false).expect("toggle");
        assert!(!toggled.is_enabled);

        let updated = update_alarm_template(
            &mut conn,
            UpdateAlarmTemplateInput {
                id: created.id.clone(),
                alarm_time: "11:00".to_string(),
                snooze_minutes: Some(5),
                is_enabled: Some(true),
                weekdays: vec!["fri".to_string()],
                todos: vec![AlarmTodoInput {
                    id: Some(created.todos[0].id.clone()),
                    label: "Pitch deck".to_string(),
                }],
            },
        )
        .expect("update");
        assert_eq!(updated.alarm_time, "11:00");
        assert_eq!(updated.snooze_minutes, Some(5));
        assert_eq!(updated.todos[0].id, created.todos[0].id);
        assert_eq!(updated.todos[0].label, "Pitch deck");

        let cleared_snooze = update_alarm_template(
            &mut conn,
            UpdateAlarmTemplateInput {
                id: created.id.clone(),
                alarm_time: "11:00".to_string(),
                snooze_minutes: None,
                is_enabled: None,
                weekdays: vec!["fri".to_string()],
                todos: vec![],
            },
        )
        .expect("clear snooze");
        assert_eq!(cleared_snooze.snooze_minutes, None);
        assert!(cleared_snooze.is_enabled);

        let listed = list_alarm_templates(&mut conn).expect("list");
        assert_eq!(listed.len(), 1);

        assert!(delete_alarm_template(&mut conn, &created.id).expect("delete"));
        assert!(!delete_alarm_template(&mut conn, &created.id).expect("delete missing"));
        assert!(
            list_alarm_templates(&mut conn)
                .expect("list empty")
                .is_empty()
        );
    }

    #[test]
    fn crud_schedule_response_and_snooze_with_fk_cascade() {
        let mut conn = init_in_memory();

        let template = create_alarm_template(
            &mut conn,
            CreateAlarmTemplateInput {
                alarm_time: "09:30".to_string(),
                snooze_minutes: Some(10),
                is_enabled: None,
                weekdays: None,
                todos: None,
            },
        )
        .expect("create template");

        let snooze_record = create_snooze(
            &mut conn,
            CreateSnoozeInput {
                template_id: template.id.clone(),
                snooze_minutes: 10,
            },
        )
        .expect("create snooze");
        assert!(Uuid::parse_str(&snooze_record.id).is_ok());
        assert!(snooze_record.resolved_at.is_none());

        let active = list_snoozes(&mut conn, Some(&template.id), true).expect("list active");
        assert_eq!(active.len(), 1);
        assert!(has_unresolved_snooze(&mut conn, &template.id).expect("unresolved"));

        let resolved_count = resolve_active_snoozes_for_template(&mut conn, &template.id)
            .expect("resolve active snoozes");
        assert_eq!(resolved_count, 1);
        assert!(!has_unresolved_snooze(&mut conn, &template.id).expect("no active snooze"));
        assert!(
            list_due_unresolved_snoozes(&mut conn, Utc::now() + Duration::hours(1))
                .expect("due snoozes empty")
                .is_empty()
        );
        assert_eq!(
            list_snoozes(&mut conn, Some(&template.id), false)
                .expect("all snoozes")
                .len(),
            1
        );

        let response = create_schedule_response(
            &mut conn,
            CreateScheduleResponseInput {
                template_id: template.id.clone(),
                scheduled_for: "2026-12-18T09:30".to_string(),
                checked_items: vec![AlarmTodoDto {
                    id: next_id(),
                    label: "Pen".to_string(),
                }],
                status: None,
                note: Some("  Brought backup charger\nReady to present  ".to_string()),
            },
        )
        .expect("create response");
        assert!(Uuid::parse_str(&response.id).is_ok());
        assert_eq!(response.status, "completed");
        assert_eq!(
            response.note.as_deref(),
            Some("Brought backup charger\nReady to present")
        );
        assert!(
            has_schedule_response(&mut conn, &template.id, "2026-12-18T09:30")
                .expect("has response")
        );
        assert!(
            !has_schedule_response(&mut conn, &template.id, "2026-12-19T09:30")
                .expect("no response for next day")
        );

        let responses =
            list_schedule_responses(&mut conn, Some(&template.id)).expect("list responses");
        assert_eq!(responses.len(), 1);
        assert_eq!(responses[0].checked_items[0].label, "Pen");

        let history = list_history_entries(&mut conn, Some(&template.id)).expect("list history");
        assert_eq!(history.len(), 1);
        assert_eq!(history[0].alarm_time, "09:30");
        assert_eq!(history[0].checked_items[0].label, "Pen");
        assert_eq!(
            history[0].note.as_deref(),
            Some("Brought backup charger\nReady to present")
        );

        // Deleting parent template cascades to child schedule_response and snooze rows.
        assert!(delete_alarm_template(&mut conn, &template.id).expect("cascade delete"));
        assert!(
            list_schedule_responses(&mut conn, None)
                .expect("responses cascaded")
                .is_empty()
        );
        assert!(
            list_snoozes(&mut conn, None, false)
                .expect("snoozes cascaded")
                .is_empty()
        );
    }

    #[test]
    fn crud_app_settings_defaults_and_updates() {
        let mut conn = init_in_memory();

        let defaults = get_app_settings(&mut conn).expect("get default settings");
        assert_eq!(defaults.theme, "system");
        assert!(defaults.notifications_enabled);
        assert_eq!(defaults.default_snooze_minutes, None);
        assert!(defaults.default_notes.is_empty());

        let updated = update_app_settings(
            &mut conn,
            UpdateAppSettingsInput {
                theme: "dark".to_string(),
                notifications_enabled: false,
                default_snooze_minutes: Some(10),
                default_notes: vec![
                    AlarmTodoInput {
                        id: None,
                        label: "  Notebook  ".to_string(),
                    },
                    AlarmTodoInput {
                        id: Some("   ".to_string()),
                        label: "   ".to_string(),
                    },
                ],
            },
        )
        .expect("update settings");
        assert_eq!(updated.theme, "dark");
        assert!(!updated.notifications_enabled);
        assert_eq!(updated.default_snooze_minutes, Some(10));
        assert_eq!(updated.default_notes.len(), 1);
        assert_eq!(updated.default_notes[0].label, "Notebook");
        assert!(Uuid::parse_str(&updated.default_notes[0].id).is_ok());

        let reloaded = get_app_settings(&mut conn).expect("reload settings");
        assert_eq!(reloaded.theme, "dark");
        assert!(!reloaded.notifications_enabled);
        assert_eq!(reloaded.default_snooze_minutes, Some(10));
        assert_eq!(reloaded.default_notes[0].id, updated.default_notes[0].id);

        assert!(
            update_app_settings(
                &mut conn,
                UpdateAppSettingsInput {
                    theme: "invalid".to_string(),
                    notifications_enabled: true,
                    default_snooze_minutes: None,
                    default_notes: vec![],
                },
            )
            .is_err()
        );
    }
    #[test]
    fn duplicate_schedule_response_is_idempotent_per_slot() {
        let mut conn = init_in_memory();

        let template = create_alarm_template(
            &mut conn,
            CreateAlarmTemplateInput {
                alarm_time: "09:30".to_string(),
                snooze_minutes: Some(10),
                is_enabled: Some(true),
                weekdays: None,
                todos: None,
            },
        )
        .expect("create template");

        let first = create_schedule_response(
            &mut conn,
            CreateScheduleResponseInput {
                template_id: template.id.clone(),
                scheduled_for: "2026-12-18T09:30".to_string(),
                checked_items: vec![AlarmTodoDto {
                    id: next_id(),
                    label: "Pen".to_string(),
                }],
                status: None,
                note: None,
            },
        )
        .expect("first response");

        let duplicate = create_schedule_response(
            &mut conn,
            CreateScheduleResponseInput {
                template_id: template.id.clone(),
                scheduled_for: "2026-12-18T09:30".to_string(),
                checked_items: vec![AlarmTodoDto {
                    id: next_id(),
                    label: "Laptop".to_string(),
                }],
                status: None,
                note: Some("Ignored duplicate note".to_string()),
            },
        )
        .expect("duplicate response should be idempotent");

        assert_eq!(duplicate.id, first.id);
        assert_eq!(duplicate.completed_at, first.completed_at);
        assert_eq!(duplicate.checked_items, first.checked_items);
        assert_eq!(
            list_schedule_responses(&mut conn, Some(&template.id))
                .expect("list responses")
                .len(),
            1
        );
        assert_eq!(
            list_history_entries(&mut conn, Some(&template.id))
                .expect("list history")
                .len(),
            1
        );

        let next_day = create_schedule_response(
            &mut conn,
            CreateScheduleResponseInput {
                template_id: template.id.clone(),
                scheduled_for: "2026-12-19T09:30".to_string(),
                checked_items: vec![],
                status: None,
                note: Some("   \n  ".to_string()),
            },
        )
        .expect("next day response");
        assert_ne!(next_day.id, first.id);
        assert_eq!(next_day.note, None);
        assert_eq!(
            list_schedule_responses(&mut conn, Some(&template.id))
                .expect("list responses after next day")
                .len(),
            2
        );
    }

    #[test]
    fn unique_schedule_response_migration_deduplicates_existing_rows() {
        use diesel::connection::SimpleConnection;

        let mut conn =
            SqliteConnection::establish(":memory:").expect("Failed to open in-memory SQLite");
        conn.batch_execute("PRAGMA foreign_keys = ON;")
            .expect("enable foreign keys");
        conn.batch_execute(include_str!(
            "../../migrations/20261218000001_init_alarm_tables/up.sql"
        ))
        .expect("init alarm tables");
        conn.batch_execute(include_str!(
            "../../migrations/20261218000002_add_app_settings/up.sql"
        ))
        .expect("add app settings");
        conn.batch_execute(include_str!(
            "../../migrations/20261218000003_add_install_state/up.sql"
        ))
        .expect("add install state");
        conn.batch_execute(include_str!(
            "../../migrations/20261219000001_drop_install_state/up.sql"
        ))
        .expect("drop install state");

        conn.batch_execute(
            "INSERT INTO alarm_templates (id, alarm_time, snooze_minutes, is_enabled, weekdays_json, todos_json, created_at, updated_at)
             VALUES ('tpl-1', '09:30', 10, 1, '[]', '[]', '2026-12-18T00:00:00Z', '2026-12-18T00:00:00Z');
             INSERT INTO schedule_response (id, template_id, scheduled_for, checked_items_json, status, completed_at) VALUES
             ('resp-late', 'tpl-1', '2026-12-18T09:30', '[]', 'completed', '2026-12-18T09:35:00Z'),
             ('resp-early', 'tpl-1', '2026-12-18T09:30', '[{\"id\":\"t1\",\"label\":\"Pen\"}]', 'completed', '2026-12-18T09:31:00Z'),
             ('resp-dup', 'tpl-1', '2026-12-18T09:30', '[]', 'completed', '2026-12-18T09:32:00Z'),
             ('resp-next', 'tpl-1', '2026-12-19T09:30', '[]', 'completed', '2026-12-19T09:31:00Z');",
        )
        .expect("seed duplicate rows");

        conn.batch_execute(include_str!(
            "../../migrations/20261219000002_unique_schedule_response_slot/up.sql"
        ))
        .expect("apply unique migration");
        conn.batch_execute(include_str!(
            "../../migrations/20261219000003_add_schedule_response_note/up.sql"
        ))
        .expect("apply note column migration");

        let remaining = list_schedule_responses(&mut conn, Some("tpl-1")).expect("list remaining");
        assert_eq!(remaining.len(), 2);
        assert!(remaining.iter().all(|r| r.note.is_none()));
        let ids: Vec<&str> = remaining.iter().map(|r| r.id.as_str()).collect();
        assert!(ids.contains(&"resp-early"));
        assert!(ids.contains(&"resp-next"));

        let raw_dup = conn.batch_execute(
            "INSERT INTO schedule_response (id, template_id, scheduled_for, checked_items_json, status, completed_at)
             VALUES ('resp-fail', 'tpl-1', '2026-12-18T09:30', '[]', 'completed', '2026-12-18T09:40:00Z');",
        );
        assert!(
            raw_dup.is_err(),
            "unique index should reject duplicate slot"
        );
    }

    #[test]
    fn nullable_snooze_migration_preserves_parent_and_child_rows() {
        use diesel::connection::SimpleConnection;

        let mut conn =
            SqliteConnection::establish(":memory:").expect("Failed to open in-memory SQLite");
        conn.batch_execute("PRAGMA foreign_keys = ON;")
            .expect("enable foreign keys");
        conn.batch_execute(include_str!(
            "../../migrations/20261218000001_init_alarm_tables/up.sql"
        ))
        .expect("init alarm tables");
        conn.batch_execute(include_str!(
            "../../migrations/20261218000002_add_app_settings/up.sql"
        ))
        .expect("add app settings");
        conn.batch_execute(include_str!(
            "../../migrations/20261218000003_add_install_state/up.sql"
        ))
        .expect("add install state");
        conn.batch_execute(include_str!(
            "../../migrations/20261219000001_drop_install_state/up.sql"
        ))
        .expect("drop install state");
        conn.batch_execute(include_str!(
            "../../migrations/20261219000002_unique_schedule_response_slot/up.sql"
        ))
        .expect("apply unique migration");
        conn.batch_execute(include_str!(
            "../../migrations/20261219000003_add_schedule_response_note/up.sql"
        ))
        .expect("apply note migration");

        conn.batch_execute(
            "INSERT INTO alarm_templates (id, alarm_time, snooze_minutes, is_enabled, weekdays_json, todos_json, created_at, updated_at)
             VALUES ('tpl-keep', '09:30', 10, 1, '[]', '[]', '2026-12-18T00:00:00Z', '2026-12-18T00:00:00Z');
             INSERT INTO schedule_response (id, template_id, scheduled_for, checked_items_json, status, completed_at, note)
             VALUES ('resp-keep', 'tpl-keep', '2026-12-18T09:30', '[]', 'completed', '2026-12-18T09:31:00Z', 'Kept note');
             INSERT INTO snooze (id, template_id, snooze_minutes, snooze_until, created_at, resolved_at)
             VALUES ('snz-keep', 'tpl-keep', 10, '2026-12-18T09:40:00Z', '2026-12-18T09:30:00Z', NULL);",
        )
        .expect("seed rows");

        conn.batch_execute(include_str!(
            "../../migrations/20261219000004_nullable_alarm_snooze/up.sql"
        ))
        .expect("apply nullable snooze migration");

        let tpl = get_alarm_template(&mut conn, "tpl-keep")
            .expect("get template")
            .expect("template survived");
        assert_eq!(tpl.snooze_minutes, Some(10));

        let responses = list_schedule_responses(&mut conn, Some("tpl-keep")).expect("responses");
        assert_eq!(responses.len(), 1);
        assert_eq!(responses[0].note.as_deref(), Some("Kept note"));

        let snoozes = list_snoozes(&mut conn, Some("tpl-keep"), false).expect("snoozes");
        assert_eq!(snoozes.len(), 1);

        let no_snooze = create_alarm_template(
            &mut conn,
            CreateAlarmTemplateInput {
                alarm_time: "12:00".to_string(),
                snooze_minutes: None,
                is_enabled: Some(true),
                weekdays: None,
                todos: None,
            },
        )
        .expect("create alarm without snooze");
        assert_eq!(no_snooze.snooze_minutes, None);
    }
}
