@echo off
echo Starting Vegetable Order System...
start cmd /k "cd /d c:\Users\chaok\Desktop\SCHOOl\building-monitor-system\vegetable-order-system\backend && node server.js"
start cmd /k "cd /d c:\Users\chaok\Desktop\SCHOOl\building-monitor-system\vegetable-order-system\frontend && npm run dev"
echo System is starting up.
echo - Backend API: http://127.0.0.1:5000
echo - Frontend Website: http://127.0.0.1:5173/
pause
