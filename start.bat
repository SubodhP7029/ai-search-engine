@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo npm is required.
  pause
  exit /b 1
)

if not exist "backend\.env" (
  copy "backend\.env.example" "backend\.env" >nul
  echo Created backend\.env. Add your OPENAI_API_KEY before using live search.
)

if not exist "backend\node_modules" (
  call npm --prefix backend install
)

if not exist "frontend\node_modules" (
  call npm --prefix frontend install --legacy-peer-deps
)

start "AI Search Backend" cmd /k "cd /d %cd%\backend && npm run dev"
start "AI Search Frontend" cmd /k "cd /d %cd%\frontend && npm start -- --open"

echo Backend:  http://localhost:3000/api/health
echo Frontend: http://localhost:4200
pause
