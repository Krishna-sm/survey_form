CREATE TABLE alarm_templates (
  id TEXT PRIMARY KEY NOT NULL,
  alarm_time TEXT NOT NULL,
  snooze_minutes INTEGER NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT 1,
  weekdays_json TEXT NOT NULL,
  todos_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE schedule_response (
  id TEXT PRIMARY KEY NOT NULL,
  template_id TEXT NOT NULL REFERENCES alarm_templates(id) ON DELETE CASCADE,
  scheduled_for TEXT NOT NULL,
  checked_items_json TEXT NOT NULL,
  status TEXT NOT NULL,
  completed_at TEXT NOT NULL
);

CREATE INDEX idx_schedule_response_template_id
  ON schedule_response(template_id);

CREATE TABLE snooze (
  id TEXT PRIMARY KEY NOT NULL,
  template_id TEXT NOT NULL REFERENCES alarm_templates(id) ON DELETE CASCADE,
  snooze_minutes INTEGER NOT NULL,
  snooze_until TEXT NOT NULL,
  created_at TEXT NOT NULL,
  resolved_at TEXT
);

CREATE INDEX idx_snooze_template_resolved
  ON snooze(template_id, resolved_at);
