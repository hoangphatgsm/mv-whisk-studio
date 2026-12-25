@echo off
cd /d "%~dp0"
rem Mo server PowerShell an hoan toan roi thoat CMD ngay.
rem Dong het tab/trinh duyet tool: server tu tat sau khoang 15 giay.
start "" /min powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0server.ps1"
exit /b 0
