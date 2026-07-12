# Fopital

Fopital is a full-stack personal finance application that helps track spending across multiple bank accounts. It handles messy multi-bank CSV files, connects directly to live bank data via Plaid, and uses AI to automatically categorize transactions based on past user corrections.

## Tech Stack

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Recharts
- **Backend:** NestJS, TypeScript, Prisma ORM
- **Database:** Supabase (PostgreSQL)
- **Hosting:** Vercel (Frontend), Railway (Backend)

---

## Key Features

- **Multi-Bank CSV Parser:** Automatically detects the bank format (RBC, Scotiabank, BMO, PC Financial, or Wealthsimple) when you drop in a CSV file and processes it cleanly.
- **Plaid Sync:** Connects securely to real bank accounts to automatically pull in daily transactions.
- **Smart AI Categorization:** Uses the Gemini API to categorize raw transactions. If you manually change a category, the app remembers that preference and applies it to similar transactions in future imports.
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
GEMINI_API_KEY="your_gemini_api_key"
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
```

Start the development server:

```bash
pnpm dev
```

---

## License

Distributed under the MIT License. See LICENSE for more information.
