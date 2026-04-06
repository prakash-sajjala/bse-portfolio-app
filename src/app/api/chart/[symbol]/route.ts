import { NextResponse } from "next/server";
import { getCached, setCached } from "@/lib/quote-cache";
import { routeToYahooSymbol } from "@/lib/symbols";

export const dynamic = "force-dynamic";

const UA =
  "Mozilla/5.0 (compatible; BSE-Portfolio-App/1.0; +https://github.com/prakash-sajjala/bse-portfolio-app)";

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

  const cacheKey = `chart:${yahooSymbol}`;
  const hit = getCached<Record<string, unknown>>(cacheKey);
  if (hit) return NextResponse.json(hit);

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=1d&range=1y`;
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json" },
      next: { revalidate: 0 },
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: `Chart HTTP ${res.status}` },
        { status: 502 },
      );
    }
    const json = (await res.json()) as {
      chart?: { result?: Record<string, unknown>[] };
    };
    const r0 = json.chart?.result?.[0];
    if (!r0) {
      return NextResponse.json({ error: "No chart data" }, { status: 502 });
    }

    const payload = { chart: r0, fetchedAt: Date.now() };
    setCached(cacheKey, payload);
    return NextResponse.json(payload);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Upstream error";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
