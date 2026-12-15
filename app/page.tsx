import { readFile } from "node:fs/promises";
import path from "node:path";
import { Markdown } from "@/components/Markdown";
import { VisitorBar } from "@/components/VisitorBar";
import { Workspace } from "@/components/Workspace";
import { getSession } from "@/lib/session";
import { currentVersion, getSettings } from "@/lib/store";

const INTRO = `# publicmain

Talk with Claude about anything. As you talk, Claude keeps **your main.md**: one private document that grows with your thinking. Every version is saved, so you can see what changed and go back.

Everyone's Claude starts from the same grounding, *main*.

Bring your own Anthropic API key and pay only what your messages cost. Nothing more. The code is open source.
`;

export default async function Home() {
  const session = await getSession();

  if (!session) {
    const repoMain = await readFile(path.join(process.cwd(), "main.md"), "utf8").catch(() => "");
    return (
      <>
        <main>
          <article className="doc">
            <Markdown>{repoMain.trim() ? repoMain : INTRO}</Markdown>
          </article>
        </main>
        <VisitorBar />
      </>
    );
  }

  const [version, settings] = await Promise.all([
    currentVersion(session.user.id),
    getSettings(session.user.id),
  ]);
  return <Workspace initialContent={version?.content ?? ""} hasKey={!!settings.apiKeyEnc} />;
}
