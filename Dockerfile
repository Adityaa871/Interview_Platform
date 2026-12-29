FROM node:24-bookworm-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --include=dev --no-audit --no-fund
COPY frontend/ ./
ARG VITE_CLERK_PUBLISHABLE_KEY
ARG VITE_STREAM_API_KEY
ENV VITE_API_URL=/api
RUN test -n "$VITE_CLERK_PUBLISHABLE_KEY" && test -n "$VITE_STREAM_API_KEY" && npm run build

FROM node:24-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY --chown=node:node backend/src/ ./src/
COPY --from=frontend-build --chown=node:node /app/frontend/dist /app/frontend/dist
USER node
EXPOSE 8080
CMD ["node", "src/server.js"]
