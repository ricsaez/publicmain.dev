export function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

export function error(message: string, status: number) {
  return json({ error: message }, status);
}

/** JSON bodies only: a cross-site form can't send application/json without a CORS preflight. */
export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  if (!req.headers.get("content-type")?.includes("application/json")) return null;
  try {
    const body = await req.json();
    return body && typeof body === "object" ? body : null;
  } catch {
    return null;
  }
}
