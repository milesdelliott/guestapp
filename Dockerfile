# Stage 1: build everything
FROM node:22-alpine AS builder
WORKDIR /app

# Copy manifests first for better layer caching
COPY package.json package-lock.json ./
COPY client/package.json ./client/
COPY server/package.json ./server/

RUN npm ci

# Copy source
COPY tsconfig.base.json ./
COPY client/ ./client/
COPY server/ ./server/

# Build React app into client/dist/ and compile server into server/dist/
RUN npm run build

# Stage 2: lean production image
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# Install only production deps for the server workspace
COPY package.json package-lock.json ./
COPY server/package.json ./server/
RUN npm ci --workspace=server --omit=dev

# Copy compiled output from builder
COPY --from=builder /app/server/dist ./server/dist
COPY --from=builder /app/client/dist ./client/dist

EXPOSE 3000

CMD ["node", "server/dist/index.js"]
