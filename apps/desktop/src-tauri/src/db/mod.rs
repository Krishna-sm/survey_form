pub mod daily_logs;
pub mod models;
pub mod repository;
pub mod schema;

use std::fs;
use std::path::Path;
use std::sync::Mutex;

use diesel::connection::SimpleConnection;
use diesel::prelude::*;
use diesel::sqlite::SqliteConnection;
use diesel_migrations::{EmbeddedMigrations, MigrationHarness, embed_migrations};

pub const MIGRATIONS: EmbeddedMigrations = embed_migrations!("migrations");

pub struct DbState(pub Mutex<SqliteConnection>);

fn configure_and_migrate(conn: &mut SqliteConnection) -> Result<(), String> {
    conn.batch_execute("PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;")
        .map_err(|err| err.to_string())?;
    conn.run_pending_migrations(MIGRATIONS)
        .map_err(|err| err.to_string())?;
    Ok(())
}

/// Open or create SQLite DB at `db_path`, configure pragmas, and apply embedded Diesel migrations.
pub fn init_connection(db_path: &Path) -> Result<SqliteConnection, String> {
    if let Some(parent) = db_path.parent() {
        fs::create_dir_all(parent).map_err(|err| err.to_string())?;
    }
    let db_url = db_path
        .to_str()
        .ok_or_else(|| "Invalid SQLite database path".to_string())?;
    let mut conn = SqliteConnection::establish(db_url).map_err(|err| err.to_string())?;
    configure_and_migrate(&mut conn)?;
    Ok(conn)
}

#[cfg(test)]
pub fn init_in_memory() -> SqliteConnection {
    let mut conn =
        SqliteConnection::establish(":memory:").expect("Failed to open in-memory SQLite");
    configure_and_migrate(&mut conn).expect("Failed to migrate in-memory SQLite");
    conn
}
