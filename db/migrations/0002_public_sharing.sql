-- Public handles. The default keeps the previous release able to register users
-- while this deployment rolls out.
ALTER TABLE users ADD COLUMN username citext;
UPDATE users SET username =
    coalesce(nullif(trim(BOTH '-' FROM left(regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g'), 20)), ''), 'dev')
    || '-' || left(md5(id::text), 6);
ALTER TABLE users
    ALTER COLUMN username SET NOT NULL,
    ALTER COLUMN username SET DEFAULT 'dev-' || left(md5(random()::text), 10);
CREATE UNIQUE INDEX users_username_idx ON users (username);

-- Nothing becomes public without its owner asking for it.
ALTER TABLE resources
    ADD COLUMN visibility       text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'public')),
    ADD COLUMN published_at     timestamptz,
    ADD COLUMN forked_at        timestamptz,
    ADD COLUMN forked_from      uuid REFERENCES resources (id) ON DELETE SET NULL,
    ADD COLUMN forked_from_user uuid REFERENCES users (id) ON DELETE SET NULL;

CREATE INDEX resources_public_idx ON resources (published_at DESC) WHERE visibility = 'public';
CREATE INDEX resources_forked_from_idx ON resources (forked_from) WHERE forked_from IS NOT NULL;
-- One fork of a resource per person.
CREATE UNIQUE INDEX resources_one_fork_idx ON resources (user_id, forked_from) WHERE forked_from IS NOT NULL;
