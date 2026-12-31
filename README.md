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

## License

Distributed under the MIT License. See LICENSE for more information.
