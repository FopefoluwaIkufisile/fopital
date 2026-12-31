# Fopital

Fopital is a full-stack personal finance application that helps track spending across multiple bank accounts. It handles messy multi-bank CSV files, connects directly to live bank data via Plaid, and categorizes transactions using keyword rules, past user corrections, and optional AI-assisted categorization for synthetic demonstration data.

## Tech Stack

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Recharts
- **Backend:** NestJS, TypeScript, Prisma ORM
- **Database:** Supabase (PostgreSQL)
- **Hosting:** Vercel (Frontend), Railway (Backend)

---

## Key Features

- **Multi-Bank CSV Parser:** Automatically detects the bank format (RBC, Scotiabank, BMO, PC Financial, or Wealthsimple) when you drop in a CSV file and processes it cleanly.
- **Plaid Sync:** Connects securely to real bank accounts to automatically pull in daily transactions.
- **Transaction Categorization:** Uses local keyword rules and saved user corrections by default. The optional Gemini integration is disabled unless enabled on the server and explicitly selected for an import; enable it only for synthetic demonstration data.
- **Interactive Analytics:** A clean dashboard built with Recharts showing month-over-month category spending, trends, and income vs. expense breakdowns.
- **Secure Auth:** JWT-based login system utilizing secure httpOnly refresh token cookies to prevent XSS attacks.

---

## Project Structure

This is a decoupled monorepo split into two main sections:

- `/frontend`: The Next.js user interface and charts.
- `/backend`: The NestJS REST API, database migrations, and external service integrations.

---

## Local Setup

### 1. Clone & Install

```bash
git clone [https://github.com/FopefoluwaIkufisile/fopital.git](https://github.com/FopefoluwaIkufisile/fopital.git)
cd fopital
pnpm install
```

### 2. Backend Configuration

Create env file in root of /backend directory

```bash
DATABASE_URL="your-postgresql-connection-string"
JWT_ACCESS_SECRET="your-access-token-secret"
JWT_REFRESH_SECRET="your-refresh-token-secret"
PLAID_CLIENT_ID="your_plaid_client_id"
PLAID_SECRET="your_plaid_secret"
ENABLE_GEMINI_CATEGORIZATION="false"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GOOGLE_CALLBACK_URL="http://localhost:3001/auth/google/callback"
PLAID_ENV="sandbox"
```

Run the Migrations and Start the server

```bash
pnpm prisma migrate dev
pnpm start:dev
```

### 3. Frontend Configuration



Create a .env.local file in the root of the /frontend directory:

```bash
NEXT_PUBLIC_API_URL="http://localhost:3001"
NEXT_PUBLIC_ENABLE_GEMINI_CATEGORIZATION="false"
```

For a local synthetic-data demo, set both Gemini categorization flags to `true` and configure `GEMINI_API_KEY` in the backend environment only. The import form then offers an unchecked opt-in. If selected, the transaction description and transaction type fields are sent to Google Gemini. Descriptions can themselves contain sensitive details. Do not use real financial statements with the demo integration. Review the [Gemini API terms](https://ai.google.dev/gemini-api/terms) and privacy requirements before enabling AI on real financial data.

Start the development server:

```bash
pnpm dev
```

---

## Authentication maintenance

Refresh tokens are stored as SHA-256 digests with a `sha256:` format prefix. The raw token stays in the HTTP-only refresh cookie; the server verifies its signature before looking up the digest. Existing plaintext sessions are no longer accepted by the upgraded backend, and affected users must sign in again. This change does not require a schema migration or a new environment variable.

After the updated backend is deployed and a fresh login/refresh works, check the intended database for remaining legacy session rows. Do not print or copy token values:

```sql
SELECT COUNT(*) FROM "RefreshTokens" WHERE "token" NOT LIKE 'sha256:%';
```

With the old backend retired and authorization to invalidate legacy sessions, remove only those obsolete rows:

```sql
DELETE FROM "RefreshTokens" WHERE "token" NOT LIKE 'sha256:%';
```

This leaves new digest-backed sessions, users, accounts, and transactions intact. Do not run the cleanup against an unintended database. Previously stored plaintext values may still exist in historical backups; digest storage does not replace session rotation, signing-secret protection, or the wider authentication audit.

---

## License

Distributed under the MIT License. See LICENSE for more information.
