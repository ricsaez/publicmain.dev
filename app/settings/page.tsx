import { redirect } from "next/navigation";
import Link from "next/link";
import { SignOutButton } from "@/components/AuthButtons";
import { DeleteAccount } from "@/components/DeleteAccount";
import { KeyForm } from "@/components/KeyForm";
import { ModelForm } from "@/components/ModelForm";
import { getSession } from "@/lib/session";
import { getSettings } from "@/lib/store";

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) redirect("/");
  const settings = await getSettings(session.user.id);

  return (
    <main>
      <h1 className="page-title">Settings</h1>
      <section className="setting">
        <h2>Anthropic API key</h2>
        <KeyForm last4={settings.apiKeyLast4} />
      </section>
      <section className="setting">
        <h2>Model</h2>
        <ModelForm model={settings.model} />
      </section>
      <section className="setting">
        <h2>Account</h2>
        <p>Signed in as {session.user.email}</p>
        <SignOutButton />
      </section>
      <section className="setting">
        <h2>Delete account</h2>
        <DeleteAccount />
      </section>
      <p className="meta"><Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link></p>
    </main>
  );
}
