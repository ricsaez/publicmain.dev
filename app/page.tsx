import { readFile } from "node:fs/promises";
import Link from "next/link";
import path from "node:path";
import { Markdown } from "@/components/Markdown";
import { VisitorBar } from "@/components/VisitorBar";
import { Workspace } from "@/components/Workspace";
import { getSession } from "@/lib/session";
import { currentVersion, getSettings } from "@/lib/store";

const INTRO = `# publicmain

**publicmain is a thinking companion.** You talk with Claude, Anthropic's AI, about anything. As you talk, Claude keeps **your main.md**: one private document that grows with your thinking. Every version is saved, so you can see exactly what changed and go back to any earlier one.

Everyone's Claude starts from the same shared grounding, *main*.

## How it works

1. Sign in with Google. publicmain uses only your name, email address and profile picture, to create your account. See [Privacy](/privacy).
2. Add your own Anthropic API key. You pay Anthropic only what your messages cost; publicmain charges nothing.
3. Talk. Your main.md and its full history are visible only to you.

publicmain is free and open source.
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
          <p className="meta legal"><Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link></p>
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
