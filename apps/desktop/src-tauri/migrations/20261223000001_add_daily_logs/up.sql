CREATE TABLE daily_logs (
  log_date DATE PRIMARY KEY NOT NULL,
  items_json TEXT NOT NULL DEFAULT '[]',
  summary TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);
