@echo off
chcp 65001 >nul
title MV Whisk Studio
cd /d "%~dp0"
echo Dang khoi dong MV Whisk Studio...
echo Trinh duyet se tu mo tai http://localhost:8765
echo Hay giu cua so nay mo trong luc dung tool. Dong cua so nay khi da dung xong.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
pause
