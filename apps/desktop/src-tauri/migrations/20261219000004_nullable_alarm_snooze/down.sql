PRAGMA foreign_keys = OFF;

CREATE TABLE alarm_templates_new (
  id TEXT PRIMARY KEY NOT NULL,
  alarm_time TEXT NOT NULL,
  snooze_minutes INTEGER NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT 1,
  weekdays_json TEXT NOT NULL,
  todos_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

INSERT INTO alarm_templates_new (
  id,
  alarm_time,
  snooze_minutes,
  is_enabled,
  weekdays_json,
  todos_json,
  created_at,
  updated_at
)
SELECT
  id,
  alarm_time,
  COALESCE(snooze_minutes, 10),
  is_enabled,
  weekdays_json,
  todos_json,
  created_at,
  updated_at
FROM alarm_templates;

DROP TABLE alarm_templates;
ALTER TABLE alarm_templates_new RENAME TO alarm_templates;

PRAGMA foreign_key_check;
PRAGMA foreign_keys = ON;
