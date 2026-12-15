"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignInButton({ label = "Sign in with Google" }: { label?: string }) {
  return (
    <button className="link" onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/" })}>
      {label}
    </button>
  );
}

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      className="secondary"
      onClick={async () => {
        await authClient.signOut();
        router.push("/");
        router.refresh();
      }}
    >
      Sign out
    </button>
  );
}
