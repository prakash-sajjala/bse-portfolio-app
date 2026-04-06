"use client";

import { db } from "@/lib/db";
import { AppNav } from "@/components/AppNav";
import { MarketsClient } from "@/components/MarketsClient";
import { SetupBanner } from "@/components/SetupBanner";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function MarketsPage() {
  const { isLoading, user } = db.useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) router.replace("/");
  }, [isLoading, user, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-[var(--muted)]">
        Loading…
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen">
      <AppNav />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <SetupBanner />
        <MarketsClient />
      </main>
    </div>
  );
}
