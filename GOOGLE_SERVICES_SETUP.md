# Google Services Setup Guide

## 1. Google Search Console

### Setup Steps:
1. Go to https://search.google.com/search-console
2. Click "Add Property" → Enter your domain
3. Choose "HTML tag" verification method
4. Copy the verification code
5. Replace `YOUR_VERIFICATION_CODE` in `public/index.html` with your code
6. Deploy and click "Verify"

### What You Get:
- Search performance data
- Index coverage reports
- Mobile usability insights
- Core Web Vitals
- Sitemap submission

---

## 2. Google Tag Manager (GTM)

### Setup Steps:
1. Go to https://tagmanager.google.com
2. Create account → Create container (Web)
3. Copy Container ID (GTM-XXXXXX)
4. Replace `GTM-XXXXXX` in `public/index.html` (2 places)
5. Publish container

### What You Get:
- Centralized tag management
- Easy tracking code updates
- No code deployment needed
- Version control for tags

### Recommended Tags to Add in GTM:
- Google Analytics 4
- Facebook Pixel
- Google Ads Conversion
- LinkedIn Insight Tag

---

## 3. Google reCAPTCHA v3

### Setup Steps:
1. Go to https://www.google.com/recaptcha/admin
2. Register new site
3. Choose reCAPTCHA v3
4. Add your domain
5. Copy Site Key
6. Add to `.env`:
   ```
   REACT_APP_RECAPTCHA_SITE_KEY=your_site_key_here
   ```

### What You Get:
- Bot protection
- Spam prevention
- No user interaction needed
- Score-based verification

### Already Protected:
- ✅ Contact form
- ✅ Login/Signup (add if needed)
- ✅ Checkout (add if needed)

---

## 4. Environment Variables

Add to `rc-ecommerce/.env`:

```env
# Google Analytics
REACT_APP_GA_MEASUREMENT_ID=G-XXXXXXXXXX

# Google reCAPTCHA
REACT_APP_RECAPTCHA_SITE_KEY=6LeXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

---

## 5. Verification Checklist

After setup, verify:
- [ ] Google Search Console shows verified property
- [ ] GTM container is published and firing
- [ ] GA4 receiving data in real-time view
- [ ] reCAPTCHA badge appears on forms
- [ ] No console errors

---

## Cost: $0 (All FREE)
- Google Search Console: FREE
- Google Tag Manager: FREE
- Google Analytics 4: FREE
- Google reCAPTCHA v3: FREE (1M assessments/month)

---

## Support
- Search Console: https://support.google.com/webmasters
- Tag Manager: https://support.google.com/tagmanager
- reCAPTCHA: https://developers.google.com/recaptcha
