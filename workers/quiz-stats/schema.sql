-- One row per question. Only counts are kept: no names, no addresses, no individual answers.
CREATE TABLE IF NOT EXISTS counts (
  quiz TEXT NOT NULL,
  q INTEGER NOT NULL,
  total INTEGER NOT NULL DEFAULT 0,
  correct INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (quiz, q)
);
