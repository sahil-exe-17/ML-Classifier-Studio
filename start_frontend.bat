@echo off
echo Starting ML Classifier Studio Frontend...
cd /d "%~dp0frontend"
powershell -ExecutionPolicy Bypass -Command "npm run dev"
