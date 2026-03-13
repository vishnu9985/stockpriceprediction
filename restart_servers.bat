@echo off
echo Restarting FinanceAI Servers...
echo.

echo Killing existing node processes...
taskkill /F /IM node.exe 2>nul

timeout /t 2 /nobreak > nul

echo Starting Backend Server...
start "FinanceAI Backend" cmd /k "cd /d d:\financeai\financeai\server && node index.js"

timeout /t 2 /nobreak > nul

echo Starting Frontend...
start "FinanceAI Frontend" cmd /k "cd /d d:\financeai\financeai && npm run dev"

echo.
echo Servers restarted!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5174
echo.
pause
