ALTER TABLE collections
    ADD COLUMN visibility       text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'public')),
    ADD COLUMN published_at     timestamptz,
    ADD COLUMN forked_at        timestamptz,
    ADD COLUMN forked_from      uuid REFERENCES collections (id) ON DELETE SET NULL,
    ADD COLUMN forked_from_user uuid REFERENCES users (id) ON DELETE SET NULL;

CREATE INDEX collections_public_idx ON collections (published_at DESC) WHERE visibility = 'public';
CREATE INDEX collections_forked_from_idx ON collections (forked_from) WHERE forked_from IS NOT NULL;
CREATE UNIQUE INDEX collections_one_fork_idx ON collections (user_id, forked_from) WHERE forked_from IS NOT NULL;
