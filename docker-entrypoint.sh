#!/bin/sh
set -e

attempt=1
max_attempts=30

until npm run db:push; do
  if [ "$attempt" -ge "$max_attempts" ]; then
    echo "Database schema sync failed after $max_attempts attempts."
    exit 1
  fi

  echo "Database is not ready yet or schema sync failed. Retrying in 2 seconds... ($attempt/$max_attempts)"
  attempt=$((attempt + 1))
  sleep 2
done

npm run db:seed

exec npm start
