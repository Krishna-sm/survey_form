CREATE TABLE install_state (
  id TEXT PRIMARY KEY NOT NULL,
  setup_completed BOOLEAN NOT NULL DEFAULT 0,
  terms_accepted_at TEXT,
  install_location TEXT,
  updated_at TEXT NOT NULL
);
