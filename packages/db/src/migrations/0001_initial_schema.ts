import { Effect } from "effect"
import { SqlClient } from "effect/sql"

export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient

  yield* sql`
    CREATE TABLE users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
      email_verified BOOLEAN NOT NULL DEFAULT FALSE,
      image TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  yield* sql`
    CREATE TABLE auth_sessions (
      id TEXT PRIMARY KEY,
      expires_at TIMESTAMPTZ NOT NULL,
      token TEXT NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      ip_address TEXT,
      user_agent TEXT,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE
    )
  `

  yield* sql`
    CREATE INDEX auth_sessions_user_id_idx ON auth_sessions (user_id)
  `

  yield* sql`
    CREATE TABLE auth_accounts (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL,
      provider_id TEXT NOT NULL,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      access_token TEXT,
      refresh_token TEXT,
      id_token TEXT,
      access_token_expires_at TIMESTAMPTZ,
      refresh_token_expires_at TIMESTAMPTZ,
      scope TEXT,
      password TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  yield* sql`
    CREATE INDEX auth_accounts_user_id_idx ON auth_accounts (user_id)
  `

  yield* sql`
    CREATE TABLE auth_verifications (
      id TEXT PRIMARY KEY,
      identifier TEXT NOT NULL,
      value TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  yield* sql`
    CREATE INDEX auth_verifications_identifier_idx ON auth_verifications (identifier)
  `

  yield* sql`
    CREATE TABLE subscription_plans (
      id TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE
    )
  `

  yield* sql`
    CREATE TABLE subscriptions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plan_id TEXT NOT NULL REFERENCES subscription_plans(id) ON DELETE RESTRICT,
      starts_at TIMESTAMPTZ NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      source TEXT NOT NULL CHECK (source IN ('stripe', 'admin_gift')),
      external_ref TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CHECK (expires_at > starts_at)
    )
  `

  yield* sql`
    CREATE INDEX subscriptions_user_expires_idx
      ON subscriptions (user_id, expires_at)
  `

  yield* sql`
    CREATE TABLE subscription_gifts (
      subscription_id UUID PRIMARY KEY REFERENCES subscriptions(id) ON DELETE CASCADE,
      gifted_by_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      reason TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  yield* sql`
    CREATE TABLE topics (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL
    )
  `

  yield* sql`
    CREATE TABLE videos (
      id TEXT PRIMARY KEY,
      topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE RESTRICT,
      uploaded_by_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      duration_seconds INTEGER NOT NULL CHECK (duration_seconds >= 0),
      thumbnail_url TEXT NOT NULL,
      stream_asset_id TEXT NOT NULL,
      publish_status TEXT NOT NULL DEFAULT 'draft' CHECK (publish_status IN ('draft', 'published')),
      allow_guest BOOLEAN NOT NULL DEFAULT FALSE,
      view_count INTEGER NOT NULL DEFAULT 0 CHECK (view_count >= 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      published_at TIMESTAMPTZ
    )
  `

  yield* sql`
    CREATE INDEX videos_topic_status_published_idx
      ON videos (topic_id, publish_status, published_at DESC)
  `

  yield* sql`
    CREATE TABLE video_plan_access (
      video_id TEXT NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
      plan_id TEXT NOT NULL REFERENCES subscription_plans(id) ON DELETE CASCADE,
      PRIMARY KEY (video_id, plan_id)
    )
  `

  yield* sql`
    CREATE TABLE video_progress (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      video_id TEXT NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
      progress_seconds INTEGER NOT NULL DEFAULT 0 CHECK (progress_seconds >= 0),
      last_watched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, video_id)
    )
  `

  yield* sql`
    CREATE TABLE liked_videos (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      video_id TEXT NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, video_id)
    )
  `

  yield* sql`
    CREATE TABLE watch_later_videos (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      video_id TEXT NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, video_id)
    )
  `

  yield* sql`
    CREATE TABLE discussion_threads (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      video_id TEXT UNIQUE REFERENCES videos(id) ON DELETE CASCADE,
      kind TEXT NOT NULL CHECK (kind IN ('general', 'video')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CHECK (
        (kind = 'general' AND video_id IS NULL) OR
        (kind = 'video' AND video_id IS NOT NULL)
      )
    )
  `

  yield* sql`
    CREATE TABLE discussion_messages (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      thread_id UUID NOT NULL REFERENCES discussion_threads(id) ON DELETE CASCADE,
      author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      parent_message_id UUID REFERENCES discussion_messages(id) ON DELETE CASCADE,
      for_team BOOLEAN NOT NULL DEFAULT FALSE,
      video_timestamp_seconds INTEGER CHECK (video_timestamp_seconds IS NULL OR video_timestamp_seconds >= 0),
      body TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  yield* sql`
    CREATE INDEX discussion_messages_thread_created_idx
      ON discussion_messages (thread_id, created_at ASC)
  `
})
