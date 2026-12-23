@echo off
setlocal
echo ==========================================
echo   TailRemote Android - Generar APK
echo ==========================================
echo.

if exist "C:\Program Files\Android\Android Studio\jbr\bin" set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
if exist "%JAVA_HOME%\bin\java.exe" set "PATH=%JAVA_HOME%\bin;%PATH%"

if "%ANDROID_HOME%"=="" set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
if not exist "%ANDROID_HOME%" (
  echo [ERROR] No se encontro Android SDK en %ANDROID_HOME%
  echo Instala Android Studio y abrelo una vez para descargar el SDK.
  pause
  exit /b 1
)

echo [1/3] Construyendo la app web...
call npm run build
if %errorlevel% neq 0 goto builderr

echo.
echo [2/3] Sincronizando con Android...
call npx cap sync android
if %errorlevel% neq 0 goto syncerr

echo.
echo [3/3] Compilando APK (debug)...
cd android
call gradlew.bat assembleDebug --no-daemon
if %errorlevel% neq 0 goto apkerr
cd ..

copy /Y "android\app\build\outputs\apk\debug\app-debug.apk" "TailRemote-Android.apk" >nul

echo.
echo ==========================================
echo  APK LISTO:
echo  %CD%\TailRemote-Android.apk
echo ==========================================
echo.
echo Copia ese archivo a tu celular Android 10 o superior y toca para instalar.
echo (Activa "Instalar apps de origen desconocido" si te lo pide.)
echo.
pause
exit /b 0

:builderr
echo [ERROR] Fallo el build web.
pause
exit /b 1
:syncerr
echo [ERROR] Fallo la sincronizacion de Capacitor.
pause
exit /b 1
:apkerr
cd ..
echo [ERROR] Fallo la compilacion del APK.
pause
exit /b 1
