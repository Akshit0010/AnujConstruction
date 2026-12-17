#!/bin/sh
set -e

if [ "$DB_ENGINE" = "postgresql" ]; then
  echo "Waiting for PostgreSQL at ${POSTGRES_HOST:-db}:${POSTGRES_PORT:-5432}..."
  python - <<'PY'
import os, socket, time
host = os.environ.get("POSTGRES_HOST", "db")
port = int(os.environ.get("POSTGRES_PORT", "5432"))
for _ in range(30):
    try:
        with socket.create_connection((host, port), timeout=2):
            break
    except OSError:
        time.sleep(1)
else:
    raise SystemExit("PostgreSQL did not become reachable in time.")
PY
fi

python manage.py migrate --noinput
python manage.py collectstatic --noinput
python manage.py seed_initial_data

exec "$@"

