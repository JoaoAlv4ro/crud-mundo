#!/bin/bash
set -e

echo "Syncing database schema..."
npx prisma db push --schema=packages/database/prisma/schema.prisma --skip-generate

echo "Running seed..."
npx tsx packages/database/src/seed.ts

echo "Starting API server..."
exec npx tsx apps/api/src/index.ts
