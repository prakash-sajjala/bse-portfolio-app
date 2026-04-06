# BSE Portfolio

Next.js app: **InstantDB** magic-code auth, **BSE** stock browse/search (bundled symbol list + Yahoo `*.BO` quotes), stock detail with 1Y chart, and a **portfolio** with quantity, average buy, and unrealized P&amp;L.

**Data disclaimer:** Prices and charts come from Yahoo Finance (and bundled symbols). They are indicative, not official BSE real-time data.

## Prerequisites

- **Node.js 20+** and npm. On macOS with Homebrew: `export PATH="/opt/homebrew/bin:$PATH"` (ensure `node` / `npm` resolve).
- An **[InstantDB](https://instantdb.com/dash)** app with **Magic Code** auth enabled.

## Setup

1. Install dependencies:

   ```bash
   cd bse-portfolio-app
   npm install
   ```

2. Environment:

   ```bash
   cp .env.example .env.local
   ```

   Set `NEXT_PUBLIC_INSTANT_APP_ID` to your Instant app ID.

3. Push schema and permissions (from this folder, with Instant CLI logged in):

   ```bash
   npx instant-cli@latest push schema
   npx instant-cli@latest push perms
   ```

   Files: [`instant.schema.ts`](instant.schema.ts), [`instant.perms.ts`](instant.perms.ts).

## Run locally

```bash
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000) — sign in with email + 6-digit code, then use **Markets**, **Stock detail**, and **Portfolio**.

## GitHub remote

```bash
git remote add origin https://github.com/prakash-sajjala/bse-portfolio-app.git
# after commit:
git push -u origin main
```

## Scripts

| Command        | Description        |
| -------------- | ------------------ |
| `npm run dev`  | Dev server (Turbopack) |
| `npm run build`| Production build   |
| `npm run start`| Run production build |
| `npm run lint` | ESLint             |
