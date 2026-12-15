import { Markdown } from "@/components/Markdown";

export const metadata = { title: "Terms · publicmain" };

const TEXT = `# Terms

*Last updated 15 December 2026*

- publicmain is a free, open-source project, provided **as is**, without any warranty. It may change or stop at any time.
- **You bring your own Anthropic API key.** You pay Anthropic for what your messages use, and you follow [Anthropic's usage policies](https://www.anthropic.com/legal/aup).
- **What you write is yours.**
- Don't use publicmain for anything illegal or to harm others or the service. Accounts that do may be removed.
- You can stop using it and delete your account at any time in Settings. See [Privacy](/privacy) for what is stored.
`;

export default function Terms() {
  return (
    <main>
      <article className="doc"><Markdown>{TEXT}</Markdown></article>
    </main>
  );
}
