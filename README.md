# Fopital

A personal finance app for importing transactions, organizing accounts and understanding spending across categories.

[Live app](https://fopital.com) · [CI results](https://github.com/FopefoluwaIkufisile/fopital/actions) · [Demo CSV](docs/demo-rbc.csv)

## Features

- CSV imports for RBC, Scotiabank, BMO, PC Financial, Wealthsimple and Fopital's own format.
- Account-scoped duplicate detection for repeated imports.
- Categorization using merchant keywords, saved category corrections and optional Gemini assistance (synthetic data only by default).
- Plaid Sandbox account linking and manual transaction sync, including pagination, modified and removed transactions, and persisted cursors.
- Spending analytics, budgets, savings goals and financial calculators.

## Try it with synthetic data

Download [demo-rbc.csv](docs/demo-rbc.csv). All descriptions and amounts in this fixture are fictional. It contains 13 rows, including one intentional duplicate, in an RBC-style format.

1. Sign in or create a test account. Create a new manual account named **Demo Checking** with a zero starting balance.
2. Open the account, choose **Import Transaction** from its menu, and upload the CSV. Leave AI categorization disabled.
3. The expected result on a fresh account is 12 imported and 1 duplicate skipped.
4. Import the same file again into the same account. The expected result is 0 imported and 13 duplicates skipped.
5. In December 2026, the imported transactions should total $4,400.00 income and $1,211.09 expenses. Review the spending categories and try correcting a category.

For bank linking, use Plaid Sandbox test institutions and fictional credentials only. Open a linked account and use **Sync transactions**; repeating the action should not create duplicate provider transactions. Do not connect a real bank or upload a real financial statement for this demo.

## Architecture

| Layer | Stack |
| --- | --- |
| Frontend | Next.js App Router, TypeScript, Tailwind CSS, TanStack Query, Recharts |
| API | NestJS, TypeScript, REST, JWT authentication |
| Data | PostgreSQL (Supabase), Prisma ORM |
| Integrations | Plaid Sandbox, optional Google Gemini |
| Deployment | Vercel (frontend), Railway (backend) |
| CI | GitHub Actions, Jest, Turborepo production builds |

```mermaid
flowchart TD
  CSV[CSV file] --> UI[Next.js: parse and preview]
  UI --> API[NestJS REST API]
  API --> Categorize[Saved corrections and keyword rules]
  Categorize --> Dedup[Account-scoped duplicate check]
  Dedup --> DB[(PostgreSQL)]
  API --> Sync[Plaid: paginated transaction sync]
  Sync --> DB
  DB --> API
```

CSV rows are normalized in the frontend and sent to the backend in batches. The database enforces a unique account/transaction-hash constraint, so repeated inserts are rejected even if two requests race. Plaid sync collects all pages before applying transaction changes and advancing the cursor within one database transaction.

`apps/frontend` contains the UI and CSV adapters; `apps/backend` contains the API, Prisma schema, migrations and service tests.

## Local setup

Use Node.js 22 and pnpm 9 (matching CI). Run the following from a terminal:

```bash
git clone https://github.com/FopefoluwaIkufisile/fopital.git
cd fopital
pnpm install --frozen-lockfile
```

Create `apps/backend/.env`:

```dotenv
DATABASE_URL="your-postgresql-connection-string"
DIRECT_URL="your-direct-postgresql-connection-string"
FRONTEND_URL="http://localhost:3000"
JWT_ACCESS_SECRET="your-access-token-secret"
JWT_REFRESH_SECRET="your-refresh-token-secret"
PLAID_CLIENT_ID="your-sandbox-client-id"
PLAID_SECRET="your-sandbox-secret"
PLAID_TOKEN_ENCRYPTION_KEY="your-base64-encoded-32-byte-key"
PLAID_ENV="sandbox"
ENABLE_GEMINI_CATEGORIZATION="false"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GOOGLE_CALLBACK_URL="http://localhost:3001/auth/google/callback"
```

Generate the encryption key with `openssl rand -base64 32`. Use the same backend-only key for environments sharing a database; never commit it. Configure Google OAuth credentials for local startup, and register the callback URL in your OAuth client.

From the repository root:

```bash
cd apps/backend
pnpm prisma:generate
pnpm prisma:migrate-dev
pnpm start:dev
```

Use a separate development database for development migrations. API documentation is available at `http://localhost:3001/api/docs`.

In a separate terminal, create `apps/frontend/.env.local`:

```dotenv
NEXT_PUBLIC_API_URL="http://localhost:3001"
NEXT_PUBLIC_ENABLE_GEMINI_CATEGORIZATION="false"
```

From the repository root:

```bash
cd apps/frontend
pnpm dev
```

Open `http://localhost:3000`.

## Tests and reliability

GitHub Actions runs the behavioral backend regression suites and both production builds. The current targeted suites cover import duplicate conflicts, Gemini response validation and fallback alignment, Plaid pagination and synchronization failures, account ownership and response privacy, refresh-token storage, and Plaid token encryption/backfill. These are mocked unit/regression tests, not a complete repository test suite or a live banking integration test.

Run the CI commands from the repository root:

```bash
pnpm --filter backend prisma:generate
pnpm --filter backend exec jest --runInBand transactions.service.spec.ts plaid.service.spec.ts auth.service.spec.ts accounts.service.spec.ts plaid-token.crypto.spec.ts plaid-token-migration.spec.ts
pnpm run build
```

Configure `DIRECT_URL` for Prisma generation (a development PostgreSQL connection string is sufficient; the regression tests use mocks).

## Privacy and known limitations

- Plaid tokens are encrypted with AES-256-GCM; account API responses never expose provider tokens. Refresh tokens are stored as digests, not raw values.
- AI assistance defaults off. Both flags and a backend Gemini key are required, and the user must explicitly opt in for each import. The transaction description and type are sent to Gemini when opted in. Descriptions can contain sensitive details; use only synthetic data until the [Gemini API terms](https://ai.google.dev/gemini-api/terms) and privacy requirements are reviewed for real financial information.
- CSV deduplication uses a fingerprint of description, amount and date. Legitimate identical-looking purchases on the same date can be treated as duplicates. Plaid uses provider transaction IDs instead.
- Plaid integration has been tested in Sandbox; this project is not a production-certified banking application. Automated tests do not establish categorization accuracy across real statements, complete account isolation, or production security.
- The dashboard is a portfolio prototype; user adoption and categorization accuracy have not been measured.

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
