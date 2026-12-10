-- Apply only to a disposable local database containing synthetic records.
CREATE TABLE IF NOT EXISTS bridge5_webhook_deliveries (
  id TEXT PRIMARY KEY,
  released_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  next_at INTEGER NOT NULL DEFAULT 0,
  outcome TEXT NOT NULL DEFAULT 'pending',
  elapsed_ms INTEGER
);

CREATE TRIGGER IF NOT EXISTS bridge5_pilot_feedback_released
AFTER UPDATE OF rubric ON bridge5_attempts
WHEN OLD.rubric IS NULL AND NEW.rubric IS NOT NULL
  AND NEW.evidence IS NOT NULL AND NEW.reviewed_at IS NOT NULL
BEGIN
  INSERT INTO bridge5_webhook_deliveries (id, released_at)
  VALUES (lower(hex(randomblob(16))), NEW.reviewed_at);
END;
