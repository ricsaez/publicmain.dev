"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function RestoreButton({ versionId }: { versionId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      className="secondary"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const res = await fetch("/api/restore", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ versionId }),
        });
        setBusy(false);
        if (res.ok) {
          router.push("/");
          router.refresh();
        }
      }}
    >
      Restore this version
    </button>
  );
}
