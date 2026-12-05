ALTER TABLE users
    ADD COLUMN role                    text NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'moderator')),
    ADD COLUMN publishing_suspended_at timestamptz;

-- The constraints make "taken down but public" impossible, whatever code runs.
ALTER TABLE resources
    ADD COLUMN removed_at     timestamptz,
    ADD COLUMN removal_reason text NOT NULL DEFAULT '',
    ADD CONSTRAINT resources_removed_stays_private CHECK (removed_at IS NULL OR visibility = 'private');
ALTER TABLE collections
    ADD COLUMN removed_at     timestamptz,
    ADD COLUMN removal_reason text NOT NULL DEFAULT '',
    ADD CONSTRAINT collections_removed_stays_private CHECK (removed_at IS NULL OR visibility = 'private');

CREATE TABLE reports (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id   uuid REFERENCES users (id) ON DELETE SET NULL,
    resource_id   uuid REFERENCES resources (id) ON DELETE CASCADE,
    collection_id uuid REFERENCES collections (id) ON DELETE CASCADE,
    reason        text NOT NULL,
    details       text NOT NULL DEFAULT '',
    -- What was public when it was reported, so moderators never need to read
    -- anything the owner has since changed in private.
    title         text NOT NULL,
    snapshot      text NOT NULL,
    status        text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'dismissed', 'removed', 'restored')),
    created_at    timestamptz NOT NULL DEFAULT now(),
    resolved_at   timestamptz,
    resolved_by   uuid REFERENCES users (id) ON DELETE SET NULL,
    CHECK (num_nonnulls(resource_id, collection_id) = 1)
);
CREATE INDEX reports_queue_idx ON reports (status, created_at);
CREATE UNIQUE INDEX reports_one_open_resource_idx ON reports (reporter_id, resource_id) WHERE status = 'open';
CREATE UNIQUE INDEX reports_one_open_collection_idx ON reports (reporter_id, collection_id) WHERE status = 'open';
