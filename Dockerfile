FROM node:20-alpine

WORKDIR /app

# Copy package files first (for better Docker cache)
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm ci

# Copy Prisma schema
COPY prisma ./prisma

# Generate Prisma Client
RUN npx prisma generate

# Copy rest of the application code (excluding what's in .dockerignore)
COPY . .

# Make entrypoint script executable
RUN chmod +x entrypoint.sh

# Expose port
EXPOSE 3000

CMD ["./entrypoint.sh"]

