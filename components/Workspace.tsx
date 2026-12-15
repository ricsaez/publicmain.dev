"use client";

import { useEffect, useRef, useState } from "react";
import { Bar } from "./Bar";
import { Diff } from "./Diff";
import { KeyForm } from "./KeyForm";
import { Markdown } from "./Markdown";

type Turn = { message: string; reply: string; changed: boolean; before: string; after: string; cost: number | null };

function newConversation() {
  const id = crypto.randomUUID();
  localStorage.setItem("pm_conversation", id);
  return id;
}

export function Workspace({ initialContent, hasKey }: { initialContent: string; hasKey: boolean }) {
  const [content, setContent] = useState(initialContent);
  const [text, setText] = useState("");
  const [turn, setTurn] = useState<Turn | null>(null);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState({ text: "", error: false });
  const conversation = useRef("");
  const turnRef = useRef<HTMLElement>(null);

  async function send(message: string) {
    setSending(true);
    const start = Date.now();
    const tick = () => setStatus({ text: `Claude is thinking… ${Math.round((Date.now() - start) / 1000)}s`, error: false });
    tick();
    const timer = setInterval(tick, 1000);
    try {
      const res = await fetch("/api/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, conversationId: conversation.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? `Error ${res.status}`);
      setTurn({ message, ...data });
      setContent(data.after);
      setText("");
      setStatus({ text: data.cost != null ? `Cost: $${data.cost.toFixed(4)}` : "", error: false });
      setTimeout(() => turnRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (err) {
      setText(message);
      setStatus({ text: err instanceof Error ? err.message : "Something went wrong.", error: true });
    } finally {
      clearInterval(timer);
      setSending(false);
    }
  }

  useEffect(() => {
    conversation.current = localStorage.getItem("pm_conversation") ?? newConversation();
    const draft = localStorage.getItem("pm_draft");
    if (draft) {
      localStorage.removeItem("pm_draft");
      if (hasKey) send(draft);
      else setText(draft);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <main>
        <article className="doc">
          {content.trim() ? (
            <Markdown>{content}</Markdown>
          ) : (
            <p className="empty">Your main.md is empty. Talk with Claude below; it writes here when something is worth keeping.</p>
          )}
        </article>
        {turn && (
          <section className="turn" ref={turnRef}>
            <p className="you">{turn.message}</p>
            {turn.reply && (
              <div className="reply">
                <Markdown>{turn.reply}</Markdown>
              </div>
            )}
            {turn.changed ? <Diff before={turn.before} after={turn.after} /> : <p className="meta">main.md unchanged</p>}
          </section>
        )}
      </main>
      {hasKey ? (
        <Bar value={text} onChange={setText} onSend={() => send(text.trim())} disabled={sending} placeholder="Talk with Claude…">
          <p className={status.error ? "status error" : "status"}>
            {status.text}
            {!sending && (
              <button
                type="button"
                className="link"
                onClick={() => {
                  conversation.current = newConversation();
                  setTurn(null);
                  setStatus({ text: "New conversation started. main.md stays as it is.", error: false });
                }}
              >
                New conversation
              </button>
            )}
          </p>
        </Bar>
      ) : (
        <div className="bar">
          <KeyForm />
        </div>
      )}
    </>
  );
}
