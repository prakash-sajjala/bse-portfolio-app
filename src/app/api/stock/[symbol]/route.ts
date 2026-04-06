import { NextResponse } from "next/server";
import YahooFinance from "yahoo-finance2";
import { getCached, setCached } from "@/lib/quote-cache";
import { routeToYahooSymbol } from "@/lib/symbols";

export const dynamic = "force-dynamic";

const yahooFinance = new YahooFinance();

export async function GET(
  _req: Request,
  context: { params: Promise<{ symbol: string }> },
) {
  const { symbol } = await context.params;
  let yahooSymbol: string;
  try {
    yahooSymbol = routeToYahooSymbol(symbol);
  } catch {
    return NextResponse.json({ error: "Invalid symbol" }, { status: 400 });
  }

  const cacheKey = `quote:${yahooSymbol}`;
  const hit = getCached<Record<string, unknown>>(cacheKey);
  if (hit) return NextResponse.json(hit);

  try {
    const quote = await yahooFinance.quote(yahooSymbol);

    const payload = {
      quote,
      fetchedAt: Date.now(),
      disclaimer:
        "Quotes are indicative (Yahoo Finance), not official BSE real-time data.",
    };
    setCached(cacheKey, payload);
    return NextResponse.json(payload);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Upstream error";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
