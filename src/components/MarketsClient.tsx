"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { yahooToRouteSymbol } from "@/lib/symbols";
import type { BseEntry } from "@/lib/symbols";

export function MarketsClient() {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<BseEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`)
        .then((r) => r.json())
        .then((j) => {
          if (!cancelled) setRows(j.results ?? []);
        })
        .catch(() => {
          if (!cancelled) setRows([]);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [q]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">BSE stocks</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Search a bundled list of BSE symbols (Yahoo: *.BO). Data is indicative only.
        </p>
      </div>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search name or symbol..."
        className="w-full max-w-lg rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-white placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
      />
      <div className="overflow-hidden rounded-xl border border-white/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/5 text-[var(--muted)]">
            <tr>
              <th className="px-4 py-2 font-medium">Symbol</th>
              <th className="px-4 py-2 font-medium">Company</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={2} className="px-4 py-6 text-[var(--muted)]">
                  Loading…
                </td>
              </tr>
            )}
            {!loading &&
              rows.map((r) => (
                <tr key={r.symbol} className="border-t border-white/5 hover:bg-white/[0.03]">
                  <td className="px-4 py-2 font-mono text-[var(--accent)]">
                    <Link href={`/stock/${yahooToRouteSymbol(r.symbol)}`}>{r.bseCode}</Link>
                  </td>
                  <td className="px-4 py-2 text-white/90">{r.name}</td>
                </tr>
              ))}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={2} className="px-4 py-6 text-[var(--muted)]">
                  No matches.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
