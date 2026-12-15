import { redirect } from "next/navigation";
import { Diff } from "@/components/Diff";
import { Markdown } from "@/components/Markdown";
import { RestoreButton } from "@/components/RestoreButton";
import { getSession } from "@/lib/session";
import { history } from "@/lib/store";

export default async function History() {
  const session = await getSession();
  if (!session) redirect("/");
  const items = await history(session.user.id);

  return (
    <main>
      <h1 className="page-title">History</h1>
      {items.length === 0 && <p className="empty">Nothing yet. Every message and every change to main.md shows up here.</p>}
      {items.map((t) => (
        <section key={t.id} className="turn">
          <p className="meta">
            {t.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
            {t.model && ` · ${t.model}`}
            {t.costUsd && ` · $${Number(t.costUsd).toFixed(4)}`}
          </p>
          <p className="you">{t.message}</p>
          {t.reply && (
            <details>
              <summary>Reply</summary>
              <div className="reply"><Markdown>{t.reply}</Markdown></div>
            </details>
          )}
          {t.versionId && t.after !== null && (
            <>
              <Diff before={t.before ?? ""} after={t.after} />
              <RestoreButton versionId={t.versionId} />
            </>
          )}
        </section>
      ))}
    </main>
  );
}
