"use client";

import { hasInstantConfig } from "@/lib/db";

export function SetupBanner() {
  if (hasInstantConfig()) return null;
  return (
    <div className="mb-6 rounded-lg border border-amber-600/50 bg-amber-950/40 px-4 py-3 text-sm text-amber-100">
      <p className="font-medium">InstantDB not configured</p>
      <p className="mt-1 text-amber-200/80">
        Copy <code className="rounded bg-black/30 px-1">.env.example</code> to{" "}
        <code className="rounded bg-black/30 px-1">.env.local</code> and set{" "}
        <code className="rounded bg-black/30 px-1">NEXT_PUBLIC_INSTANT_APP_ID</code>{" "}
        from your{" "}
        <a
          href="https://instantdb.com/dash"
          className="underline"
          target="_blank"
          rel="noreferrer"
        >
          Instant dashboard
        </a>
        . Run{" "}
        <code className="rounded bg-black/30 px-1">
          npx instant-cli@latest push schema
        </code>{" "}
        and{" "}
        <code className="rounded bg-black/30 px-1">
          npx instant-cli@latest push perms
        </code>{" "}
        after defining{" "}
        <code className="rounded bg-black/30 px-1">instant.schema.ts</code>.
      </p>
    </div>
  );
}
