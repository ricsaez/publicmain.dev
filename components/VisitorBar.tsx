"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Bar } from "./Bar";

export function VisitorBar() {
  const [text, setText] = useState("");
  return (
    <Bar
      value={text}
      onChange={setText}
      placeholder="Say anything to start your own main.md…"
      onSend={() => {
        // Keep the message; it's sent right after sign-in.
        localStorage.setItem("pm_draft", text);
        authClient.signIn.social({ provider: "google", callbackURL: "/" });
      }}
    >
      <p className="status">Sending asks you to sign in with Google.</p>
    </Bar>
  );
}
