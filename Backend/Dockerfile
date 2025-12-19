# Build a container for the backend API/indexer (runs TypeScript via tsx)
FROM node:20-alpine

WORKDIR /app

# Install dependencies first for better layer caching
COPY package.json package-lock.json ./
RUN npm ci

# Copy source
COPY . .

# Default port (override with PORT env)
EXPOSE 3000

# Start the API server; run `npm run indexer` if you want the indexer instead
CMD ["npm", "run", "api"]
