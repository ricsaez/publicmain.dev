import { error, json, readJson } from "@/lib/http";
import { getSession } from "@/lib/session";
import { addVersion, currentVersion, getVersion, saveTurn } from "@/lib/store";

export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body) return error("Send JSON.", 415);
  const session = await getSession();
  if (!session) return error("Sign in first.", 401);
  const userId = session.user.id;

  const id = typeof body.versionId === "string" && /^\d+$/.test(body.versionId) ? body.versionId : null;
  const target = id ? await getVersion(userId, id) : null;
  if (!target) return error("Version not found.", 404);

  const current = await currentVersion(userId);
  if (current?.content === target.content) return json({ ok: true });
  const versionId = await addVersion(userId, target.content, current?.id ?? null);
  if (!versionId) return error("main.md changed meanwhile. Try again.", 409);
  await saveTurn({
    userId,
    conversationId: "restore",
    message: "Restored an earlier version",
    reply: "",
    versionId,
    prevVersionId: current?.id ?? null,
    model: null,
    costUsd: null,
  });
  return json({ ok: true });
}
