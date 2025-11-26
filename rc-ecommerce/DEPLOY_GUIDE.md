# Deployment Guide

## Quick Deploy

```bash
npm run build
firebase deploy
```

## Step-by-Step Deployment

### 1. Build the React App
```bash
npm run build
```

### 2. Deploy Everything
```bash
firebase deploy
```

### 3. Deploy Only Functions
```bash
firebase deploy --only functions
```

### 4. Deploy Only Hosting
```bash
firebase deploy --only hosting
```

### 5. Deploy Specific Function
```bash
firebase deploy --only functions:winghobbiesapi
```

## After Deployment

Your app will be live at:
- **Hosting**: https://winghobbieslko.web.app
- **Functions**: https://us-central1-winghobbieslko.cloudfunctions.net/winghobbiesapi

## Update Frontend API URL

After deployment, update your frontend to use the deployed function URL instead of localhost.
