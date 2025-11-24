#!/bin/sh
set -e

echo "Waiting for database to be ready..."
tsx wait-for-db.js

echo "Running migrations..."
npx prisma migrate deploy

echo "Seeding database..."
npx prisma db seed

echo "Starting application..."
exec tsx index.ts

