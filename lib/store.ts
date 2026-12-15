import { pool } from "./db";

export const MODELS = ["haiku", "sonnet", "opus"] as const;
export type Model = (typeof MODELS)[number];

export type Version = { id: string; content: string };
export type Settings = { apiKeyEnc: string | null; apiKeyLast4: string | null; model: Model };
export type HistoryItem = {
  id: string;
  message: string;
  reply: string;
  createdAt: Date;
  costUsd: string | null;
  model: string | null;
  versionId: string | null;
  before: string | null;
  after: string | null;
};

export async function currentVersion(userId: string): Promise<Version | null> {
  const { rows } = await pool.query(
    "select id::text, content from version where user_id = $1 order by id desc limit 1",
    [userId],
  );
  return rows[0] ?? null;
}

export async function getVersion(userId: string, id: string): Promise<Version | null> {
  const { rows } = await pool.query(
    "select id::text, content from version where user_id = $1 and id = $2",
    [userId, id],
  );
  return rows[0] ?? null;
}

export async function getSettings(userId: string): Promise<Settings> {
  const { rows } = await pool.query(
    `select api_key_enc as "apiKeyEnc", api_key_last4 as "apiKeyLast4", model
       from settings where user_id = $1`,
    [userId],
  );
  return rows[0] ?? { apiKeyEnc: null, apiKeyLast4: null, model: "sonnet" };
}

export async function saveApiKey(userId: string, enc: string, last4: string) {
  await pool.query(
    `insert into settings (user_id, api_key_enc, api_key_last4) values ($1, $2, $3)
     on conflict (user_id) do update
       set api_key_enc = excluded.api_key_enc, api_key_last4 = excluded.api_key_last4, updated_at = now()`,
    [userId, enc, last4],
  );
}

export async function saveModel(userId: string, model: Model) {
  await pool.query(
    `insert into settings (user_id, model) values ($1, $2)
     on conflict (user_id) do update set model = excluded.model, updated_at = now()`,
    [userId, model],
  );
}

export async function recentTurns(userId: string, conversationId: string, limit = 10) {
  const { rows } = await pool.query(
    `select message, reply from turn
      where user_id = $1 and conversation_id = $2
      order by id desc limit $3`,
    [userId, conversationId, limit],
  );
  return (rows as { message: string; reply: string }[]).reverse();
}

export async function turnsInLastDay(userId: string): Promise<number> {
  const { rows } = await pool.query(
    "select count(*)::int as n from turn where user_id = $1 and created_at > now() - interval '1 day'",
    [userId],
  );
  return rows[0].n;
}

/** Saves a new version only if `parentId` is still the latest one. Returns its id, or null on conflict. */
export async function addVersion(userId: string, content: string, parentId: string | null) {
  const client = await pool.connect();
  try {
    await client.query("begin");
    await client.query("select pg_advisory_xact_lock(hashtext($1))", [userId]);
    const { rows } = await client.query(
      "select id::text from version where user_id = $1 order by id desc limit 1",
      [userId],
    );
    if ((rows[0]?.id ?? null) !== parentId) {
      await client.query("rollback");
      return null;
    }
    const inserted = await client.query(
      "insert into version (user_id, content) values ($1, $2) returning id::text",
      [userId, content],
    );
    await client.query("commit");
    return inserted.rows[0].id as string;
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }
}

export async function saveTurn(t: {
  userId: string;
  conversationId: string;
  message: string;
  reply: string;
  versionId: string | null;
  prevVersionId: string | null;
  model: string | null;
  costUsd: number | null;
}) {
  await pool.query(
    `insert into turn (user_id, conversation_id, message, reply, version_id, prev_version_id, model, cost_usd)
     values ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [t.userId, t.conversationId, t.message, t.reply, t.versionId, t.prevVersionId, t.model, t.costUsd],
  );
}

export async function history(userId: string, limit = 200): Promise<HistoryItem[]> {
  const { rows } = await pool.query(
    `select t.id::text, t.message, t.reply, t.created_at as "createdAt", t.cost_usd::text as "costUsd",
            t.model, t.version_id::text as "versionId", p.content as before, v.content as after
       from turn t
       left join version v on v.id = t.version_id
       left join version p on p.id = t.prev_version_id
      where t.user_id = $1
      order by t.id desc
      limit $2`,
    [userId, limit],
  );
  return rows;
}
