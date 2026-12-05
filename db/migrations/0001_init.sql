CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS citext;

CREATE TABLE users (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name          text NOT NULL,
    email         citext NOT NULL UNIQUE,
    password_hash text NOT NULL,
    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
    token_hash bytea PRIMARY KEY,
    user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_user_idx ON sessions (user_id);

CREATE TABLE password_resets (
    token_hash bytea PRIMARY KEY,
    user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX password_resets_user_idx ON password_resets (user_id);

CREATE TABLE rate_limits (
    key          text PRIMARY KEY,
    window_start timestamptz NOT NULL,
    hits         integer NOT NULL
);

CREATE TABLE resources (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    kind             text NOT NULL CHECK (kind IN ('snippet', 'bookmark', 'note')),
    title            text NOT NULL,
    description      text NOT NULL DEFAULT '',
    tags             text[] NOT NULL DEFAULT '{}',
    is_favorite      boolean NOT NULL DEFAULT false,
    search_text      text NOT NULL DEFAULT '',
    search           tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('simple', title), 'A') ||
        setweight(to_tsvector('simple', search_text), 'B')
    ) STORED,
    created_at       timestamptz NOT NULL DEFAULT now(),
    updated_at       timestamptz NOT NULL DEFAULT now(),
    last_accessed_at timestamptz
);
CREATE INDEX resources_user_created_idx ON resources (user_id, created_at DESC);
CREATE INDEX resources_user_updated_idx ON resources (user_id, updated_at DESC);
CREATE INDEX resources_tags_idx ON resources USING gin (tags);
CREATE INDEX resources_search_idx ON resources USING gin (search);
CREATE INDEX resources_search_trgm_idx ON resources USING gin (search_text gin_trgm_ops);

CREATE TABLE snippets (
    resource_id uuid PRIMARY KEY REFERENCES resources (id) ON DELETE CASCADE,
    language    text NOT NULL,
    code        text NOT NULL
);

CREATE TABLE bookmarks (
    resource_id uuid PRIMARY KEY REFERENCES resources (id) ON DELETE CASCADE,
    url         text NOT NULL,
    category    text NOT NULL DEFAULT '',
    notes       text NOT NULL DEFAULT ''
);

CREATE TABLE notes (
    resource_id uuid PRIMARY KEY REFERENCES resources (id) ON DELETE CASCADE,
    category    text NOT NULL DEFAULT '',
    body        text NOT NULL
);

CREATE TABLE collections (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    name        text NOT NULL,
    description text NOT NULL DEFAULT '',
    created_at  timestamptz NOT NULL DEFAULT now(),
    updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX collections_user_name_idx ON collections (user_id, lower(name));

CREATE TABLE collection_resources (
    collection_id uuid NOT NULL REFERENCES collections (id) ON DELETE CASCADE,
    resource_id   uuid NOT NULL REFERENCES resources (id) ON DELETE CASCADE,
    added_at      timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (collection_id, resource_id)
);
CREATE INDEX collection_resources_resource_idx ON collection_resources (resource_id);
