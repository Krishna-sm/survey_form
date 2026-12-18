use diesel::prelude::*;
use serde::{Deserialize, Serialize};

use super::schema::{alarm_templates, app_settings, install_state, schedule_response, snooze};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AlarmTodoDto {
    pub id: String,
    pub label: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AlarmTodoInput {
    pub id: Option<String>,
    pub label: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AlarmTemplateDto {
    pub id: String,
    pub alarm_time: String,
    pub snooze_minutes: i32,
    pub is_enabled: bool,
    pub weekdays: Vec<String>,
    pub todos: Vec<AlarmTodoDto>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateAlarmTemplateInput {
    pub alarm_time: String,
    pub snooze_minutes: i32,
    pub is_enabled: Option<bool>,
    pub weekdays: Option<Vec<String>>,
    pub todos: Option<Vec<AlarmTodoInput>>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateAlarmTemplateInput {
    pub id: String,
    pub alarm_time: String,
    pub snooze_minutes: i32,
    pub is_enabled: Option<bool>,
    pub weekdays: Vec<String>,
    pub todos: Vec<AlarmTodoInput>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScheduleResponseDto {
    pub id: String,
    pub template_id: String,
    pub scheduled_for: String,
    pub checked_items: Vec<AlarmTodoDto>,
    pub status: String,
    pub completed_at: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HistoryEntryDto {
    pub id: String,
    pub template_id: String,
    pub alarm_time: String,
    pub scheduled_for: String,
    pub checked_items: Vec<AlarmTodoDto>,
    pub checklist_items: Vec<AlarmTodoDto>,
    pub status: String,
    pub completed_at: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateScheduleResponseInput {
    pub template_id: String,
    pub scheduled_for: String,
    pub checked_items: Vec<AlarmTodoDto>,
    pub status: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SnoozeDto {
    pub id: String,
    pub template_id: String,
    pub snooze_minutes: i32,
    pub snooze_until: String,
    pub created_at: String,
    pub resolved_at: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateSnoozeInput {
    pub template_id: String,
    pub snooze_minutes: i32,
}

#[derive(Debug, Queryable, Selectable)]
#[diesel(table_name = alarm_templates)]
#[diesel(check_for_backend(diesel::sqlite::Sqlite))]
pub struct AlarmTemplateRow {
    pub id: String,
    pub alarm_time: String,
    pub snooze_minutes: i32,
    pub is_enabled: bool,
    pub weekdays_json: String,
    pub todos_json: String,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Insertable)]
#[diesel(table_name = alarm_templates)]
pub struct NewAlarmTemplateRow {
    pub id: String,
    pub alarm_time: String,
    pub snooze_minutes: i32,
    pub is_enabled: bool,
    pub weekdays_json: String,
    pub todos_json: String,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, AsChangeset)]
#[diesel(table_name = alarm_templates)]
pub struct UpdateAlarmTemplateRow {
    pub alarm_time: String,
    pub snooze_minutes: i32,
    pub is_enabled: Option<bool>,
    pub weekdays_json: String,
    pub todos_json: String,
    pub updated_at: String,
}

#[derive(Debug, Queryable, Selectable)]
#[diesel(table_name = schedule_response)]
#[diesel(check_for_backend(diesel::sqlite::Sqlite))]
pub struct ScheduleResponseRow {
    pub id: String,
    pub template_id: String,
    pub scheduled_for: String,
    pub checked_items_json: String,
    pub status: String,
    pub completed_at: String,
}

#[derive(Debug, Insertable)]
#[diesel(table_name = schedule_response)]
pub struct NewScheduleResponseRow {
    pub id: String,
    pub template_id: String,
    pub scheduled_for: String,
    pub checked_items_json: String,
    pub status: String,
    pub completed_at: String,
}

#[derive(Debug, Queryable, Selectable)]
#[diesel(table_name = snooze)]
#[diesel(check_for_backend(diesel::sqlite::Sqlite))]
pub struct SnoozeRow {
    pub id: String,
    pub template_id: String,
    pub snooze_minutes: i32,
    pub snooze_until: String,
    pub created_at: String,
    pub resolved_at: Option<String>,
}

#[derive(Debug, Insertable)]
#[diesel(table_name = snooze)]
pub struct NewSnoozeRow {
    pub id: String,
    pub template_id: String,
    pub snooze_minutes: i32,
    pub snooze_until: String,
    pub created_at: String,
    pub resolved_at: Option<String>,
}

impl TryFrom<AlarmTemplateRow> for AlarmTemplateDto {
    type Error = String;

    fn try_from(row: AlarmTemplateRow) -> Result<Self, Self::Error> {
        let weekdays: Vec<String> =
            serde_json::from_str(&row.weekdays_json).map_err(|e| e.to_string())?;
        let todos: Vec<AlarmTodoDto> =
            serde_json::from_str(&row.todos_json).map_err(|e| e.to_string())?;
        Ok(Self {
            id: row.id,
            alarm_time: row.alarm_time,
            snooze_minutes: row.snooze_minutes,
            is_enabled: row.is_enabled,
            weekdays,
            todos,
            created_at: row.created_at,
            updated_at: row.updated_at,
        })
    }
}

impl TryFrom<ScheduleResponseRow> for ScheduleResponseDto {
    type Error = String;

    fn try_from(row: ScheduleResponseRow) -> Result<Self, Self::Error> {
        let checked_items: Vec<AlarmTodoDto> =
            serde_json::from_str(&row.checked_items_json).map_err(|e| e.to_string())?;
        Ok(Self {
            id: row.id,
            template_id: row.template_id,
            scheduled_for: row.scheduled_for,
            checked_items,
            status: row.status,
            completed_at: row.completed_at,
        })
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppSettingsDto {
    pub theme: String,
    pub notifications_enabled: bool,
    pub default_snooze_minutes: Option<i32>,
    pub default_notes: Vec<AlarmTodoDto>,
    pub updated_at: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateAppSettingsInput {
    pub theme: String,
    pub notifications_enabled: bool,
    pub default_snooze_minutes: Option<i32>,
    pub default_notes: Vec<AlarmTodoInput>,
}

#[derive(Debug, Queryable, Selectable)]
#[diesel(table_name = app_settings)]
#[diesel(check_for_backend(diesel::sqlite::Sqlite))]
pub struct AppSettingsRow {
    pub theme: String,
    pub notifications_enabled: bool,
    pub default_snooze_minutes: Option<i32>,
    pub default_notes_json: String,
    pub updated_at: String,
}

#[derive(Debug, Insertable, AsChangeset)]
#[diesel(table_name = app_settings)]
#[diesel(treat_none_as_null = true)]
pub struct UpsertAppSettingsRow {
    pub id: String,
    pub theme: String,
    pub notifications_enabled: bool,
    pub default_snooze_minutes: Option<i32>,
    pub default_notes_json: String,
    pub updated_at: String,
}

impl TryFrom<AppSettingsRow> for AppSettingsDto {
    type Error = String;

    fn try_from(row: AppSettingsRow) -> Result<Self, Self::Error> {
        let default_notes: Vec<AlarmTodoDto> =
            serde_json::from_str(&row.default_notes_json).map_err(|e| e.to_string())?;
        Ok(Self {
            theme: row.theme,
            notifications_enabled: row.notifications_enabled,
            default_snooze_minutes: row.default_snooze_minutes,
            default_notes,
            updated_at: row.updated_at,
        })
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct InstallStateDto {
    pub setup_completed: bool,
    pub terms_accepted_at: Option<String>,
    pub install_location: Option<String>,
    pub updated_at: String,
}

#[derive(Debug, Queryable, Selectable)]
#[diesel(table_name = install_state)]
#[diesel(check_for_backend(diesel::sqlite::Sqlite))]
pub struct InstallStateRow {
    pub setup_completed: bool,
    pub terms_accepted_at: Option<String>,
    pub install_location: Option<String>,
    pub updated_at: String,
}

#[derive(Debug, Insertable, AsChangeset)]
#[diesel(table_name = install_state)]
#[diesel(treat_none_as_null = true)]
pub struct UpsertInstallStateRow {
    pub id: String,
    pub setup_completed: bool,
    pub terms_accepted_at: Option<String>,
    pub install_location: Option<String>,
    pub updated_at: String,
}

impl From<InstallStateRow> for InstallStateDto {
    fn from(row: InstallStateRow) -> Self {
        Self {
            setup_completed: row.setup_completed,
            terms_accepted_at: row.terms_accepted_at,
            install_location: row.install_location,
            updated_at: row.updated_at,
        }
    }
}

impl From<SnoozeRow> for SnoozeDto {
    fn from(row: SnoozeRow) -> Self {
        Self {
            id: row.id,
            template_id: row.template_id,
            snooze_minutes: row.snooze_minutes,
            snooze_until: row.snooze_until,
            created_at: row.created_at,
            resolved_at: row.resolved_at,
        }
    }
}
