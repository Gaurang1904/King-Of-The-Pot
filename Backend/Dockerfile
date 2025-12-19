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

# Start both API and indexer
CMD ["npm", "run", "dev"]
