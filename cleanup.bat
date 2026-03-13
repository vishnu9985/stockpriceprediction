@echo off
cd d:\financeai
if exist src rd /s /q src
if exist test_api.js del test_api.js
if exist test_realtime.js del test_realtime.js
if exist test_server.js del test_server.js
if exist run_test.bat del run_test.bat
cd financeai\server
if exist test.js del test.js
if exist debug.js del debug.js
if exist fix.js del fix.js
if exist fix2.js del fix2.js
echo Cleanup complete!
pause
