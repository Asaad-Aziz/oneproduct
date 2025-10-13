# Snapchat Pixel Tracking Documentation

## Pixel ID: 6c7596d0-489e-4b6e-80c1-f73b9dbbc9d7

This document explains the Snapchat Pixel implementation for tracking Snapchat campaign performance.

---

## 📊 Events Being Tracked

### 1. **PAGE_VIEW** (Automatic)
- **When:** Every time a page loads
- **Where:** All pages (tracked automatically by base pixel code)
- **Purpose:** Track overall site traffic from Snapchat campaigns

### 2. **VIEW_CONTENT**
- **When:** User selects/views a product
- **Where:** Main page (`app/page.tsx`)
- **Trigger:** When `selectedProduct` or `selectedCountry` changes
- **Data Tracked:**
  - `item_ids`: Array with product ID
  - `item_category`: Product type (gym/home)
  - `price`: Product price in selected currency
  - `currency`: Selected currency (SAR, KWD, AED, QAR)

**Example:**
```javascript
snaptr('track', 'VIEW_CONTENT', {
  item_ids: ['weight-loss-gym'],
  item_category: 'gym',
  price: '188',
  currency: 'SAR'
});
```

---

### 3. **START_CHECKOUT**
- **When:** User clicks any payment button (MyFatoorah, Tabby, or Tamara)
- **Where:** Main page (`app/page.tsx`)
- **Trigger:** Inside `handlePayment` function after form validation
- **Data Tracked:**
  - `item_ids`: Array with product ID
  - `item_category`: Product type
  - `price`: Product price
  - `currency`: Currency code
  - `number_items`: Number of items (always "1")

**Example:**
```javascript
snaptr('track', 'START_CHECKOUT', {
  item_ids: ['bulking-gym'],
  item_category: 'gym',
  price: '188',
  currency: 'SAR',
  number_items: '1'
});
```

---

### 4. **PURCHASE** ✅ (Most Important)
- **When:** User successfully completes payment and reaches success page
- **Where:** Success page (`app/success/page.tsx`)
- **Trigger:** Automatically when success page loads (no error)
- **Data Tracked:**
  - `item_ids`: Array with product ID
  - `price`: Order amount (from localStorage)
  - `currency`: Order currency
  - `number_items`: Number of items
  - `transaction_id`: Unique order ID
  - `user_email`: Customer email (hashed automatically by Snapchat)

**Example:**
```javascript
snaptr('track', 'PURCHASE', {
  item_ids: ['weight-loss-gym'],
  price: '188',
  currency: 'SAR',
  number_items: '1',
  transaction_id: 'ORDER-1234567',
  user_email: 'customer@example.com' // Hashed automatically
});
```

---

## 🔧 Implementation Details

### Base Pixel Code Location
- **File:** `app/layout.tsx`
- **Method:** Next.js `Script` component with `strategy="afterInteractive"`
- **Purpose:** Loads Snapchat Pixel library and tracks PAGE_VIEW

### Event Tracking Locations

| Event | File | Function/Hook |
|-------|------|---------------|
| PAGE_VIEW | `app/layout.tsx` | Base pixel code |
| VIEW_CONTENT | `app/page.tsx` | `useEffect` (line ~235) |
| START_CHECKOUT | `app/page.tsx` | `handlePayment` (line ~302) |
| PURCHASE | `app/success/page.tsx` | `trackPurchase` (line ~104) |

---

## 🎯 Campaign Optimization

### What You Can Do with This Data:

1. **Create Custom Audiences**
   - People who viewed content (VIEW_CONTENT)
   - People who started checkout but didn't purchase
   - People who completed purchase (PURCHASE)

2. **Optimize for Conversions**
   - Set your campaign optimization goal to "Purchase"
   - Snapchat will show ads to people more likely to buy

3. **Track ROAS (Return on Ad Spend)**
   - PURCHASE events include the exact order value
   - See real revenue generated from each Snapchat campaign

4. **Retargeting**
   - Retarget people who started checkout but didn't complete
   - Show different products to people who already purchased
   - Exclude recent buyers from acquisition campaigns

5. **Lookalike Audiences**
   - Create audiences similar to your purchasers
   - Scale your campaigns with high-intent audiences

---

## 🧪 Testing the Pixel

### Method 1: Browser Console
1. Open Chrome DevTools (F12)
2. Go to Console tab
3. Look for these logs:
   - `[Snapchat Pixel] VIEW_CONTENT tracked for: [product name]`
   - `[Snapchat Pixel] START_CHECKOUT tracked`
   - `[Snapchat Pixel] PURCHASE event tracked successfully`

### Method 2: Check Pixel Object
1. Open Console (F12)
2. Type: `snaptr`
3. Should return: `function` (not undefined)

### Method 3: Snapchat Events Manager
1. Go to [Snapchat Ads Manager](https://ads.snapchat.com/)
2. Click on "Assets" → "Snap Pixel"
3. Select your Pixel (6c7596d0-489e-4b6e-80c1-f73b9dbbc9d7)
4. Go to "Test Events"
5. Enter your website URL and perform actions
6. See events in real-time

---

## 📈 Viewing Data in Snapchat

### Where to Check:
1. **Events Manager:** [ads.snapchat.com → Assets → Snap Pixel](https://ads.snapchat.com/manage/pixel)
   - Real-time event tracking
   - Event debugging
   - Conversion tracking
   - Match rate quality

2. **Ads Manager:** [ads.snapchat.com](https://ads.snapchat.com/)
   - Campaign performance
   - ROAS metrics
   - Conversion tracking
   - Pixel performance

### Key Metrics to Monitor:
- **Purchase Events:** Total completed orders
- **Purchase Value:** Total revenue
- **Cost per Purchase:** Ad spend ÷ purchases
- **ROAS:** Revenue ÷ ad spend
- **Conversion Rate:** Purchase ÷ START_CHECKOUT
- **Funnel Drop-off:** START_CHECKOUT without PURCHASE

---

## 🎨 Snapchat Campaign Setup

### Recommended Campaign Structure:

#### **Campaign 1: Prospecting (Cold Audience)**
- **Objective:** Website Conversions
- **Optimization Goal:** Purchase
- **Audience:** 
  - Age: 18-35 (Snapchat's sweet spot)
  - Location: Saudi Arabia, Kuwait, UAE, Qatar
  - Interests: Fitness, Health, Bodybuilding
- **Budget:** 100-200 SAR/day

#### **Campaign 2: Retargeting (Warm Audience)**
- **Objective:** Website Conversions
- **Optimization Goal:** Purchase
- **Audience:** 
  - Engaged with your Snapchat account
  - Viewed website (PAGE_VIEW/VIEW_CONTENT in last 30 days)
  - Started checkout but didn't complete (last 7 days)
- **Budget:** 50-100 SAR/day

#### **Campaign 3: Lookalike (Scaling)**
- **Objective:** Website Conversions
- **Optimization Goal:** Purchase
- **Audience:** 
  - 1% Lookalike of PURCHASE (buyers)
  - In same countries
- **Budget:** 150-300 SAR/day

---

## 📱 Snapchat Creative Best Practices

### 1. **Vertical Video is KING**
- Use 9:16 aspect ratio (vertical full-screen)
- Hook viewers in first 2-3 seconds
- Keep videos under 10 seconds for best performance

### 2. **Sound-On Experience**
- 60% of Snapchat users watch with sound on
- Use energetic music or voice-overs
- But still include captions for the 40% without sound

### 3. **Authentic Content**
- User-generated content (UGC) performs best
- Show real transformation results
- Before/after comparisons work great for fitness

### 4. **Clear Call-to-Action**
- "Swipe Up to Get Your Program"
- "Limited Time - Pink October Sale"
- Use urgency and FOMO

### 5. **Test Multiple Creatives**
- Run 3-5 different video ads per ad set
- Test different hooks, angles, and CTAs
- Let Snapchat auto-optimize for best performers

---

## 🔐 Privacy & Compliance

### Current Implementation:
- ✅ Customer email is hashed automatically by Snapchat
- ✅ No sensitive PII sent in plain text
- ✅ Only product IDs, names, and values are tracked
- ✅ Email only sent on PURCHASE event (when customer provided it)

### Email Hashing:
Snapchat automatically hashes the `user_email` parameter using SHA-256 before sending to their servers, ensuring privacy compliance.

### Recommended Additions:
1. **Privacy Policy** mentioning Snapchat Pixel usage
2. **Cookie Consent Banner** (if required in your region)
3. **User consent tracking** before loading pixel (GDPR compliance)

---

## 🐛 Troubleshooting

### Events Not Showing?

1. **Check if pixel is loaded:**
   ```javascript
   // In browser console
   typeof snaptr !== 'undefined'
   // Should return: true
   ```

2. **Check console for errors:**
   - Look for `[Snapchat Pixel]` logs
   - Check for JavaScript errors

3. **Verify Pixel ID:**
   - Confirm ID `6c7596d0-489e-4b6e-80c1-f73b9dbbc9d7` is correct

4. **Ad Blockers:**
   - Disable ad blockers when testing
   - Snapchat Pixel may be blocked by privacy extensions

### PURCHASE Events Not Firing?

1. **Check localStorage:**
   ```javascript
   // In browser console on success page
   localStorage.getItem('productId')
   localStorage.getItem('amount')
   localStorage.getItem('currency')
   localStorage.getItem('customerEmail')
   // All should return values, not null
   ```

2. **Check success page console:**
   - Look for: `[Snapchat Pixel] PURCHASE event tracked successfully`

3. **Verify success page URL:**
   - Events only fire on success page without `?error=1` parameter

### Low Match Rates?

If you see low match rates in Snapchat Events Manager:
- This is normal for new pixels
- Match rates improve as you collect more data
- The `user_email` parameter helps improve matching
- Encourage app installs (Snapchat Pixel SDK for mobile)

---

## 📊 Comparison: All 3 Pixels

| Snapchat Event | TikTok Event | Meta Event | Purpose |
|----------------|--------------|------------|---------|
| PAGE_VIEW | Browse | PageView | Page visit |
| VIEW_CONTENT | ViewContent | ViewContent | Product view |
| START_CHECKOUT | InitiateCheckout | InitiateCheckout | Start checkout |
| PURCHASE | CompletePayment | Purchase | Complete order |

All three pixels track the same user journey!

---

## 💡 Pro Tips for Snapchat Ads

### 1. **Snapchat's Unique Audience**
- Younger demographic (18-25 is strongest)
- High engagement rates
- Strong in Middle East markets (your target!)

### 2. **Optimization Timeline**
- Need ~50 purchases in 7 days for full optimization
- First 3-4 days is "learning phase"
- Don't change campaigns too frequently

### 3. **Budget Recommendations**
- Start with at least 100 SAR/day
- Snapchat needs volume to optimize
- Scale by 20-30% every few days (not overnight)

### 4. **Creative Testing**
- Test at least 3-5 different creatives
- Refresh creatives every 2-3 weeks
- Snapchatters love variety

### 5. **Advanced Features**
- Use "Dynamic Ads" to show different products
- Implement "Story Ads" for longer content
- Try "Collection Ads" for multiple products

---

## 🎬 Snapchat-Specific Features

### 1. **Snap Ads**
- Full-screen vertical video ads
- Best for driving conversions
- Can include attachments (website, app, AR lens)

### 2. **Story Ads**
- Series of 3-20 Snaps
- Great for telling a brand story
- Perfect for before/after transformations

### 3. **Collection Ads**
- Showcase multiple products
- Users can browse without leaving Snapchat
- Great for your 4 different programs

### 4. **AR Lenses**
- Interactive augmented reality
- High engagement rates
- Could create fitness/workout-themed lens

---

## 📞 Support

If you need help with Snapchat Pixel:
- [Snapchat Business Help Center](https://businesshelp.snapchat.com/)
- [Snap Pixel Setup Guide](https://businesshelp.snapchat.com/s/article/snap-pixel-about)
- [Snap Pixel Events Reference](https://businesshelp.snapchat.com/s/article/pixel-website-install)

---

## 🎉 Summary

✅ **Snapchat Pixel installed and tracking:**
- PAGE_VIEW (all pages)
- VIEW_CONTENT (product selection)
- START_CHECKOUT (payment button clicks)
- PURCHASE (completed orders with revenue + email)

✅ **All events include:**
- Product IDs
- Product categories
- Order values
- Currency codes
- Customer email (on purchase, hashed)

✅ **Ready for:**
- Campaign optimization
- Custom audiences
- Conversion tracking
- ROAS measurement
- Lookalike audiences
- Retargeting campaigns

✅ **Works alongside Meta & TikTok Pixels:**
- All three pixels fire simultaneously
- Track performance across all platforms
- Compare Snapchat vs TikTok vs Facebook/Instagram ROAS
- Make data-driven budget allocation decisions

---

## 🚀 Complete Multi-Platform Tracking

You now have **TRIPLE pixel coverage**:
1. ✅ **Meta (Facebook/Instagram)** - Pixel ID: 635050815675719
2. ✅ **TikTok** - Pixel ID: D3MBJ6JC77UELR3MURPG
3. ✅ **Snapchat** - Pixel ID: 6c7596d0-489e-4b6e-80c1-f73b9dbbc9d7

Every customer action is tracked across all three platforms, giving you complete visibility into your campaign performance! 🎯📱💰

