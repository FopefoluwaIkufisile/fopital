FROM node:22-alpine

RUN npm install -g pnpm

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/backend/package.json ./apps/backend/
COPY packages/ ./packages/
COPY apps/backend ./apps/backend

RUN pnpm install --frozen-lockfile

RUN pnpm --filter backend prisma:generate

RUN pnpm --filter backend build

EXPOSE 3001

CMD ["node", "apps/backend/dist/src/main"]