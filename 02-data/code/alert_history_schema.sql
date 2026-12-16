PRAGMA foreign_keys = ON;

BEGIN IMMEDIATE;

CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY NOT NULL
);

CREATE TABLE IF NOT EXISTS receipts (
    id TEXT PRIMARY KEY NOT NULL,
    digest TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS selections (
    event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    image_id TEXT NOT NULL,
    image_path TEXT NOT NULL,
    PRIMARY KEY (event_id, image_id)
);

CREATE TABLE IF NOT EXISTS contexts (
    id TEXT PRIMARY KEY NOT NULL,
    event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    image_id TEXT,
    context_json TEXT NOT NULL CHECK (json_valid(context_json)),
    UNIQUE (id, event_id),
    FOREIGN KEY (event_id, image_id) REFERENCES selections(event_id, image_id)
);

CREATE TABLE IF NOT EXISTS vision_results (
    id TEXT PRIMARY KEY NOT NULL,
    event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    image_id TEXT NOT NULL,
    UNIQUE (id, event_id),
    FOREIGN KEY (event_id, image_id) REFERENCES selections(event_id, image_id)
);

CREATE TABLE IF NOT EXISTS observations (
    vision_id TEXT NOT NULL REFERENCES vision_results(id) ON DELETE CASCADE,
    label TEXT NOT NULL CHECK (label IN ('phone', 'keys', 'wallet')),
    confidence REAL NOT NULL CHECK (confidence BETWEEN 0 AND 1),
    corrected INTEGER NOT NULL DEFAULT 0 CHECK (corrected IN (0, 1)),
    corrected_label TEXT CHECK (corrected_label IN ('phone', 'keys', 'wallet')),
    CHECK (corrected = 1 OR corrected_label IS NULL),
    PRIMARY KEY (vision_id, label)
);

CREATE TABLE IF NOT EXISTS decisions (
    id TEXT PRIMARY KEY NOT NULL,
    event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    context_id TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('evaluated', 'insufficient_data')),
    alert INTEGER NOT NULL CHECK (alert IN (0, 1)),
    missing_objects_json TEXT NOT NULL CHECK (json_valid(missing_objects_json)),
    message TEXT NOT NULL,
    justification TEXT NOT NULL,
    CHECK (alert = 0 OR status = 'evaluated'),
    UNIQUE (id, event_id),
    FOREIGN KEY (context_id, event_id) REFERENCES contexts(id, event_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS decision_vision (
    decision_id TEXT NOT NULL,
    vision_id TEXT NOT NULL,
    event_id TEXT NOT NULL,
    PRIMARY KEY (decision_id, vision_id),
    FOREIGN KEY (decision_id, event_id) REFERENCES decisions(id, event_id) ON DELETE CASCADE,
    FOREIGN KEY (vision_id, event_id) REFERENCES vision_results(id, event_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS responses (
    id TEXT PRIMARY KEY NOT NULL,
    decision_id TEXT NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
    timestamp TEXT NOT NULL,
    action TEXT NOT NULL CHECK (action IN ('remind_5min', 'confirm', 'ignore'))
);
CREATE INDEX IF NOT EXISTS responses_by_decision ON responses(decision_id);

CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY NOT NULL,
    value_json TEXT NOT NULL CHECK (json_valid(value_json))
);
INSERT OR IGNORE INTO settings (key, value_json) VALUES
    ('collection_active', 'false'),
    ('consent_granted', 'false'),
    ('alert_min_interval_seconds', 'null'),
    ('operating_hours', 'null');

-- Une ligne par détection et réponse, avec NULL tant que l'utilisateur n'a pas répondu.
CREATE VIEW IF NOT EXISTS alert_history AS
SELECT d.event_id, d.id AS decision_id, d.timestamp AS decision_at, c.image_id,
       s.image_path, d.context_id, dv.vision_id, o.label AS observed_label, o.confidence,
       o.corrected, CASE WHEN o.corrected = 1 THEN o.corrected_label ELSE o.label END AS reviewed_label,
       d.status, d.missing_objects_json, d.message, d.justification,
       r.id AS response_id, r.action, r.timestamp AS response_at
FROM decisions d
JOIN contexts c ON c.id = d.context_id AND c.event_id = d.event_id
LEFT JOIN selections s ON s.event_id = c.event_id AND s.image_id = c.image_id
LEFT JOIN decision_vision dv ON dv.decision_id = d.id
LEFT JOIN observations o ON o.vision_id = dv.vision_id
LEFT JOIN responses r ON r.decision_id = d.id
WHERE d.alert = 1;

COMMIT;
