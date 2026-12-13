@echo off
setlocal EnableExtensions
title Empaquetar ALMACEMA Control Diario (Portable)

set "SCRIPT_DIR=%~dp0"
if "%SCRIPT_DIR:~-1%"=="\" set "SCRIPT_DIR=%SCRIPT_DIR:~0,-1%"
pushd "%SCRIPT_DIR%" >nul 2>&1
if errorlevel 1 (
  echo [ERROR] No se pudo acceder a la carpeta del proyecto: %SCRIPT_DIR%
  pause
  exit /b 1
)

echo [1/3] Compilando aplicacion en 1 solo archivo HTML portable...
call npm run build:portable
if errorlevel 1 (
  echo [ERROR] Fallo la compilacion portable.
  popd
  pause
  exit /b 1
)

echo [2/3] Generando paquete ZIP listo para USB / Red / OneDrive / Correo...
if exist "ALMACEMA_Control_Diario_Portable.zip" del /f /q "ALMACEMA_Control_Diario_Portable.zip"
powershell -NoProfile -Command "Compress-Archive -Path 'portable\*' -DestinationPath 'ALMACEMA_Control_Diario_Portable.zip' -Force"
if errorlevel 1 (
  echo [ERROR] No se pudo crear el archivo ZIP.
  popd
  pause
  exit /b 1
)
if exist "public\portable" copy /y "ALMACEMA_Control_Diario_Portable.zip" "public\portable\ALMACEMA_Control_Diario_Portable.zip" >nul

echo [3/3] Listo!
echo   - Archivo unico offline: portable\Control_Diario_ALMACEMA_Portable.html
echo   - Paquete completo ZIP : ALMACEMA_Control_Diario_Portable.zip
popd
pause
endlocal
