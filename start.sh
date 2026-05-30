#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT_DIR"

command -v node >/dev/null 2>&1 || { echo "Node.js is required"; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "npm is required"; exit 1; }

if [ ! -f backend/.env ]; then
  cp backend/.env.example backend/.env
  echo "Created backend/.env. Add your OPENAI_API_KEY before using live search."
fi

if [ ! -d backend/node_modules ]; then
  npm --prefix backend install
fi

if [ ! -d frontend/node_modules ]; then
  npm --prefix frontend install --legacy-peer-deps
fi

npm --prefix backend run dev &
BACKEND_PID=$!

npm --prefix frontend start &
FRONTEND_PID=$!

cleanup() {
  kill "$BACKEND_PID" "$FRONTEND_PID" >/dev/null 2>&1 || true
}
trap cleanup EXIT INT TERM

echo "Backend:  http://localhost:3000/api/health"
echo "Frontend: http://localhost:4200"
wait
