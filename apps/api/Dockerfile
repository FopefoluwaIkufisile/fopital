FROM node:22-alpine

RUN npm install -g pnpm

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY packages/ ./packages/

RUN pnpm install --frozen-lockfile

COPY apps/api ./apps/api

RUN pnpm --filter api prisma:generate
RUN pnpm --filter api build && ls -la /app/apps/api/

WORKDIR /app/apps/api

EXPOSE 3001

CMD ["sh", "-c", "ls -la /app/apps/api/dist/ && node dist/main"]