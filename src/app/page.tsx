"use client";

import { db } from "@/lib/db";
import { LoginForm } from "@/components/LoginForm";
import { SetupBanner } from "@/components/SetupBanner";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { isLoading, user } = db.useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) router.replace("/markets");
  }, [isLoading, user, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-[var(--muted)]">
        Loading…
      </div>
    );
  }

  if (user) return null;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-semibold text-white">BSE Portfolio</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Magic-code sign-in, BSE quotes (Yahoo), and a positions ledger in InstantDB.
          </p>
        </div>
        <SetupBanner />
        <LoginForm />
      </div>
    </div>
  );
}
