# EMERGENCY FIX - Function Not Responding

## Problem
Cloud Function is not responding at all. CORS errors mean the function endpoint doesn't exist or failed to deploy.

## Quick Check
Run this command to see if function exists:
```bash
firebase functions:list
```

If `winghobbiesapi` is NOT listed or shows error, the deployment failed.

## Solution 1: Check Deployment Status
```bash
# Check logs
firebase functions:log --only winghobbiesapi

# Check if function exists
curl -I https://us-central1-winghobbieslko.cloudfunctions.net/winghobbiesapi/health
```

## Solution 2: Force Redeploy
```bash
# Delete old function
firebase functions:delete winghobbiesapi --force

# Wait 30 seconds

# Deploy fresh
firebase deploy --only functions
```

## Solution 3: Use Local Development
If deployment keeps failing, run locally:
```bash
cd functions
npm run serve
```

Then update `src/utils/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:5001/winghobbieslko/us-central1/winghobbiesapi';
```

## Solution 4: Temporary - Disable API Calls
Comment out failing API calls temporarily in:
- `src/user/context/CartContext.js` - Lines 29, 46
- `src/user/context/RealtimeContext.js` - Line 34

## Root Cause
Firebase Functions v2 deployment is timing out or failing. The function code is correct but not reaching the server.

## Next Steps
1. Check Firebase Console > Functions tab
2. Look for deployment errors
3. Check billing - Functions v2 requires Blaze plan
4. Try deploying from different network
5. Contact Firebase Support if issue persists

## Alternative: Use Firebase Hosting Rewrites
Add to `firebase.json`:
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

Then change API URL to `/api` (relative path).
