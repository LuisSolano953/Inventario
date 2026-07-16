@echo off
title Sistema de Inventario

cd /d "%~dp0"

echo ==========================================
echo      INICIANDO SISTEMA INVENTARIO
echo ==========================================
echo.

REM Ejecuta backend y frontend en una sola consola
start "Sistema Inventario" cmd /k "npm run dev"

echo Esperando que el sistema inicie...
timeout /t 8 /nobreak >nul

REM Abre el navegador automáticamente
start "" "http://localhost:3000"

exit