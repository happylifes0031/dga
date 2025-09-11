#!/bin/sh
set -e

echo "? Prisma generate (veiligheidsnet)"
npx prisma generate

echo "? Prisma migrate deploy"
npx prisma migrate deploy

# Seed als je er eentje hebt (js of mjs)
if [ -f prisma/seed.js ]; then
  echo "? Running seed (prisma/seed.js)"
  node --enable-source-maps prisma/seed.js || true
fi

if [ -f prisma/seed.mjs ]; then
  echo "? Running seed (prisma/seed.mjs)"
  node --enable-source-maps prisma/seed.mjs || true
fi

echo "? Starting app: $*"
exec "$@"
