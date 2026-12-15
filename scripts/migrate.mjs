// Creates publicmain's own tables. Better Auth's tables come from `npx auth migrate`.
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

await pool.query(`
  create table if not exists version (
    id bigserial primary key,
    user_id text not null references "user"(id) on delete cascade,
    content text not null,
    created_at timestamptz not null default now()
  );
  create index if not exists version_user_idx on version (user_id, id desc);

  create table if not exists turn (
    id bigserial primary key,
    user_id text not null references "user"(id) on delete cascade,
    conversation_id text not null,
    message text not null,
    reply text not null default '',
    version_id bigint references version(id) on delete set null,
    prev_version_id bigint references version(id) on delete set null,
    model text,
    cost_usd numeric(12, 6),
    created_at timestamptz not null default now()
  );
  create index if not exists turn_user_idx on turn (user_id, id desc);
  create index if not exists turn_conversation_idx on turn (user_id, conversation_id, id desc);

  create table if not exists settings (
    user_id text primary key references "user"(id) on delete cascade,
    api_key_enc text,
    api_key_last4 text,
    model text not null default 'sonnet',
    updated_at timestamptz not null default now()
  );
`);
console.log("publicmain tables ready");
await pool.end();
