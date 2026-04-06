import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

type Entry = { symbol: string; name: string; bseCode: string };

let cached: Entry[] | null = null;

async function loadSymbols(): Promise<Entry[]> {
  if (cached) return cached;
  const file = path.join(process.cwd(), "public/data/bse-symbols.json");
  const raw = await fs.readFile(file, "utf-8");
  cached = JSON.parse(raw) as Entry[];
  return cached;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const all = await loadSymbols();
  if (!q) {
    return NextResponse.json({ results: all.slice(0, 24) });
  }
  const results = all.filter(
    (r) =>
      r.bseCode.toLowerCase().includes(q) ||
      r.name.toLowerCase().includes(q) ||
      r.symbol.toLowerCase().includes(q),
  );
  return NextResponse.json({ results: results.slice(0, 40) });
}
