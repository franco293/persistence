"""
PersistencX Database Schema — SQLite
All tables designed for POPIA compliance: no PII stored, all sessions anonymized.
"""

import sqlite3
import os


def init_db(db_path):
    """Initialize the database with all required tables."""
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    db = sqlite3.connect(db_path)
    
    db.executescript("""
        -- Sites registered with PersistencX
        CREATE TABLE IF NOT EXISTS sites (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            domain TEXT NOT NULL,
            created_at TEXT DEFAULT (datetime('now')),
            popia_officer_name TEXT,
            popia_officer_email TEXT,
            retention_days INTEGER DEFAULT 90,
            consent_required INTEGER DEFAULT 1
        );
        
        -- Anonymous visitor sessions
        CREATE TABLE IF NOT EXISTS sessions (
            id TEXT PRIMARY KEY,
            site_id TEXT NOT NULL,
            session_hash TEXT NOT NULL,          -- Anonymized session identifier
            phenotype TEXT DEFAULT 'unknown',     -- Classified phenotype
            phenotype_confidence REAL DEFAULT 0,
            entropy_avg REAL DEFAULT 0,
            velocity_avg REAL DEFAULT 0,
            dwell_total REAL DEFAULT 0,
            scroll_depth_max REAL DEFAULT 0,
            page_count INTEGER DEFAULT 0,
            rage_clicks INTEGER DEFAULT 0,
            dead_clicks INTEGER DEFAULT 0,
            consent_given INTEGER DEFAULT 0,
            consent_timestamp TEXT,
            created_at TEXT DEFAULT (datetime('now')),
            updated_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (site_id) REFERENCES sites(id)
        );
        
        -- Individual behavioral events
        CREATE TABLE IF NOT EXISTS events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            site_id TEXT NOT NULL,
            event_type TEXT NOT NULL,             -- click, scroll, mousemove, rage_click, dead_click, dwell, tab_switch
            page_url_hash TEXT,                   -- Hashed URL (no PII)
            x REAL,
            y REAL,
            velocity REAL,
            acceleration REAL,
            entropy REAL,
            dwell_time REAL,
            scroll_depth REAL,
            metadata TEXT,                        -- JSON blob for extra data
            created_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (session_id) REFERENCES sessions(id),
            FOREIGN KEY (site_id) REFERENCES sites(id)
        );
        
        -- Chameleon actions triggered
        CREATE TABLE IF NOT EXISTS actions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            site_id TEXT NOT NULL,
            trigger_type TEXT NOT NULL,
            action_type TEXT NOT NULL,
            phenotype TEXT,
            config TEXT,                          -- JSON config for the action
            created_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (session_id) REFERENCES sessions(id)
        );
        
        -- Content arrays (personalization slots)
        CREATE TABLE IF NOT EXISTS arrays (
            id TEXT PRIMARY KEY,
            site_id TEXT NOT NULL,
            name TEXT NOT NULL,
            slot_selector TEXT NOT NULL,          -- CSS selector for DOM target
            phenotype_target TEXT NOT NULL,       -- Which phenotype sees this content
            content_html TEXT,
            content_type TEXT DEFAULT 'html',     -- html, redirect, webhook
            priority INTEGER DEFAULT 0,
            active INTEGER DEFAULT 1,
            created_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (site_id) REFERENCES sites(id)
        );
        
        -- ML model versions
        CREATE TABLE IF NOT EXISTS models (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            version TEXT NOT NULL,
            accuracy REAL,
            precision_score REAL,
            recall REAL,
            f1_score REAL,
            sample_count INTEGER,
            feature_importance TEXT,              -- JSON
            created_at TEXT DEFAULT (datetime('now'))
        );
        
        -- POPIA consent log (immutable audit trail)
        CREATE TABLE IF NOT EXISTS consent_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_hash TEXT NOT NULL,
            site_id TEXT NOT NULL,
            action TEXT NOT NULL,                 -- granted, revoked, data_export, data_delete
            ip_hash TEXT,                         -- Hashed IP, never raw
            created_at TEXT DEFAULT (datetime('now'))
        );
        
        -- POPIA data deletion requests
        CREATE TABLE IF NOT EXISTS deletion_requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_hash TEXT NOT NULL,
            site_id TEXT NOT NULL,
            status TEXT DEFAULT 'pending',        -- pending, completed, failed
            requested_at TEXT DEFAULT (datetime('now')),
            completed_at TEXT
        );
        
        -- Create indexes for performance
        CREATE INDEX IF NOT EXISTS idx_events_session ON events(session_id);
        CREATE INDEX IF NOT EXISTS idx_events_site ON events(site_id);
        CREATE INDEX IF NOT EXISTS idx_events_type ON events(event_type);
        CREATE INDEX IF NOT EXISTS idx_events_created ON events(created_at);
        CREATE INDEX IF NOT EXISTS idx_sessions_site ON sessions(site_id);
        CREATE INDEX IF NOT EXISTS idx_sessions_phenotype ON sessions(phenotype);
        CREATE INDEX IF NOT EXISTS idx_sessions_created ON sessions(created_at);
        CREATE INDEX IF NOT EXISTS idx_consent_session ON consent_log(session_hash);
    """)
    
    db.commit()
    db.close()
    print(f"[DB] Initialized at {db_path}")
