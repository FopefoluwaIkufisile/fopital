# Fopital

Fopital is a full-stack personal finance application that helps track spending across multiple bank accounts. It handles messy multi-bank CSV files, supports linked-bank transaction synchronization in Plaid Sandbox, and categorizes transactions using keyword rules, past user corrections, and optional AI-assisted categorization for synthetic demonstration data.

## Tech Stack

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Recharts
- **Backend:** NestJS, TypeScript, Prisma ORM
- **Database:** Supabase (PostgreSQL)
- **Hosting:** Vercel (Frontend), Railway (Backend)

---

## Key Features

- **Multi-Bank CSV Parser:** Automatically detects the bank format (RBC, Scotiabank, BMO, PC Financial, or Wealthsimple) when you drop in a CSV file and processes it cleanly.
- **Plaid Sync:** Imports and updates linked-account transactions through Plaid Sandbox, including cursor-based pagination.
- **Transaction Categorization:** Uses local keyword rules and saved user corrections by default. The optional Gemini integration is disabled unless enabled on the server and explicitly selected for an import; enable it only for synthetic demonstration data.
- **Interactive Analytics:** A clean dashboard built with Recharts showing month-over-month category spending, trends, and income vs. expense breakdowns.
- **Authentication:** JWT-based login with HTTP-only refresh cookies and hashed refresh-token storage.

---

## Project Structure

This is a decoupled monorepo split into two main sections:

- `apps/frontend`: The Next.js user interface and charts.
- `apps/backend`: The NestJS REST API, database migrations, and external service integrations.

---

## Local Setup

### 1. Clone & Install

```bash
git clone https://github.com/FopefoluwaIkufisile/fopital.git
cd fopital
pnpm install
```

### 2. Backend Configuration

Create an `.env` file in `apps/backend`.

```bash
DATABASE_URL="your-postgresql-connection-string"
DIRECT_URL="your-direct-postgresql-connection-string"
FRONTEND_URL="http://localhost:3000"
JWT_ACCESS_SECRET="your-access-token-secret"
JWT_REFRESH_SECRET="your-refresh-token-secret"
PLAID_CLIENT_ID="your_plaid_client_id"
PLAID_SECRET="your_plaid_secret"
PLAID_TOKEN_ENCRYPTION_KEY="your-base64-encoded-32-byte-key"
ENABLE_GEMINI_CATEGORIZATION="false"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GOOGLE_CALLBACK_URL="http://localhost:3001/auth/google/callback"
PLAID_ENV="sandbox"
```

Generate the encryption key with `openssl rand -base64 32` and store it securely as the backend-only `PLAID_TOKEN_ENCRYPTION_KEY`. Use the same key for deployments that share a database. Never commit or expose it to the frontend.

Run migrations against your development database and start the server:

```bash
cd apps/backend
pnpm prisma:generate
pnpm prisma:migrate-dev
pnpm start:dev
```

### 3. Frontend Configuration



Create a `.env.local` file in `apps/frontend`:

```bash
NEXT_PUBLIC_API_URL="http://localhost:3001"
NEXT_PUBLIC_ENABLE_GEMINI_CATEGORIZATION="false"
```

For a local synthetic-data demo, set both Gemini categorization flags to `true` and configure `GEMINI_API_KEY` in the backend environment only. The import form then offers an unchecked opt-in. If selected, the transaction description and transaction type fields are sent to Google Gemini. Descriptions can themselves contain sensitive details. Do not use real financial statements with the demo integration. Review the [Gemini API terms](https://ai.google.dev/gemini-api/terms) and privacy requirements before enabling AI on real financial data.

Start the development server:

```bash
cd apps/frontend
pnpm dev
```

---

## Plaid token maintenance

New Plaid access tokens are encrypted using AES-256-GCM before storage. The backend decrypts them only when sending a request to Plaid. The existing database column is unchanged; no Prisma schema migration is required.

For an existing deployment, set the key on Railway before deploying the new backend. Once the upgraded backend is running and the old backend has stopped, migrate legacy tokens using the intended database and the same encryption key:

```bash
cd apps/backend
pnpm prisma:generate
pnpm plaid:encrypt-existing
```

The command validates previously encrypted values, replaces only unchanged legacy tokens, and prints counts rather than token values. It can be rerun; existing encrypted accounts are left alone. Legacy links cannot sync until migrated. Check the counts and try a Sandbox sync afterward. Do not point the command at an unintended database or change the key after encryption: losing the key means existing links must be reconnected. Historical database backups may still contain plaintext tokens.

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
