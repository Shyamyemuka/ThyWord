# ThyWord prototype image. Node.js 26 (Active LTS). If this tag cannot be pulled, change 26 to 24.
FROM node:26-alpine
RUN apk add --no-cache libc6-compat
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY . .
RUN mkdir -p /app/data && npm run build

EXPOSE 3000
CMD ["npm", "start"]
