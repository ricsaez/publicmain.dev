import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { SignInButton } from "@/components/AuthButtons";
import { getSession } from "@/lib/session";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "publicmain",
  description: "Talk with Claude; keep one living document of your thinking.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <header>
          <div className="inner">
          <Link href="/" className="brand">publicmain</Link>
          <nav>
            {session ? (
              <>
                <Link href="/">main.md</Link>
                <Link href="/history">history</Link>
                <Link href="/settings">settings</Link>
              </>
            ) : (
              <>
                <a href="https://github.com/ricsaez/publicmain.dev" target="_blank" rel="noopener noreferrer">open source</a>
                <SignInButton label="Sign in" />
              </>
            )}
          </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
