CREATE TABLE IF NOT EXISTS bridge5_accounts (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('learner','lecturer','assessor','provider')),
  cohort TEXT NOT NULL,
  password TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1))
);
CREATE TABLE IF NOT EXISTS bridge5_sessions (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES bridge5_accounts(id),
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS bridge5_sessions_expiry ON bridge5_sessions(expires);
CREATE TABLE IF NOT EXISTS bridge5_login_limit (
  bucket TEXT PRIMARY KEY,
  expires INTEGER NOT NULL,
  attempts INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS bridge5_coverage (
  learner_id TEXT NOT NULL REFERENCES bridge5_accounts(id),
  module TEXT NOT NULL,
  read_at INTEGER NOT NULL,
  PRIMARY KEY (learner_id,module)
);
CREATE TABLE IF NOT EXISTS bridge5_attempts (
  id TEXT PRIMARY KEY,
  learner_id TEXT NOT NULL REFERENCES bridge5_accounts(id),
  activity TEXT NOT NULL,
  answers TEXT NOT NULL,
  evidence TEXT,
  fingerprint TEXT,
  automatic INTEGER NOT NULL CHECK (automatic BETWEEN 0 AND 100),
  rubric TEXT,
  review TEXT,
  reviewer_id TEXT REFERENCES bridge5_accounts(id),
  reviewed_at INTEGER,
  submitted INTEGER NOT NULL,
  practice_completed INTEGER,
  UNIQUE (learner_id,activity,id)
);
CREATE INDEX IF NOT EXISTS bridge5_attempts_learner ON bridge5_attempts(learner_id,activity,submitted);
CREATE INDEX IF NOT EXISTS bridge5_attempts_fingerprint ON bridge5_attempts(activity,fingerprint);
CREATE TABLE IF NOT EXISTS bridge5_assessor_assignments (
  assessor_id TEXT NOT NULL REFERENCES bridge5_accounts(id),
  attempt_id TEXT NOT NULL REFERENCES bridge5_attempts(id),
  PRIMARY KEY (assessor_id,attempt_id)
);
CREATE TABLE IF NOT EXISTS bridge5_wil (
  learner_id TEXT NOT NULL REFERENCES bridge5_accounts(id),
  module TEXT NOT NULL,
  draft TEXT NOT NULL,
  updated INTEGER NOT NULL,
  PRIMARY KEY (learner_id,module)
);
