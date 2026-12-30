# One file, two images:
#   web: Nginx serving the built client and proxying /api   (docker build --target web .)
#   api: Node.js contact and GitHub service                 (docker build --target api .)

FROM node:24-alpine AS client-build
WORKDIR /app/client
COPY client/package.json client/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY client/ ./
# Public build-time values only. They end up in the browser bundle.
ARG VITE_SITE_URL=""
ARG VITE_API_BASE_URL="/api"
ENV VITE_SITE_URL=$VITE_SITE_URL VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

FROM node:24-alpine AS server-build
WORKDIR /app
COPY server/package.json server/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY server/ ./
# The chat assistant's knowledge is generated from the site's content.
COPY client/src/data /client/src/data
RUN npm run build && npm prune --omit=dev --no-audit --no-fund

FROM node:24-alpine AS api
ENV NODE_ENV=production PORT=4000
WORKDIR /app
COPY --from=server-build /app/package.json ./
COPY --from=server-build /app/node_modules ./node_modules
COPY --from=server-build /app/dist ./dist
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=4s --start-period=10s CMD wget -qO- http://127.0.0.1:4000/api/health || exit 1
CMD ["node", "dist/index.js"]

FROM nginx:1.29-alpine AS web
# Rendered to /etc/nginx/conf.d/default.conf at start, with API_UPSTREAM filled in.
ENV API_UPSTREAM=api:4000 NGINX_ENVSUBST_FILTER=API_UPSTREAM
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=client-build /app/client/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=4s --start-period=5s CMD wget -qO- http://127.0.0.1/healthz || exit 1
