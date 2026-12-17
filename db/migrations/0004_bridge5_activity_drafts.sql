CREATE TABLE IF NOT EXISTS bridge5_activity_drafts (
  learner_id TEXT NOT NULL REFERENCES bridge5_accounts(id),
  activity TEXT NOT NULL,
  answers TEXT NOT NULL,
  evidence TEXT NOT NULL DEFAULT '',
  version TEXT NOT NULL,
  PRIMARY KEY (learner_id, activity)
);
