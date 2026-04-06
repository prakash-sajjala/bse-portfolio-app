"use client";

import { db } from "@/lib/db";
import { AppNav } from "@/components/AppNav";
import { StockDetailClient } from "@/components/StockDetailClient";
import { SetupBanner } from "@/components/SetupBanner";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function StockPage() {
  const params = useParams();
  const routeSymbol = typeof params.symbol === "string" ? params.symbol : "";
  const { isLoading, user } = db.useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) router.replace("/");
  }, [isLoading, user, router]);

  if (isLoading || !routeSymbol) {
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
        <StockDetailClient routeSymbol={routeSymbol} />
      </main>
    </div>
  );
}
