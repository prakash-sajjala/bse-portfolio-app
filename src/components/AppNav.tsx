"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { db } from "@/lib/db";

const links = [
  { href: "/markets", label: "Markets" },
  { href: "/portfolio", label: "Portfolio" },
];

export function AppNav() {
  const pathname = usePathname();
  const user = db.useUser();

  return (
    <header className="border-b border-white/10 bg-black/20">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/markets" className="font-semibold text-white">
            BSE Portfolio
          </Link>
          <nav className="flex gap-4 text-sm">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={
                  pathname === l.href
                    ? "text-white"
                    : "text-[var(--muted)] hover:text-white"
                }
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden text-[var(--muted)] sm:inline">{user.email}</span>
          <button
            type="button"
            onClick={() => db.auth.signOut()}
            className="rounded-lg border border-white/10 px-3 py-1 text-[var(--muted)] hover:bg-white/5 hover:text-white"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
