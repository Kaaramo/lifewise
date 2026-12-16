-- LIFEWISE S3 — Schéma SQLite pour événements, décisions, alertes, réponses, notifications et réglages.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY NOT NULL,
    source TEXT NOT NULL DEFAULT 'api',
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contexts (
    id TEXT PRIMARY KEY NOT NULL,
    event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    collection_enabled INTEGER NOT NULL CHECK (collection_enabled IN (0, 1)),
    departure_detected INTEGER CHECK (departure_detected IN (0, 1)),
    image_usable INTEGER NOT NULL CHECK (image_usable IN (0, 1)),
    selected_image_id TEXT,
    expected_items_json TEXT NOT NULL CHECK (json_valid(expected_items_json)),
    calendar_event_soon INTEGER NOT NULL DEFAULT 0 CHECK (calendar_event_soon IN (0, 1)),
    context_json TEXT NOT NULL CHECK (json_valid(context_json)),
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contexts_event ON contexts(event_id);

CREATE TABLE IF NOT EXISTS vision_results (
    id TEXT PRIMARY KEY NOT NULL,
    event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    image_id TEXT,
    status TEXT NOT NULL,
    evaluated_labels_json TEXT NOT NULL CHECK (json_valid(evaluated_labels_json)),
    error_json TEXT,
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_vision_event ON vision_results(event_id);

CREATE TABLE IF NOT EXISTS observations (
    vision_id TEXT NOT NULL REFERENCES vision_results(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    confidence REAL NOT NULL CHECK (confidence BETWEEN 0.0 AND 1.0),
    corrected INTEGER NOT NULL DEFAULT 0 CHECK (corrected IN (0, 1)),
    corrected_label TEXT,
    corrected_at TEXT,
    PRIMARY KEY (vision_id, label)
);

CREATE TABLE IF NOT EXISTS decisions (
    id TEXT PRIMARY KEY NOT NULL,
    event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    context_id TEXT NOT NULL REFERENCES contexts(id) ON DELETE CASCADE,
    vision_id TEXT NOT NULL REFERENCES vision_results(id) ON DELETE CASCADE,
    decision TEXT NOT NULL CHECK (decision IN ('no_alert', 'verification_recommended', 'insufficient_evidence')),
    status TEXT NOT NULL CHECK (status IN ('evaluated', 'insufficient_data')),
    alert INTEGER NOT NULL CHECK (alert IN (0, 1)),
    item TEXT,
    missing_objects_json TEXT NOT NULL CHECK (json_valid(missing_objects_json)),
    message TEXT,
    justification TEXT,
    reason_code TEXT NOT NULL,
    mode TEXT NOT NULL,
    slm_model TEXT,
    slm_called INTEGER NOT NULL DEFAULT 0 CHECK (slm_called IN (0, 1)),
    slm_accepted INTEGER NOT NULL DEFAULT 0 CHECK (slm_accepted IN (0, 1)),
    slm_error TEXT,
    slm_wall_ms REAL,
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_decisions_event ON decisions(event_id);
CREATE INDEX IF NOT EXISTS idx_decisions_context ON decisions(context_id);
CREATE INDEX IF NOT EXISTS idx_decisions_created ON decisions(created_at DESC);

CREATE TABLE IF NOT EXISTS decision_inputs (
    decision_id TEXT PRIMARY KEY NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
    digest TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS alerts (
    id TEXT PRIMARY KEY NOT NULL,
    decision_id TEXT NOT NULL UNIQUE REFERENCES decisions(id) ON DELETE CASCADE,
    event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    item TEXT,
    message TEXT NOT NULL,
    justification TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'reminded', 'ignored', 'confirmed')),
    remind_at TEXT,
    reminder_sent INTEGER NOT NULL DEFAULT 0 CHECK (reminder_sent IN (0, 1)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_alerts_status_remind ON alerts(status, reminder_sent, remind_at);

CREATE TABLE IF NOT EXISTS responses (
    id TEXT PRIMARY KEY NOT NULL,
    alert_id TEXT NOT NULL REFERENCES alerts(id) ON DELETE CASCADE,
    decision_id TEXT NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
    event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    action TEXT NOT NULL CHECK (action IN ('remind_in_5_minutes', 'ignore', 'confirm')),
    canonical_action TEXT NOT NULL CHECK (canonical_action IN ('remind_5min', 'ignore', 'confirm')),
    remind_at TEXT,
    responded_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_responses_alert ON responses(alert_id);

CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY NOT NULL,
    alert_id TEXT REFERENCES alerts(id) ON DELETE SET NULL,
    event_id TEXT,
    channel TEXT NOT NULL,
    target TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('initial', 'reminder', 'test')),
    status TEXT NOT NULL CHECK (status IN ('sent', 'failed', 'skipped')),
    http_status INTEGER,
    error TEXT,
    payload_json TEXT NOT NULL CHECK (json_valid(payload_json)),
    sent_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_notifications_alert ON notifications(alert_id);

CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY NOT NULL,
    value_json TEXT NOT NULL CHECK (json_valid(value_json))
);

-- Projection de lecture utilisée par Data pour les alertes et leurs réponses.
CREATE VIEW IF NOT EXISTS alert_history AS
SELECT d.event_id, d.id AS decision_id, d.created_at AS decision_at,
       c.selected_image_id AS image_id, CAST(NULL AS TEXT) AS image_path,
       d.context_id, d.vision_id, o.label AS observed_label, o.confidence,
       o.corrected, CASE WHEN o.corrected = 1 THEN o.corrected_label ELSE o.label END AS reviewed_label,
       d.status, d.missing_objects_json, d.message, d.justification,
       r.id AS response_id, r.canonical_action AS action, r.responded_at AS response_at
FROM decisions d
JOIN contexts c ON c.id = d.context_id
LEFT JOIN observations o ON o.vision_id = d.vision_id
LEFT JOIN responses r ON r.decision_id = d.id
WHERE d.alert = 1;
