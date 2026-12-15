import { encrypt } from "@/lib/crypto";
import { error, json, readJson } from "@/lib/http";
import { getSession } from "@/lib/session";
import { MODELS, type Model, saveApiKey, saveModel } from "@/lib/store";

async function keyWorks(apiKey: string) {
  // Listing models is free and fails fast on a bad key.
  const res = await fetch("https://api.anthropic.com/v1/models?limit=1", {
    headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
  });
  return res.ok;
}

export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body) return error("Send JSON.", 415);
  const session = await getSession();
  if (!session) return error("Sign in first.", 401);

  if (typeof body.apiKey === "string") {
    const apiKey = body.apiKey.trim();
    if (!/^sk-ant-[\w-]{20,}$/.test(apiKey)) return error("That doesn't look like an Anthropic API key.", 400);
    if (!(await keyWorks(apiKey))) return error("Anthropic didn't accept that key.", 400);
    await saveApiKey(session.user.id, encrypt(apiKey), apiKey.slice(-4));
  }
  if (typeof body.model === "string") {
    if (!MODELS.includes(body.model as Model)) return error("Unknown model.", 400);
    await saveModel(session.user.id, body.model as Model);
  }
  return json({ ok: true });
}
