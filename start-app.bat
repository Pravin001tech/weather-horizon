@echo off
echo Starting Weather App...
cd /d "C:\Users\ASUS\weather-app"
start "" npm run dev -- --port 5177
timeout /t 3 /nobreak >nul
start http://localhost:5177/
exit
