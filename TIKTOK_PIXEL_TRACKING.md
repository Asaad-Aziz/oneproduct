# TikTok Pixel Tracking Documentation

## Pixel ID: D3MBJ6JC77UELR3MURPG

This document explains the TikTok Pixel implementation for tracking TikTok campaign performance.

---

## 📊 Events Being Tracked

### 1. **Browse** (Automatic)
- **When:** Every time a page loads
- **Where:** All pages (tracked automatically by base pixel code via `ttq.page()`)
- **Purpose:** Track overall site traffic from TikTok campaigns

### 2. **ViewContent**
- **When:** User selects/views a product
- **Where:** Main page (`app/page.tsx`)
- **Trigger:** When `selectedProduct` or `selectedCountry` changes
- **Data Tracked:**
  - `value`: Product price in selected currency
  - `currency`: Selected currency (SAR, KWD, AED, QAR)
  - `content_id`: Product ID (e.g., "weight-loss-gym")
  - `content_name`: Product name in Arabic
  - `content_type`: "product"

**Example:**
```javascript
ttq.track('ViewContent', {
  value: 188,
  currency: 'SAR',
  content_id: 'weight-loss-gym',
  content_name: 'بكج خسارة الوزن وشد الجسم المتكامل للنادي',
  content_type: 'product'
});
```

---

### 3. **InitiateCheckout**
- **When:** User clicks any payment button (MyFatoorah, Tabby, or Tamara)
- **Where:** Main page (`app/page.tsx`)
- **Trigger:** Inside `handlePayment` function after form validation
- **Data Tracked:**
  - `value`: Product price
  - `currency`: Currency code
  - `content_id`: Product ID
  - `content_name`: Product name
  - `content_type`: "product"

**Example:**
```javascript
ttq.track('InitiateCheckout', {
  value: 188,
  currency: 'SAR',
  content_id: 'bulking-gym',
  content_name: 'بكج التضخيم ورسم الجسم المتكامل للنادي',
  content_type: 'product'
});
```

---

### 4. **CompletePayment** ✅ (Most Important)
- **When:** User successfully completes payment and reaches success page
- **Where:** Success page (`app/success/page.tsx`)
- **Trigger:** Automatically when success page loads (no error)
- **Data Tracked:**
  - `value`: Order amount (from localStorage)
  - `currency`: Order currency
  - `content_id`: Product ID
  - `content_name`: Product name
  - `content_type`: "product"

**Example:**
```javascript
ttq.track('CompletePayment', {
  value: 188,
  currency: 'SAR',
  content_id: 'weight-loss-gym',
  content_name: 'بكج خسارة الوزن وشد الجسم المتكامل للنادي',
  content_type: 'product'
});
```

---

## 🔧 Implementation Details

### Base Pixel Code Location
- **File:** `app/layout.tsx`
- **Method:** Next.js `Script` component with `strategy="afterInteractive"`
- **Purpose:** Loads TikTok Pixel library and tracks Browse (PageView)

### Event Tracking Locations

| Event | File | Function/Hook |
|-------|------|---------------|
| Browse (PageView) | `app/layout.tsx` | Base pixel code (`ttq.page()`) |
| ViewContent | `app/page.tsx` | `useEffect` (line ~235) |
| InitiateCheckout | `app/page.tsx` | `handlePayment` (line ~291) |
| CompletePayment | `app/success/page.tsx` | `trackPurchase` (line ~104) |

---

## 🎯 Campaign Optimization

### What You Can Do with This Data:

1. **Create Custom Audiences**
   - People who viewed content (ViewContent)
   - People who initiated checkout but didn't purchase
   - People who completed payment (CompletePayment)

2. **Optimize for Conversions**
   - Set your campaign optimization goal to "Complete Payment"
   - TikTok will show ads to people more likely to buy

3. **Track ROAS (Return on Ad Spend)**
   - CompletePayment events include the exact order value
   - See real revenue generated from each TikTok campaign

4. **Retargeting**
   - Retarget people who initiated checkout but didn't complete
   - Show different products to people who already purchased

5. **Lookalike Audiences**
   - Create audiences similar to your buyers
   - Scale your campaigns with high-intent audiences

---

## 🧪 Testing the Pixel

### Method 1: Browser Console
1. Open Chrome DevTools (F12)
2. Go to Console tab
3. Look for these logs:
   - `[TikTok Pixel] ViewContent tracked for: [product name]`
   - `[TikTok Pixel] InitiateCheckout tracked`
   - `[TikTok Pixel] CompletePayment event tracked successfully`

### Method 2: TikTok Pixel Helper (Recommended)
1. Install [TikTok Pixel Helper Chrome Extension](https://chrome.google.com/webstore/detail/tiktok-pixel-helper/aelgobmabdmlfmiblddjfnjodalhidnn)
2. Visit your website
3. Click the extension icon
4. You should see:
   - ✅ Browse event (page load)
   - ✅ ViewContent event (when selecting products)
   - ✅ InitiateCheckout event (when clicking payment)
   - ✅ CompletePayment event (on success page)

### Method 3: TikTok Events Manager
1. Go to [TikTok Ads Manager](https://ads.tiktok.com/)
2. Click on "Assets" → "Events"
3. Select your Pixel (D3MBJ6JC77UELR3MURPG)
4. Go to "Test Events" tab
5. Enter your website URL and perform actions
6. See events in real-time

---

## 📈 Viewing Data in TikTok

### Where to Check:
1. **Events Manager:** [ads.tiktok.com → Assets → Events](https://ads.tiktok.com/i18n/events)
   - Real-time event tracking
   - Event debugging
   - Conversion tracking

2. **Ads Manager:** [ads.tiktok.com](https://ads.tiktok.com/)
   - Campaign performance
   - ROAS metrics
   - Conversion tracking

### Key Metrics to Monitor:
- **CompletePayment Events:** Total completed orders
- **Complete Payment Value:** Total revenue
- **Cost per Complete Payment:** Ad spend ÷ purchases
- **ROAS:** Revenue ÷ ad spend
- **Checkout Initiation Rate:** InitiateCheckout ÷ ViewContent
- **Conversion Rate:** CompletePayment ÷ InitiateCheckout

---

## 🎨 TikTok Campaign Setup

### Recommended Campaign Structure:

#### **Campaign 1: Prospecting (Cold Audience)**
- **Objective:** Web Conversions
- **Optimization Event:** CompletePayment
- **Audience:** Broad targeting (18-45, Saudi Arabia, Kuwait, UAE, Qatar)
- **Budget:** 100-200 SAR/day

#### **Campaign 2: Retargeting (Warm Audience)**
- **Objective:** Web Conversions
- **Optimization Event:** CompletePayment
- **Audience:** 
  - Engaged with your TikTok account
  - Viewed website (Browse/ViewContent)
  - Initiated checkout but didn't complete
- **Budget:** 50-100 SAR/day

#### **Campaign 3: Lookalike (Scaling)**
- **Objective:** Web Conversions
- **Optimization Event:** CompletePayment
- **Audience:** 1% Lookalike of CompletePayment (buyers)
- **Budget:** 150-300 SAR/day

---

## 🔐 Privacy & Compliance

### Current Implementation:
- ✅ No personally identifiable information (PII) sent in events
- ✅ Customer data (email, phone) NOT included in pixel events
- ✅ Only product IDs, names, and values are tracked

### Recommended Additions:
1. **Add Privacy Policy** mentioning TikTok Pixel usage
2. **Cookie Consent Banner** (if required in your region)
3. **User consent tracking** before loading pixel (GDPR/data protection compliance)

---

## 🐛 Troubleshooting

### Events Not Showing?

1. **Check if pixel is loaded:**
   ```javascript
   // In browser console
   typeof ttq !== 'undefined'
   // Should return: true
   ```

2. **Check console for errors:**
   - Look for `[TikTok Pixel]` logs
   - Check for JavaScript errors

3. **Verify Pixel ID:**
   - Confirm ID `D3MBJ6JC77UELR3MURPG` is correct in `app/layout.tsx`

4. **Ad Blockers:**
   - Disable ad blockers when testing
   - TikTok Pixel may be blocked by privacy extensions

### CompletePayment Events Not Firing?

1. **Check localStorage:**
   ```javascript
   // In browser console on success page
   localStorage.getItem('productId')
   localStorage.getItem('amount')
   localStorage.getItem('currency')
   // Should return: values, not null
   ```

2. **Check success page console:**
   - Look for: `[TikTok Pixel] CompletePayment event tracked successfully`

3. **Verify success page URL:**
   - Events only fire on success page without `?error=1` parameter

---

## 📊 Comparison: TikTok vs Meta Events

| TikTok Event | Meta (Facebook) Event | Purpose |
|--------------|----------------------|---------|
| Browse | PageView | Page visit |
| ViewContent | ViewContent | Product view |
| InitiateCheckout | InitiateCheckout | Start checkout |
| CompletePayment | Purchase | Complete order |

Both pixels track the same user journey with slightly different naming conventions.

---

## 💡 Pro Tips for TikTok Ads

1. **Let the Algorithm Learn**
   - Need 50 CompletePayment events per week for optimization
   - Don't change campaigns too frequently (wait 7 days)

2. **Creative is King on TikTok**
   - Use native-looking UGC (User Generated Content) style videos
   - Hook viewers in first 3 seconds
   - Add captions (many watch without sound)

3. **Test Multiple Creatives**
   - Run 3-5 different video ads per ad group
   - Let TikTok auto-optimize for best performers

4. **Optimize for Mobile**
   - 97% of your visitors are mobile (you mentioned this!)
   - All videos should be vertical (9:16)

5. **Use Spark Ads**
   - Boost organic TikTok posts that perform well
   - Higher engagement than regular ads

---

## 📞 Support

If you need help with TikTok Pixel:
- [TikTok Business Help Center](https://ads.tiktok.com/help/)
- [TikTok Pixel Setup Guide](https://ads.tiktok.com/help/article?aid=10000357)
- [TikTok Events Manager Guide](https://ads.tiktok.com/help/article?aid=10000652)

---

## 🎉 Summary

✅ **TikTok Pixel installed and tracking:**
- Browse (all pages)
- ViewContent (product selection)
- InitiateCheckout (payment button clicks)
- CompletePayment (completed orders with revenue)

✅ **All events include:**
- Product IDs
- Product names
- Order values
- Currency codes

✅ **Ready for:**
- Campaign optimization
- Custom audiences
- Conversion tracking
- ROAS measurement
- Lookalike audiences

✅ **Works alongside Meta Pixel:**
- Both pixels fire simultaneously
- Track performance across platforms
- Compare TikTok vs Facebook/Instagram ROAS

Your TikTok Pixel is fully configured and ready to scale your campaigns! 🚀📱

