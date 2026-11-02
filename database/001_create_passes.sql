CREATE TABLE passes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  name TEXT NOT NULL
    CHECK (length(btrim(name)) > 0),

  document TEXT NOT NULL
    CHECK (length(btrim(document)) > 0),

  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  status TEXT NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE', 'CANCELLED'))
);