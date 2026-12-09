CREATE TABLE ama_questions (
  id TEXT PRIMARY KEY NOT NULL,
  question TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX ama_questions_recent ON ama_questions (created_at DESC, id DESC);
