"""
database.py
-----------
Handles SQLite database setup and connection management.

Uses a single SQLite file (agent_memory.db) stored in the project root.
On startup, init_db() creates the memory table if it doesn't exist.
"""

import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "agent_memory.db"


def get_connection() -> sqlite3.Connection:
    """Open and return a SQLite connection with dict-style row access."""
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """
    Create the memory table if it does not exist.
    Called once at application startup.

    Schema:
        id    – auto-incrementing primary key
        key   – unique string identifier
        value – the stored string value
    """
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS memory (
                id    INTEGER PRIMARY KEY AUTOINCREMENT,
                key   TEXT    NOT NULL UNIQUE,
                value TEXT    NOT NULL
            );
            """
        )
        conn.commit()
    print("✅  Database initialised – memory table ready.")