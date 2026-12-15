import { Markdown } from "@/components/Markdown";

export const metadata = { title: "Privacy · publicmain" };

const TEXT = `# Privacy

*Last updated 15 December 2026*

publicmain is a small open-source project. This is everything it does with your data.

## What is stored

- **From Google sign-in:** your name, email address and profile picture.
- **Your main.md** and every earlier version of it.
- **Your messages** and Claude's replies.
- **Your Anthropic API key**, encrypted.
- **Sign-in sessions,** including the IP address and browser they came from.

## Google user data

publicmain asks Google only for your name, email address and profile picture, and uses them only to create your account and sign you in. They are never sold, shared or used for advertising. publicmain's use of information received from Google APIs adheres to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements.

## Who sees it

Only you, inside the app. Nothing is sold, shared for advertising or tracked with analytics.

To answer your messages, your main.md, your recent messages and your API key are sent to [Anthropic](https://www.anthropic.com/legal/privacy), using your own key under your own Anthropic account. The service runs on Vercel (website), Neon (database) and Modal (where Claude runs); Google handles sign-in.

## Deleting it

Go to **Settings → Delete my account**. That permanently removes everything listed above.

## Questions

Open an issue on [GitHub](https://github.com/ricsaez/publicmain.dev/issues).
`;

export default function Privacy() {
  return (
    <main>
      <article className="doc"><Markdown>{TEXT}</Markdown></article>
    </main>
  );
}
