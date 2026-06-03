FROM node:22-alpine

RUN npm install -g pnpm

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY packages/ ./packages/

RUN pnpm install --frozen-lockfile

COPY apps/api ./apps/api

RUN pnpm --filter api prisma:generate
RUN pnpm --filter api build

EXPOSE 3001

CMD ["sh", "-c", "ls /app/apps/api/node_modules | grep express && node dist/src/main"]