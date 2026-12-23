use chrono::{DateTime, NaiveDate, Utc};
use diesel::prelude::*;
use diesel::sqlite::SqliteConnection;
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use super::schema::daily_logs;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DailyLogItemDto {
    pub id: String,
    pub label: String,
    pub is_done: bool,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DailyLogItemInput {
    pub id: Option<String>,
    pub label: String,
    pub is_done: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DailyLogDto {
    pub log_date: NaiveDate,
    pub items: Vec<DailyLogItemDto>,
    pub summary: String,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpsertDailyLogInput {
    pub log_date: NaiveDate,
    pub items: Vec<DailyLogItemInput>,
    pub summary: String,
}

#[derive(Debug, Queryable, Selectable)]
#[diesel(table_name = daily_logs)]
#[diesel(check_for_backend(diesel::sqlite::Sqlite))]
struct DailyLogRow {
    log_date: NaiveDate,
    items_json: String,
    summary: String,
    created_at: DateTime<Utc>,
    updated_at: DateTime<Utc>,
}

#[derive(Debug, Insertable)]
#[diesel(table_name = daily_logs)]
struct NewDailyLogRow {
    log_date: NaiveDate,
    items_json: String,
    summary: String,
    created_at: DateTime<Utc>,
    updated_at: DateTime<Utc>,
}

impl TryFrom<DailyLogRow> for DailyLogDto {
    type Error = String;

    fn try_from(row: DailyLogRow) -> Result<Self, Self::Error> {
        let items: Vec<DailyLogItemDto> =
            serde_json::from_str(&row.items_json).map_err(|err| err.to_string())?;
        Ok(Self {
            log_date: row.log_date,
            items,
            summary: row.summary,
            created_at: row.created_at,
            updated_at: row.updated_at,
        })
    }
}

fn normalize_items(inputs: Vec<DailyLogItemInput>) -> Vec<DailyLogItemDto> {
    inputs
        .into_iter()
        .filter_map(|item| {
            let label = item.label.trim().to_string();
            if label.is_empty() {
                return None;
            }
            let id = item
                .id
                .filter(|existing| !existing.trim().is_empty())
                .unwrap_or_else(|| Uuid::new_v4().to_string());
            Some(DailyLogItemDto {
                id,
                label,
                is_done: item.is_done,
            })
        })
        .collect()
}

/// Fetch a daily log by standard ISO-8601 calendar date (`NaiveDate`).
pub fn get_daily_log(
    conn: &mut SqliteConnection,
    log_date: NaiveDate,
) -> Result<Option<DailyLogDto>, String> {
    let row = daily_logs::table
        .find(log_date)
        .select(DailyLogRow::as_select())
        .first(conn)
        .optional()
        .map_err(|err| err.to_string())?;

    row.map(DailyLogDto::try_from).transpose()
}

/// Create or update a daily log using typed `NaiveDate` and UTC `DateTime<Utc>` timestamps.
/// Preserves the original `created_at` instant on conflict while refreshing `updated_at`.
pub fn upsert_daily_log(
    conn: &mut SqliteConnection,
    input: UpsertDailyLogInput,
) -> Result<DailyLogDto, String> {
    let now = Utc::now();
    let items = normalize_items(input.items);
    let items_json = serde_json::to_string(&items).map_err(|err| err.to_string())?;

    let new_row = NewDailyLogRow {
        log_date: input.log_date,
        items_json: items_json.clone(),
        summary: input.summary.clone(),
        created_at: now,
        updated_at: now,
    };

    let saved = diesel::insert_into(daily_logs::table)
        .values(&new_row)
        .on_conflict(daily_logs::log_date)
        .do_update()
        .set((
            daily_logs::items_json.eq(&items_json),
            daily_logs::summary.eq(&input.summary),
            daily_logs::updated_at.eq(now),
        ))
        .returning(DailyLogRow::as_returning())
        .get_result(conn)
        .map_err(|err| err.to_string())?;

    DailyLogDto::try_from(saved)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db::init_in_memory;
    use std::thread;
    use std::time::Duration;

    fn sample_date() -> NaiveDate {
        NaiveDate::from_ymd_opt(2026, 12, 23).expect("valid date")
    }

    #[test]
    fn get_returns_none_when_log_missing() {
        let mut conn = init_in_memory();
        let found = get_daily_log(&mut conn, sample_date()).expect("query succeeds");
        assert!(found.is_none());
    }

    #[test]
    fn upsert_creates_and_updates_preserving_created_at() {
        let mut conn = init_in_memory();
        let date = sample_date();

        let created = upsert_daily_log(
            &mut conn,
            UpsertDailyLogInput {
                log_date: date,
                items: vec![
                    DailyLogItemInput {
                        id: None,
                        label: "  Shipped Slice 1  ".to_string(),
                        is_done: true,
                    },
                    DailyLogItemInput {
                        id: Some("   ".to_string()),
                        label: "   ".to_string(),
                        is_done: false,
                    },
                ],
                summary: "Initial summary".to_string(),
            },
        )
        .expect("insert succeeds");

        assert_eq!(created.log_date, date);
        assert_eq!(created.items.len(), 1);
        assert!(!created.items[0].id.is_empty());
        assert_eq!(created.items[0].label, "Shipped Slice 1");
        assert!(created.items[0].is_done);
        assert_eq!(created.summary, "Initial summary");

        thread::sleep(Duration::from_millis(5));

        let updated = upsert_daily_log(
            &mut conn,
            UpsertDailyLogInput {
                log_date: date,
                items: vec![DailyLogItemInput {
                    id: Some(created.items[0].id.clone()),
                    label: "Shipped Slice 1".to_string(),
                    is_done: false,
                }],
                summary: "Updated summary".to_string(),
            },
        )
        .expect("update succeeds");

        assert_eq!(updated.log_date, date);
        assert_eq!(updated.created_at, created.created_at);
        assert!(updated.updated_at >= created.updated_at);
        assert_eq!(updated.items[0].id, created.items[0].id);
        assert!(!updated.items[0].is_done);
        assert_eq!(updated.summary, "Updated summary");

        let reloaded = get_daily_log(&mut conn, date)
            .expect("query succeeds")
            .expect("row exists");
        assert_eq!(reloaded, updated);
    }

    #[test]
    fn upsert_supports_empty_items_and_summary() {
        let mut conn = init_in_memory();
        let date = sample_date();

        let saved = upsert_daily_log(
            &mut conn,
            UpsertDailyLogInput {
                log_date: date,
                items: vec![],
                summary: String::new(),
            },
        )
        .expect("empty upsert succeeds");

        assert_eq!(saved.log_date, date);
        assert!(saved.items.is_empty());
        assert_eq!(saved.summary, "");
    }
}
