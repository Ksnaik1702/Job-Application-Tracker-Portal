FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json
RUN npm install
FROM node:22-alpine AS build
ARG API_URL=http://localhost:3001
ENV API_URL=$API_URL
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm --workspace apps/web run build
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV API_URL=http://api:3001
COPY --from=build /app/apps/web/.next ./apps/web/.next
COPY --from=build /app/apps/web/public ./apps/web/public
COPY --from=build /app/apps/web/package.json ./apps/web/package.json
COPY --from=build /app/node_modules ./node_modules
COPY package.json ./package.json
COPY apps/web/next.config.js ./apps/web/next.config.js
EXPOSE 3000
CMD ["npm","--workspace","apps/web","run","start"]
