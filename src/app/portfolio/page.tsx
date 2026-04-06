"use client";

import { db } from "@/lib/db";
import { AppNav } from "@/components/AppNav";
import { PortfolioClient } from "@/components/PortfolioClient";
import { SetupBanner } from "@/components/SetupBanner";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function PortfolioPage() {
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
        <PortfolioClient />
      </main>
    </div>
  );
}
