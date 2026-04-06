"use client";

import { useState } from "react";
import { db, hasInstantConfig } from "@/lib/db";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [sentEmail, setSentEmail] = useState("");
  const [code, setCode] = useState("");
  const [err, setErr] = useState<string | null>(null);

  if (!hasInstantConfig()) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-white/10 bg-[var(--card)] p-8 text-center text-[var(--muted)]">
        Add <code className="text-white">NEXT_PUBLIC_INSTANT_APP_ID</code> to{" "}
        <code className="text-white">.env.local</code> to enable login.
      </div>
    );
  }

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      await db.auth.sendMagicCode({ email });
      setSentEmail(email);
    } catch (ex: unknown) {
      const msg =
        typeof ex === "object" && ex !== null && "body" in ex
          ? String((ex as { body?: { message?: string } }).body?.message)
          : "Failed to send code";
      setErr(msg);
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      await db.auth.signInWithMagicCode({ email: sentEmail, code });
    } catch (ex: unknown) {
      const msg =
        typeof ex === "object" && ex !== null && "body" in ex
          ? String((ex as { body?: { message?: string } }).body?.message)
          : "Invalid code";
      setErr(msg);
    }
  }

  if (!sentEmail) {
    return (
      <form
        onSubmit={sendCode}
        className="mx-auto max-w-md space-y-4 rounded-xl border border-white/10 bg-[var(--card)] p-8"
      >
        <h1 className="text-2xl font-semibold text-white">Sign in</h1>
        <p className="text-sm text-[var(--muted)]">
          Enter your email. We will send a 6-digit code (magic code).
        </p>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-white placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
        />
        {err && <p className="text-sm text-red-400">{err}</p>}
        <button
          type="submit"
          className="w-full rounded-lg bg-[var(--accent)] py-2 font-medium text-white hover:opacity-90"
        >
          Send code
        </button>
      </form>
    );
  }

  return (
    <form
      onSubmit={verify}
      className="mx-auto max-w-md space-y-4 rounded-xl border border-white/10 bg-[var(--card)] p-8"
    >
      <h1 className="text-2xl font-semibold text-white">Enter code</h1>
      <p className="text-sm text-[var(--muted)]">
        We emailed a code to <strong className="text-white">{sentEmail}</strong>.
      </p>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={8}
        required
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
        placeholder="6-digit code"
        className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 tracking-widest text-white placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
      />
      {err && <p className="text-sm text-red-400">{err}</p>}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setSentEmail("");
            setCode("");
            setErr(null);
          }}
          className="flex-1 rounded-lg border border-white/10 py-2 text-sm text-[var(--muted)] hover:bg-white/5"
        >
          Back
        </button>
        <button
          type="submit"
          className="flex-1 rounded-lg bg-[var(--accent)] py-2 font-medium text-white hover:opacity-90"
        >
          Verify
        </button>
      </div>
    </form>
  );
}
