use chrono::{Datelike, Local, NaiveDate};
use tauri::{AppHandle, Emitter, State};

use crate::db::DbState;
use crate::db::daily_logs::{self, DailyLogDto, UpsertDailyLogInput};
use crate::db::models::{
    AlarmTemplateDto, AppSettingsDto, CreateAlarmTemplateInput, CreateScheduleResponseInput,
    CreateSnoozeInput, HistoryEntryDto, ScheduleResponseDto, SnoozeDto, TodayAlarmStatusDto,
    UpdateAlarmTemplateInput, UpdateAppSettingsInput,
};
use crate::db::repository;
use crate::scheduler;

fn with_conn<T>(
    state: &State<'_, DbState>,
    op: impl FnOnce(&mut diesel::SqliteConnection) -> Result<T, String>,
) -> Result<T, String> {
    let mut conn = state
        .0
        .lock()
        .map_err(|_| "Database connection lock poisoned".to_string())?;
    op(&mut conn)
}

#[tauri::command]
pub fn list_alarm_templates(state: State<'_, DbState>) -> Result<Vec<AlarmTemplateDto>, String> {
    with_conn(&state, repository::list_alarm_templates)
}

#[tauri::command]
pub fn get_alarm_template(
    state: State<'_, DbState>,
    id: String,
) -> Result<Option<AlarmTemplateDto>, String> {
    with_conn(&state, |conn| repository::get_alarm_template(conn, &id))
}

#[tauri::command]
pub fn get_today_alarm_status(
    state: State<'_, DbState>,
    template_id: String,
) -> Result<Option<TodayAlarmStatusDto>, String> {
    with_conn(&state, |conn| {
        let Some(template) = repository::get_alarm_template(conn, &template_id)? else {
            return Ok(None);
        };
        let now_local = Local::now().naive_local();
        let scheduled_for = scheduler::slot_key(now_local, &template.alarm_time);
        let is_scheduled_today =
            scheduler::matches_weekday(&template.weekdays, now_local.weekday());
        let is_completed_today =
            repository::has_schedule_response(conn, &template.id, &scheduled_for)?;
        Ok(Some(TodayAlarmStatusDto {
            scheduled_for,
            is_enabled: template.is_enabled,
            is_scheduled_today,
            is_completed_today,
        }))
    })
}

#[tauri::command]
pub fn create_alarm_template(
    state: State<'_, DbState>,
    input: CreateAlarmTemplateInput,
) -> Result<AlarmTemplateDto, String> {
    with_conn(&state, |conn| {
        repository::create_alarm_template(conn, input)
    })
}

#[tauri::command]
pub fn update_alarm_template(
    state: State<'_, DbState>,
    input: UpdateAlarmTemplateInput,
) -> Result<AlarmTemplateDto, String> {
    with_conn(&state, |conn| {
        repository::update_alarm_template(conn, input)
    })
}

#[tauri::command]
pub fn toggle_alarm_template(
    state: State<'_, DbState>,
    id: String,
    is_enabled: bool,
) -> Result<AlarmTemplateDto, String> {
    with_conn(&state, |conn| {
        repository::toggle_alarm_template(conn, &id, is_enabled)
    })
}

#[tauri::command]
pub fn delete_alarm_template(state: State<'_, DbState>, id: String) -> Result<bool, String> {
    with_conn(&state, |conn| repository::delete_alarm_template(conn, &id))
}

#[tauri::command]
pub fn create_schedule_response(
    state: State<'_, DbState>,
    input: CreateScheduleResponseInput,
) -> Result<ScheduleResponseDto, String> {
    with_conn(&state, |conn| {
        repository::create_schedule_response(conn, input)
    })
}

#[tauri::command]
pub fn list_schedule_responses(
    state: State<'_, DbState>,
    template_id: Option<String>,
) -> Result<Vec<ScheduleResponseDto>, String> {
    with_conn(&state, |conn| {
        repository::list_schedule_responses(conn, template_id.as_deref())
    })
}

#[tauri::command]
pub fn list_history_entries(
    state: State<'_, DbState>,
    template_id: Option<String>,
) -> Result<Vec<HistoryEntryDto>, String> {
    with_conn(&state, |conn| {
        repository::list_history_entries(conn, template_id.as_deref())
    })
}

#[tauri::command]
pub fn create_snooze(
    state: State<'_, DbState>,
    input: CreateSnoozeInput,
) -> Result<SnoozeDto, String> {
    with_conn(&state, |conn| repository::create_snooze(conn, input))
}

#[tauri::command]
pub fn list_snoozes(
    state: State<'_, DbState>,
    template_id: Option<String>,
    active_only: Option<bool>,
) -> Result<Vec<SnoozeDto>, String> {
    with_conn(&state, |conn| {
        repository::list_snoozes(conn, template_id.as_deref(), active_only.unwrap_or(false))
    })
}

#[tauri::command]
pub fn resolve_snooze(state: State<'_, DbState>, id: String) -> Result<SnoozeDto, String> {
    with_conn(&state, |conn| repository::resolve_snooze(conn, &id))
}

#[tauri::command]
pub fn get_app_settings(state: State<'_, DbState>) -> Result<AppSettingsDto, String> {
    with_conn(&state, repository::get_app_settings)
}

#[tauri::command]
pub fn update_app_settings(
    app: AppHandle,
    state: State<'_, DbState>,
    input: UpdateAppSettingsInput,
) -> Result<AppSettingsDto, String> {
    let saved = with_conn(&state, |conn| repository::update_app_settings(conn, input))?;
    let _ = app.emit("app-settings-changed", &saved);
    Ok(saved)
}

#[tauri::command]
pub fn get_daily_log(
    state: State<'_, DbState>,
    log_date: NaiveDate,
) -> Result<Option<DailyLogDto>, String> {
    with_conn(&state, |conn| daily_logs::get_daily_log(conn, log_date))
}

#[tauri::command]
pub fn upsert_daily_log(
    state: State<'_, DbState>,
    input: UpsertDailyLogInput,
) -> Result<DailyLogDto, String> {
    with_conn(&state, |conn| daily_logs::upsert_daily_log(conn, input))
}
