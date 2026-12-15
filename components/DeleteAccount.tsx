"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function DeleteAccount() {
  const [step, setStep] = useState<"idle" | "confirm" | "reauth">("idle");
  const [busy, setBusy] = useState(false);

  if (step === "idle")
    return <button className="secondary" onClick={() => setStep("confirm")}>Delete my account</button>;

  if (step === "reauth")
    return (
      <div className="row">
        <p>For safety, sign in again first, then delete.</p>
        <button
          className="secondary"
          onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/settings" })}
        >
          Sign in again
        </button>
      </div>
    );

  return (
    <div>
      <p>This permanently deletes your main.md, all its versions, your messages and your API key.</p>
      <div className="row">
        <button
          className="danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            const { error } = await authClient.deleteUser({ callbackURL: "/" });
            setBusy(false);
            if (error) setStep("reauth");
            else window.location.href = "/";
          }}
        >
          Delete everything
        </button>
        <button className="secondary" onClick={() => setStep("idle")}>Cancel</button>
      </div>
    </div>
  );
}
