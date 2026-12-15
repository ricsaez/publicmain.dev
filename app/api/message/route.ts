import { decrypt } from "@/lib/crypto";
import { error, json, readJson } from "@/lib/http";
import { getSession } from "@/lib/session";
import {
  addVersion,
  currentVersion,
  getSettings,
  recentTurns,
  saveTurn,
  turnsInLastDay,
} from "@/lib/store";

export const maxDuration = 300;

const MAX_MESSAGE = 8000;
const MAX_DOCUMENT = 200_000;
const DAILY_LIMIT = 500;

export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body) return error("Send JSON.", 415);
  const session = await getSession();
  if (!session) return error("Sign in first.", 401);
  const userId = session.user.id;

  const message = typeof body.message === "string" ? body.message.trim() : "";
  const conversationId = typeof body.conversationId === "string" ? body.conversationId.slice(0, 64) : "";
  if (!message || message.length > MAX_MESSAGE) return error(`Messages are 1–${MAX_MESSAGE} characters.`, 400);
  if (!conversationId) return error("Missing conversation.", 400);

  const settings = await getSettings(userId);
  if (!settings.apiKeyEnc) return error("Add your Anthropic API key first.", 400);
  if ((await turnsInLastDay(userId)) >= DAILY_LIMIT) return error("Daily message limit reached.", 429);

  const current = await currentVersion(userId);
  const before = current?.content ?? "";

  const res = await fetch(`${process.env.WORKER_URL}/run`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.WORKER_SECRET}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      api_key: decrypt(settings.apiKeyEnc),
      model: settings.model,
      document: before,
      message,
      history: await recentTurns(userId, conversationId),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = typeof data.detail === "string" ? data.detail : `Worker error ${res.status}`;
    return error(detail, res.status === 422 ? 422 : 502);
  }

  const after: string = typeof data.document === "string" ? data.document : before;
  if (after.length > MAX_DOCUMENT) return error("main.md would get too long.", 422);

  let versionId: string | null = null;
  if (after !== before) {
    versionId = await addVersion(userId, after, current?.id ?? null);
    if (!versionId) return error("main.md changed meanwhile. Send again.", 409);
  }

  const cost = typeof data.cost_usd === "number" ? data.cost_usd : null;
  await saveTurn({
    userId,
    conversationId,
    message,
    reply: typeof data.reply === "string" ? data.reply : "",
    versionId,
    prevVersionId: versionId ? (current?.id ?? null) : null,
    model: settings.model,
    costUsd: cost,
  });

  return json({ reply: data.reply ?? "", changed: versionId !== null, before, after, cost });
}
