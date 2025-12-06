@echo off
echo ========================================
echo WING HOBBIES - Mobile App Setup
echo ========================================
echo.

REM Create app directory
echo [1/8] Creating wing-hobbies-app directory...
if not exist wing-hobbies-app mkdir wing-hobbies-app
cd wing-hobbies-app

REM Copy existing React app
echo [2/8] Copying React app files...
if not exist src xcopy /E /I /Y ..\rc-ecommerce\src src
if not exist public xcopy /E /I /Y ..\rc-ecommerce\public public
copy ..\rc-ecommerce\package.json package.json 2>nul
copy ..\rc-ecommerce\.env .env 2>nul

REM Install dependencies
echo [3/8] Installing dependencies (this may take a few minutes)...
call npm install

REM Install Capacitor
echo [4/8] Installing Capacitor...
call npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios

REM Initialize Capacitor
echo [5/8] Initializing Capacitor...
call npx cap init "Wing Hobbies" "com.winghobbies.app" --web-dir=build

REM Add platforms
echo [6/8] Adding Android platform...
call npx cap add android

echo [7/8] Adding iOS platform...
call npx cap add ios

REM Build the app
echo [8/8] Building React app...
call npm run build

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Your mobile app is ready in: wing-hobbies-app folder
echo.
echo Next steps:
echo 1. npx cap sync
echo 2. npx cap open android (opens Android Studio)
echo 3. npx cap open ios (opens Xcode - Mac only)
echo.
echo See app-setup-guide.md for detailed instructions
echo.
pause
