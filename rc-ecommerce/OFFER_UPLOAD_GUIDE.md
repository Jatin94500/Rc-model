# How to Upload Offer Images

## Method 1: Admin Panel (Recommended) ✅

### Step 1: Access Admin Panel
1. Go to: `http://localhost:3000/admin`
2. Login with admin credentials
3. Click on **"Offers"** in the sidebar

### Step 2: Create New Offer
1. Click **"Add New Offer"** button
2. Fill in the form:
   - **Title**: Offer name (e.g., "Flat 20% OFF")
   - **Coupon Code**: Optional (e.g., "SAVE20")
   - **Position**: Select where to display
     - Cart Page (400x200px desktop, 350x175px mobile)
     - Checkout Page (350x175px desktop, 320x160px mobile)
     - Home Page (1200x400px desktop, 360x180px mobile)
   - **Priority**: Lower number = shows first (1, 2, 3...)
   - **Expiry Date**: Optional
   - **Offer Image**: Click "Choose File" and select your image
   - **Status**: Toggle Active/Inactive

3. Click **"Save Offer"**

### Step 3: Manage Offers
- **Edit**: Click pencil icon to modify
- **Delete**: Click trash icon to remove
- **View**: See all offers in the table

---

## Method 2: Firebase Console (Manual)

### Step 1: Upload Image to Firebase Storage
1. Go to: https://console.firebase.google.com
2. Select your project: **winghobbieslko**
3. Click **Storage** in left menu
4. Click **Upload file**
5. Upload your offer image
6. Click on uploaded image
7. Copy the **Download URL**

### Step 2: Add to Realtime Database
1. Click **Realtime Database** in left menu
2. Click on root `/`
3. Click **+** to add child
4. Name it: `offers`
5. Click **+** again to add child under offers
6. Add these fields:
```json
{
  "title": "Flat 20% OFF",
  "image": "https://firebasestorage.googleapis.com/...",
  "couponCode": "SAVE20",
  "position": "cart",
  "priority": 1,
  "active": true,
  "expiryDate": 1735689600000,
  "createdAt": 1234567890000
}
```

---

## Image Size Requirements

| Position | Desktop Size | Mobile Size | Aspect Ratio |
|----------|-------------|-------------|--------------|
| **Cart Page** | 400x200px | 350x175px | 2:1 (Landscape) |
| **Checkout Page** | 350x175px | 320x160px | 2:1 (Landscape) |
| **Home Page** | 1200x400px | 360x180px | 3:1 (Wide Landscape) |

---

## Tips for Best Results

1. **Image Format**: Use JPG or PNG
2. **File Size**: Keep under 500KB for fast loading
3. **Quality**: Use high-resolution images
4. **Text**: Ensure text is readable at small sizes
5. **Colors**: Use contrasting colors for visibility
6. **Mobile**: Test how it looks on mobile devices

---

## Example Offers

### Cart Page Offer
- Size: 400x200px (desktop), 350x175px (mobile)
- Content: "Get 20% OFF on orders above ₹999"
- Coupon: SAVE20
- Position: cart
- Priority: 1

### Checkout Page Offer
- Size: 350x175px (desktop), 320x160px (mobile)
- Content: "Flat ₹100 OFF"
- Coupon: FLAT100
- Position: checkout
- Priority: 1

### Home Page Banner
- Size: 1200x400px (desktop), 360x180px (mobile)
- Content: "Mega Sale - Up to 50% OFF"
- Coupon: MEGA50
- Position: home
- Priority: 1

---

## Troubleshooting

**Offer not showing?**
- Check if `active: true`
- Check if expiry date is in future
- Check if position is correct
- Clear browser cache

**Image not loading?**
- Verify image URL is accessible
- Check Firebase Storage rules
- Ensure image format is supported

**Coupon not applying?**
- Verify coupon code exists in `/coupons`
- Check coupon is active
- Verify minimum purchase requirement

---

## Need Help?

Contact: support@winghobbies.com
