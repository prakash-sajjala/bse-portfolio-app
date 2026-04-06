"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { yahooToRouteSymbol } from "@/lib/symbols";

type PositionRow = {
  id: string;
  symbol: string;
  quantity: number;
  avgBuyPrice: number;
  currency?: string;
  createdAt: number;
};

export function PortfolioClient() {
  const user = db.useUser();
  const { data, isLoading, error } = db.useQuery(
    user?.id
      ? {
          positions: {
            $: { where: { "owner.id": user.id } },
          },
        }
      : null,
  );

  const positions = useMemo(
    () => (data?.positions ?? []) as PositionRow[],
    [data?.positions],
  );
  const [quotes, setQuotes] = useState<Record<string, number>>({});
  const [loadingQ, setLoadingQ] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [editQty, setEditQty] = useState("");
  const [editAvg, setEditAvg] = useState("");

  useEffect(() => {
    if (!positions.length) {
      setQuotes({});
      return;
    }
    let cancelled = false;
    setLoadingQ(true);
    const symbols = [...new Set(positions.map((p) => p.symbol))];
    Promise.all(
      symbols.map((s) =>
        fetch(`/api/stock/${encodeURIComponent(s)}`)
          .then((r) => r.json())
          .then((j) => [s, j.quote?.regularMarketPrice as number | undefined] as const),
      ),
    )
      .then((rows) => {
        if (cancelled) return;
        const m: Record<string, number> = {};
        for (const [s, price] of rows) {
          if (typeof price === "number" && !Number.isNaN(price)) m[s] = price;
        }
        setQuotes(m);
      })
      .finally(() => {
        if (!cancelled) setLoadingQ(false);
      });
    return () => {
      cancelled = true;
    };
  }, [positions]);

  async function remove(id: string) {
    if (!confirm("Remove this position?")) return;
    await db.transact(db.tx.positions[id].delete());
  }

  function startEdit(p: PositionRow) {
    setEditing(p.id);
    setEditQty(String(p.quantity));
    setEditAvg(String(p.avgBuyPrice));
  }

  async function saveEdit(id: string) {
    const quantity = Number(editQty);
    const avgBuyPrice = Number(editAvg);
    if (!(quantity > 0) || !(avgBuyPrice >= 0)) return;
    await db.transact(
      db.tx.positions[id].update({
        quantity,
        avgBuyPrice,
      }),
    );
    setEditing(null);
  }

  if (error) {
    return (
      <p className="text-sm text-red-400">
        {String((error as { message?: string }).message ?? error)}
      </p>
    );
  }

  if (isLoading) {
    return <p className="text-[var(--muted)]">Loading positions…</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Portfolio</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Unrealized P&amp;L uses latest indicative price vs your average buy.
        </p>
      </div>

      {loadingQ && (
        <p className="text-xs text-[var(--muted)]">Refreshing quotes…</p>
      )}

      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-white/5 text-[var(--muted)]">
            <tr>
              <th className="px-3 py-2 font-medium">Symbol</th>
              <th className="px-3 py-2 font-medium">Qty</th>
              <th className="px-3 py-2 font-medium">Avg buy (₹)</th>
              <th className="px-3 py-2 font-medium">Last (₹)</th>
              <th className="px-3 py-2 font-medium">Value</th>
              <th className="px-3 py-2 font-medium">P&amp;L</th>
              <th className="px-3 py-2 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {positions.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-[var(--muted)]">
                  No positions yet. Add one from a stock detail page.
                </td>
              </tr>
            )}
            {positions.map((p) => {
              const last = quotes[p.symbol];
              const value =
                last != null ? last * p.quantity : null;
              const cost = p.avgBuyPrice * p.quantity;
              const pnl =
                value != null ? value - cost : null;
              const pnlPct =
                cost > 0 && pnl != null ? (pnl / cost) * 100 : null;

              return (
                <tr key={p.id} className="border-t border-white/5">
                  <td className="px-3 py-2 font-mono">
                    <Link
                      href={`/stock/${yahooToRouteSymbol(p.symbol)}`}
                      className="text-[var(--accent)] hover:underline"
                    >
                      {p.symbol.replace(".BO", "")}
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-white">
                    {editing === p.id ? (
                      <input
                        className="w-20 rounded border border-white/10 bg-black/30 px-2 py-1 text-white"
                        value={editQty}
                        onChange={(e) => setEditQty(e.target.value)}
                      />
                    ) : (
                      p.quantity
                    )}
                  </td>
                  <td className="px-3 py-2 text-white">
                    {editing === p.id ? (
                      <input
                        className="w-24 rounded border border-white/10 bg-black/30 px-2 py-1 text-white"
                        value={editAvg}
                        onChange={(e) => setEditAvg(e.target.value)}
                      />
                    ) : (
                      p.avgBuyPrice.toLocaleString("en-IN", {
                        maximumFractionDigits: 2,
                      })
                    )}
                  </td>
                  <td className="px-3 py-2 text-white">
                    {last != null
                      ? last.toLocaleString("en-IN", { maximumFractionDigits: 2 })
                      : "—"}
                  </td>
                  <td className="px-3 py-2 text-white">
                    {value != null
                      ? `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`
                      : "—"}
                  </td>
                  <td
                    className={
                      pnl == null
                        ? "text-[var(--muted)]"
                        : pnl >= 0
                          ? "text-[var(--positive)]"
                          : "text-[var(--negative)]"
                    }
                  >
                    {pnl == null
                      ? "—"
                      : `₹${pnl.toLocaleString("en-IN", { maximumFractionDigits: 0 })} (${pnlPct?.toFixed(1)}%)`}
                  </td>
                  <td className="space-x-2 px-3 py-2 text-right">
                    {editing === p.id ? (
                      <>
                        <button
                          type="button"
                          className="text-xs text-[var(--accent)]"
                          onClick={() => saveEdit(p.id)}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="text-xs text-[var(--muted)]"
                          onClick={() => setEditing(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="text-xs text-[var(--muted)] hover:text-white"
                          onClick={() => startEdit(p)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="text-xs text-red-400 hover:text-red-300"
                          onClick={() => remove(p.id)}
                        >
                          Remove
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
