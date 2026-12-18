CREATE TABLE app_settings (
  id TEXT PRIMARY KEY NOT NULL,
  theme TEXT NOT NULL DEFAULT 'system',
  notifications_enabled BOOLEAN NOT NULL DEFAULT 1,
  default_snooze_minutes INTEGER,
  default_notes_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL
);
