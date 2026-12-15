"use client";

import { useState } from "react";

const LABELS = { haiku: "Haiku (cheapest)", sonnet: "Sonnet (balanced)", opus: "Opus (deepest)" } as const;

export function ModelForm({ model }: { model: keyof typeof LABELS }) {
  const [value, setValue] = useState(model);
  const [status, setStatus] = useState("");

  async function change(next: keyof typeof LABELS) {
    setValue(next);
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: next }),
    });
    setStatus(res.ok ? "Saved." : "Couldn't save.");
  }

  return (
    <div className="row">
      <select value={value} onChange={(e) => change(e.target.value as keyof typeof LABELS)}>
        {Object.entries(LABELS).map(([k, label]) => (
          <option key={k} value={k}>{label}</option>
        ))}
      </select>
      <span className="status">{status}</span>
    </div>
  );
}
