# Wing Hobbies Mobile App Setup Guide

## Quick Setup (Run the batch file)

1. Double-click `setup-mobile-app.bat`
2. Wait for installation to complete
3. Follow the on-screen instructions

## Manual Setup Steps

### Step 1: Create App Folder
```bash
cd c:\Users\ACER\Rc-model
mkdir wing-hobbies-app
cd wing-hobbies-app
```

### Step 2: Copy React App
```bash
xcopy /E /I ..\rc-ecommerce\src src
xcopy /E /I ..\rc-ecommerce\public public
copy ..\rc-ecommerce\package.json package.json
copy ..\rc-ecommerce\.env .env
```

### Step 3: Install Dependencies
```bash
npm install
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
```

### Step 4: Initialize Capacitor
```bash
npx cap init "Wing Hobbies" "com.winghobbies.app" --web-dir=build
```

### Step 5: Add Platforms
```bash
npx cap add android
npx cap add ios
```

### Step 6: Build and Sync
```bash
npm run build
npx cap sync
```

### Step 7: Open in Native IDE
```bash
# For Android (opens Android Studio)
npx cap open android

# For iOS (opens Xcode - Mac only)
npx cap open ios
```

## Additional Configuration Files Needed

### capacitor.config.json
Create this file in wing-hobbies-app folder after setup:
```json
{
  "appId": "com.winghobbies.app",
  "appName": "Wing Hobbies",
  "webDir": "build",
  "bundledWebRuntime": false,
  "server": {
    "androidScheme": "https"
  },
  "plugins": {
    "SplashScreen": {
      "launchShowDuration": 2000,
      "backgroundColor": "#ffc107",
      "showSpinner": false
    }
  }
}
```

### Update package.json scripts
Add these scripts to package.json:
```json
"scripts": {
  "build": "react-scripts build",
  "cap:sync": "cap sync",
  "cap:android": "cap open android",
  "cap:ios": "cap open ios",
  "app:build": "npm run build && npm run cap:sync"
}
```

## Requirements

- Node.js installed
- Android Studio (for Android app)
- Xcode (for iOS app - Mac only)
- Java JDK 11+ (for Android)

## Publishing

### Android (Google Play Store)
1. Open Android Studio
2. Build > Generate Signed Bundle/APK
3. Upload to Google Play Console

### iOS (App Store)
1. Open Xcode
2. Product > Archive
3. Upload to App Store Connect

## Features Available in App

✅ All existing web features
✅ Offline support (add service worker)
✅ Push notifications (add plugin)
✅ Camera access (add plugin)
✅ Biometric authentication (add plugin)
✅ Native performance
✅ App store distribution

## Useful Commands

```bash
# Sync web code to native projects
npx cap sync

# Copy web assets only
npx cap copy

# Update Capacitor
npm install @capacitor/cli@latest @capacitor/core@latest

# Live reload during development
npx cap run android -l --external
npx cap run ios -l --external
```
