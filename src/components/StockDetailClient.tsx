"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { db, id } from "@/lib/db";
import { routeToYahooSymbol } from "@/lib/symbols";

type QuotePayload = {
  quote?: {
    regularMarketPrice?: number;
    regularMarketChange?: number;
    regularMarketChangePercent?: number;
    regularMarketPreviousClose?: number;
    marketCap?: number;
    longName?: string;
    shortName?: string;
    symbol?: string;
    fullExchangeName?: string;
    fiftyTwoWeekHigh?: number;
    fiftyTwoWeekLow?: number;
    trailingPE?: number;
  };
  error?: string;
  disclaimer?: string;
  fetchedAt?: number;
};

type ChartPoint = { date: string; close: number };

function parseChartPayload(c: { chart?: Record<string, unknown> }): ChartPoint[] {
  const ch = c.chart as Record<string, unknown> | undefined;
  if (!ch) return [];
  const quotes = ch.quotes;
  if (Array.isArray(quotes)) {
    return quotes
      .filter((x: { close?: number | null }) => x != null && x.close != null)
      .map((x: { date?: Date | string; close?: number }) => ({
        date:
          typeof x.date === "string"
            ? x.date.slice(0, 10)
            : new Date(x.date as Date).toISOString().slice(0, 10),
        close: Number(x.close),
      }));
  }
  const ts = ch.timestamp as number[] | undefined;
  const quoteArr = ch.indicators as { quote?: Array<{ close?: (number | null)[] }> } | undefined;
  const closes = quoteArr?.quote?.[0]?.close;
  if (!ts || !closes || !Array.isArray(ts)) return [];
  return ts
    .map((t, i) => ({
      date: new Date(t * 1000).toISOString().slice(0, 10),
      close: closes[i] != null ? Number(closes[i]) : NaN,
    }))
    .filter((p) => !Number.isNaN(p.close));
}


export function StockDetailClient({ routeSymbol }: { routeSymbol: string }) {
  const yahooSymbol = routeToYahooSymbol(routeSymbol);
  const user = db.useUser();

  const [quoteData, setQuoteData] = useState<QuotePayload | null>(null);
  const [chart, setChart] = useState<ChartPoint[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [qty, setQty] = useState("1");
  const [avg, setAvg] = useState("");
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setErr(null);
    const enc = encodeURIComponent(yahooSymbol);
    Promise.all([
      fetch(`/api/stock/${enc}`).then((r) => r.json()),
      fetch(`/api/chart/${enc}`).then((r) => r.json()),
    ])
      .then(([q, c]) => {
        if (cancelled) return;
        if (q.error) setErr(q.error);
        else setQuoteData(q);
        setChart(parseChartPayload(c));
      })
      .catch(() => {
        if (!cancelled) setErr("Failed to load stock");
      });
    return () => {
      cancelled = true;
    };
  }, [yahooSymbol]);

  const q = quoteData?.quote;
  const price = q?.regularMarketPrice;
  const prev = q?.regularMarketPreviousClose;

  async function addToPortfolio() {
    setSaveMsg(null);
    const quantity = Number(qty);
    const avgBuy = Number(avg);
    if (!(quantity > 0) || !(avgBuy >= 0) || Number.isNaN(avgBuy)) {
      setSaveMsg("Enter positive quantity and non-negative average price.");
      return;
    }
    if (!price && avg === "") {
      setSaveMsg("Enter average buy price (₹).");
      return;
    }
    const avgBuyPrice =
      avg !== "" ? avgBuy : price ?? 0;

    try {
      await db.transact(
        db.tx.positions[id()].update({
          symbol: yahooSymbol,
          quantity,
          avgBuyPrice,
          currency: "INR",
          createdAt: Date.now(),
        }).link({ owner: user.id }),
      );
      setSaveMsg("Saved to portfolio.");
    } catch (e) {
      setSaveMsg(e instanceof Error ? e.message : "Could not save");
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
        <Link href="/markets" className="text-[var(--accent)] hover:underline">
          ← Markets
        </Link>
      </div>

      {err && (
        <div className="rounded-lg border border-red-500/40 bg-red-950/30 px-4 py-2 text-sm text-red-200">
          {err}
        </div>
      )}

      <div>
        <h1 className="text-2xl font-semibold text-white">
          {q?.longName ?? q?.shortName ?? yahooSymbol}
        </h1>
        <p className="text-sm text-[var(--muted)]">
          {yahooSymbol} · {q?.fullExchangeName ?? "BSE"}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-[var(--card)] p-6 lg:col-span-1">
          <p className="text-sm text-[var(--muted)]">Last price</p>
          <p className="mt-1 text-3xl font-semibold text-white">
            {price != null
              ? `₹${price.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`
              : "—"}
          </p>
          {q?.regularMarketChange != null && (
            <p
              className={
                q.regularMarketChange >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]"
              }
            >
              {q.regularMarketChange >= 0 ? "+" : ""}
              {q.regularMarketChange.toFixed(2)} (
              {(q.regularMarketChangePercent ?? 0).toFixed(2)}%)
            </p>
          )}
          {prev != null && (
            <p className="mt-2 text-xs text-[var(--muted)]">
              Prev close: ₹{prev.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-white/10 bg-[var(--card)] p-6 lg:col-span-2">
          <h2 className="text-sm font-medium text-[var(--muted)]">1Y price (daily)</h2>
          <div className="mt-4 h-64 w-full">
            {chart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chart}>
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#8b93a1" />
                  <YAxis
                    domain={["auto", "auto"]}
                    tick={{ fontSize: 10 }}
                    stroke="#8b93a1"
                    tickFormatter={(v) => `₹${v}`}
                  />
                  <Tooltip
                    contentStyle={{ background: "#141a22", border: "1px solid #333" }}
                    labelStyle={{ color: "#e8eaef" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="close"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-[var(--muted)]">No chart data.</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[var(--card)] p-6">
          <h2 className="text-sm font-medium text-white">Snapshot</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--muted)]">52W high</dt>
              <dd className="text-white">
                {q?.fiftyTwoWeekHigh != null
                  ? `₹${q.fiftyTwoWeekHigh.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`
                  : "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--muted)]">52W low</dt>
              <dd className="text-white">
                {q?.fiftyTwoWeekLow != null
                  ? `₹${q.fiftyTwoWeekLow.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`
                  : "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--muted)]">P/E (ttm)</dt>
              <dd className="text-white">
                {q?.trailingPE != null ? q.trailingPE.toFixed(2) : "—"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-white/10 bg-[var(--card)] p-6">
          <h2 className="text-sm font-medium text-white">Add to portfolio</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Stores quantity and average buy price (₹) for P&amp;L on the portfolio page.
          </p>
          <div className="mt-4 flex flex-col gap-3">
            <label className="text-xs text-[var(--muted)]">
              Quantity
              <input
                type="number"
                min={0}
                step="any"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-white"
              />
            </label>
            <label className="text-xs text-[var(--muted)]">
              Avg buy price (₹)
              <input
                type="number"
                min={0}
                step="any"
                value={avg}
                onChange={(e) => setAvg(e.target.value)}
                placeholder={price != null ? String(price) : "0"}
                className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-white"
              />
            </label>
            <button
              type="button"
              onClick={addToPortfolio}
              className="rounded-lg bg-[var(--accent)] py-2 font-medium text-white hover:opacity-90"
            >
              Save position
            </button>
            {saveMsg && <p className="text-sm text-[var(--muted)]">{saveMsg}</p>}
          </div>
        </div>
      </div>

      {quoteData?.disclaimer && (
        <p className="text-xs text-[var(--muted)]">{quoteData.disclaimer}</p>
      )}
    </div>
  );
}
