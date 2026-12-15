"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function KeyForm({ last4 }: { last4?: string | null }) {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus("Checking the key with Anthropic…");
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey: key }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setStatus(data.error ?? "Couldn't save the key.");
    setKey("");
    setStatus("Saved.");
    router.refresh();
  }

  return (
    <form className="keyform" onSubmit={save}>
      <p>
        {last4 ? `Your key ends in …${last4}. Paste a new one to replace it.` : "To start, add your own Anthropic API key. You pay Anthropic directly for what your messages use; nothing more."}{" "}
        <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener noreferrer">Get a key</a>
      </p>
      <div className="row">
        <input
          type="password"
          autoComplete="off"
          placeholder="sk-ant-…"
          value={key}
          onChange={(e) => setKey(e.target.value)}
        />
        <button disabled={busy || !key.trim()}>Save key</button>
      </div>
      <p className="status">{status}</p>
    </form>
  );
}
