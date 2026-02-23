-- ============================================================
-- schema.sql – Baarez AI Agent Memory Table Schema
-- ============================================================
-- Run manually OR just start the server (auto-creates table).
-- ============================================================

CREATE TABLE IF NOT EXISTS memory (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    key   TEXT    NOT NULL UNIQUE,
    value TEXT    NOT NULL
);

-- Optional seed data (uncomment to pre-populate):
-- INSERT INTO memory (key, value) VALUES ('cat''s name', 'Fluffy');