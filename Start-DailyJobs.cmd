@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -Command "if (!(Get-Process mongod -ErrorAction SilentlyContinue | Where-Object Path -eq (Resolve-Path '.env-runtime/mongod.exe').Path)) { Start-Process -WindowStyle Hidden -FilePath '.env-runtime/mongod.exe' -ArgumentList '--dbpath .env-runtime/data --logpath .env-runtime/mongo.log --bind_ip 127.0.0.1 --port 27027' }"
call npm.cmd run dev -- --hostname 127.0.0.1 --port 3001
if errorlevel 1 pause
