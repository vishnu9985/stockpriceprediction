@echo off
echo Starting FinanceAI Application...
echo.

echo Starting Backend Server...
start "FinanceAI Backend" cmd /k "cd /d d:\financeai\financeai\server && node index.js"

timeout /t 2 /nobreak > nul

echo Starting Frontend...
start "FinanceAI Frontend" cmd /k "cd /d d:\financeai\financeai && npm run dev"

echo.
echo Both servers are starting!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5174
echo.
pause
