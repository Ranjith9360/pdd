@echo off
setlocal enabledelayedexpansion

echo ======================================================================
echo          GoRide Web App to Android APK Converter and Builder
echo ======================================================================
echo.

set "ROOT_DIR=%~dp0"
set "FRONTEND_DIR=%ROOT_DIR%frontend"
set "ANDROID_DIR=%FRONTEND_DIR%\android"
set "APK_SOURCE=%ANDROID_DIR%\app\build\outputs\apk\debug\app-debug.apk"
set "ROOT_APK_DEBUG=%ROOT_DIR%app-debug.apk"
set "ROOT_APK_ALT=%ROOT_DIR%apk-debug.apk"

:: Step 1: Check Node.js
echo [1/6] Locating Node.js environment...
where node >nul 2>nul
if %ERRORLEVEL% equ 0 goto nodeFound

if exist "C:\Program Files\nodejs\node.exe" set "PATH=%PATH%;C:\Program Files\nodejs"
where node >nul 2>nul
if %ERRORLEVEL% equ 0 goto nodeFound

if exist "%LocalAppData%\Programs\nodejs\node.exe" set "PATH=%PATH%;%LocalAppData%\Programs\nodejs"
where node >nul 2>nul
if %ERRORLEVEL% equ 0 goto nodeFound

set "NODE_X86=C:\Program Files (x86)\nodejs\node.exe"
if exist "%NODE_X86%" set "PATH=%PATH%;C:\Program Files (x86)\nodejs"
where node >nul 2>nul
if %ERRORLEVEL% equ 0 goto nodeFound

echo.
echo [ERROR] Node.js was not found on your system!
echo Please install Node.js from https://nodejs.org/
pause
exit /b 1

:nodeFound
echo      - Node.js environment verified.

:: Step 2: Install dependencies and setup Gradle wrapper jar
echo.
echo [2/6] Preparing frontend dependencies and Gradle wrapper...
cd /d "%FRONTEND_DIR%"
if not exist "node_modules\@capacitor\android" (
    echo      - Installing Capacitor Android dependencies...
    call npm install
)

if exist "setup-build.js" (
    call node setup-build.js
)

:: Step 3: Build Web Application (Vite)
echo.
echo [3/6] Building Web Application (Vite)...
cd /d "%FRONTEND_DIR%"
call npm run build
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Web app build failed! Check errors above.
    pause
    exit /b 1
)
echo      - Web build succeeded! Compiled files saved to frontend\dist.

:: Step 4: Synchronize Web Assets with Capacitor Android Platform
echo.
echo [4/6] Syncing assets to Capacitor Android project...
call npx cap sync android
if %ERRORLEVEL% neq 0 (
    echo [WARNING] Capacitor sync warning. Continuing...
)
echo      - Native Android assets synced.

:: Step 5: Check Java and Android SDK Prerequisites
echo.
echo [5/6] Checking Java and Android SDK Build Tools...
if defined JAVA_HOME goto javaFound

where java >nul 2>nul
if %ERRORLEVEL% equ 0 goto javaFound

if exist "C:\Program Files\Android\Android Studio\jbr\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
    set "PATH=!PATH!;C:\Program Files\Android\Android Studio\jbr\bin"
    goto javaFound
)

:javaFound
if defined JAVA_HOME (
    echo      - JAVA_HOME is set to: %JAVA_HOME%
) else (
    echo      - Java verified in environment.
)

if defined ANDROID_HOME (
    echo      - ANDROID_HOME is set to: %ANDROID_HOME%
) else if defined ANDROID_SDK_ROOT (
    echo      - ANDROID_SDK_ROOT is set to: %ANDROID_SDK_ROOT%
) else if exist "%LOCALAPPDATA%\Android\Sdk" (
    set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
    echo      - Auto-detected Android SDK at: !ANDROID_HOME!
) else (
    echo      - Note: Ensure Android SDK / Android Studio is installed for Gradle build.
)

:: Step 6: Compile Android APK using Gradle
echo.
echo [6/6] Compiling Android APK (Debug mode)...
cd /d "%ANDROID_DIR%"

if exist "gradlew.bat" (
    call gradlew.bat assembleDebug
) else (
    call gradle assembleDebug
)

if %ERRORLEVEL% neq 0 (
    echo.
    echo ======================================================================
    echo [BUILD ERROR] Gradle compilation encountered an issue.
    echo.
    echo Troubleshooting Steps:
    echo 1. Ensure JDK 17+ is installed and JAVA_HOME is configured.
    echo 2. Ensure Android SDK is installed (via Android Studio).
    echo 3. You can also open the '%FRONTEND_DIR%\android' folder in Android Studio
    echo    and click 'Build -> Build APK(s)'.
    echo ======================================================================
    pause
    exit /b 1
)

:: Copy resulting APK to Directory
echo.
if exist "%APK_SOURCE%" (
    copy /y "%APK_SOURCE%" "%ROOT_APK_DEBUG%" >nul
    copy /y "%APK_SOURCE%" "%ROOT_APK_ALT%" >nul
    echo ======================================================================
    echo                SUCCESS! APK GENERATION COMPLETE
    echo ======================================================================
    echo.
    echo Created APK Files:
    echo   1. %ROOT_APK_DEBUG%
    echo   2. %ROOT_APK_ALT%
    echo.
    echo You can now install app-debug.apk / apk-debug.apk on your Android device!
    echo ======================================================================
) else (
    echo [ERROR] Build completed but app-debug.apk was not found at expected path:
    echo %APK_SOURCE%
)

cd /d "%ROOT_DIR%"
echo.
pause
