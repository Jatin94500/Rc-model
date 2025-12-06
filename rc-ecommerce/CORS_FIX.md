# CORS Error Fix

## Problem
CORS policy blocking requests from https://winghobbies.com to Cloud Functions.

## Solution Applied

### 1. Updated CORS Configuration in `functions/index.js`
- Added explicit origin whitelist: winghobbies.com, www.winghobbies.com, localhost:3000
- Added CORS headers middleware
- Added OPTIONS preflight handler
- Added CORS config to onRequest options

### 2. Deploy the Fix
```bash
firebase deploy --only functions
```

### 3. Verify Fix
After deployment, test in browser console:
```javascript
fetch('https://us-central1-winghobbieslko.cloudfunctions.net/winghobbiesapi/health')
  .then(r => r.json())
  .then(console.log)
```

## If Still Having Issues

### Option 1: Check Firebase Hosting Rewrites
Make sure `firebase.json` has proper rewrites for API calls.

### Option 2: Use Firebase Hosting Proxy
Instead of calling Cloud Functions directly, proxy through Firebase Hosting:

In `firebase.json`:
```json
{
  "hosting": {
    "rewrites": [
      {
        "source": "/api/**",
        "function": "winghobbiesapi"
      }
    ]
  }
}
```

Then update API base URL to use relative path:
```javascript
// In src/utils/api.js
const API_BASE_URL = '/api';
```

### Option 3: Temporary Fix - Allow All Origins
If you need immediate fix (NOT RECOMMENDED for production):

```javascript
app.use(cors({ origin: true }));
```

## Current Configuration
- ✅ Explicit CORS headers
- ✅ Preflight OPTIONS handling
- ✅ Credentials support
- ✅ Multiple origin whitelist
- ✅ Extended timeout (300s)
- ✅ Increased memory (512MB)

## Deploy Command
```bash
firebase deploy --only functions
```

Wait 2-3 minutes after deployment for changes to propagate globally.
