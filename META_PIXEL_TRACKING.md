# Meta Pixel Tracking Documentation

## Pixel ID: 635050815675719

This document explains the Meta Pixel (Facebook Pixel) implementation for tracking campaign performance.

---

## 📊 Events Being Tracked

### 1. **PageView** (Automatic)
- **When:** Every time a page loads
- **Where:** All pages (tracked automatically by base pixel code)
- **Purpose:** Track overall site traffic

### 2. **ViewContent**
- **When:** User selects/views a product
- **Where:** Main page (`app/page.tsx`)
- **Trigger:** When `selectedProduct` or `selectedCountry` changes
- **Data Tracked:**
  - `value`: Product price in selected currency
  - `currency`: Selected currency (SAR, KWD, AED, QAR)
  - `content_ids`: Product ID (e.g., "weight-loss-gym")
  - `content_name`: Product name in Arabic
  - `content_type`: "product"

**Example:**
```javascript
fbq('track', 'ViewContent', {
  value: 188,
  currency: 'SAR',
  content_ids: ['weight-loss-gym'],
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
  - `content_ids`: Product ID
  - `content_name`: Product name
  - `content_type`: "product"

**Example:**
```javascript
fbq('track', 'InitiateCheckout', {
  value: 188,
  currency: 'SAR',
  content_ids: ['bulking-gym'],
  content_name: 'بكج التضخيم ورسم الجسم المتكامل للنادي',
  content_type: 'product'
});
```

---

### 4. **Purchase** ✅ (Most Important)
- **When:** User successfully completes payment and reaches success page
- **Where:** Success page (`app/success/page.tsx`)
- **Trigger:** Automatically when success page loads (no error)
- **Data Tracked:**
  - `value`: Order amount (from localStorage)
  - `currency`: Order currency
  - `content_ids`: Product ID
  - `content_name`: Product name
  - `content_type`: "product"

**Example:**
```javascript
fbq('track', 'Purchase', {
  value: 188,
  currency: 'SAR',
  content_ids: ['weight-loss-gym'],
  content_name: 'بكج خسارة الوزن وشد الجسم المتكامل للنادي',
  content_type: 'product'
});
```

---

## 🔧 Implementation Details

### Base Pixel Code Location
- **File:** `app/layout.tsx`
- **Method:** Next.js `Script` component with `strategy="afterInteractive"`
- **Purpose:** Loads Meta Pixel library and tracks PageView

### Event Tracking Locations

| Event | File | Function/Hook |
|-------|------|---------------|
| PageView | `app/layout.tsx` | Base pixel code |
| ViewContent | `app/page.tsx` | `useEffect` (line ~235) |
| InitiateCheckout | `app/page.tsx` | `handlePayment` (line ~257) |
| Purchase | `app/success/page.tsx` | `trackPurchase` (line ~104) |

---

## 🎯 Campaign Optimization

### What You Can Do with This Data:

1. **Create Custom Audiences**
   - People who viewed content (ViewContent)
   - People who initiated checkout but didn't purchase
   - People who purchased (Purchase event)

2. **Optimize for Conversions**
   - Set your campaign optimization goal to "Purchase"
   - Meta will show ads to people more likely to buy

3. **Track ROAS (Return on Ad Spend)**
   - Purchase events include the exact order value
   - See real revenue generated from each campaign

4. **Retargeting**
   - Retarget people who initiated checkout but didn't complete
   - Show different products to people who already purchased

---

## 🧪 Testing the Pixel

### Method 1: Browser Console
1. Open Chrome DevTools (F12)
2. Go to Console tab
3. Look for these logs:
   - `[Meta Pixel] ViewContent tracked for: [product name]`
   - `[Meta Pixel] InitiateCheckout tracked`
   - `[Meta Pixel] Purchase event tracked successfully`

### Method 2: Meta Pixel Helper (Recommended)
1. Install [Meta Pixel Helper Chrome Extension](https://chrome.google.com/webstore/detail/meta-pixel-helper/fdgfkebogiimcoedlicjlajpkdmockpc)
2. Visit your website
3. Click the extension icon
4. You should see:
   - ✅ PageView event
   - ✅ ViewContent event (when selecting products)
   - ✅ InitiateCheckout event (when clicking payment)
   - ✅ Purchase event (on success page)

### Method 3: Meta Events Manager
1. Go to [Meta Events Manager](https://business.facebook.com/events_manager2)
2. Select your Pixel (635050815675719)
3. Go to "Test Events" tab
4. Enter your website URL
5. Perform actions and see events in real-time

---

## 📈 Viewing Data in Meta

### Where to Check:
1. **Events Manager:** [business.facebook.com/events_manager2](https://business.facebook.com/events_manager2)
   - Real-time event tracking
   - Event debugging
   - Conversion API setup

2. **Ads Manager:** [business.facebook.com/adsmanager](https://business.facebook.com/adsmanager)
   - Campaign performance
   - ROAS metrics
   - Conversion tracking

### Key Metrics to Monitor:
- **Purchase Events:** Total completed orders
- **Purchase Conversion Value:** Total revenue
- **Cost per Purchase:** Ad spend ÷ purchases
- **ROAS:** Revenue ÷ ad spend
- **Checkout Initiation Rate:** InitiateCheckout ÷ ViewContent

---

## 🔐 Privacy & Compliance

### Current Implementation:
- ✅ No personally identifiable information (PII) sent in events
- ✅ Customer data (email, phone) NOT included in pixel events
- ✅ Only product IDs, names, and values are tracked

### Recommended Additions:
1. **Add Privacy Policy** mentioning Meta Pixel usage
2. **Cookie Consent Banner** (if required in your region)
3. **User consent tracking** before loading pixel (GDPR compliance)

---

## 🐛 Troubleshooting

### Events Not Showing?

1. **Check if pixel is loaded:**
   ```javascript
   // In browser console
   typeof fbq !== 'undefined'
   // Should return: true
   ```

2. **Check console for errors:**
   - Look for `[Meta Pixel]` logs
   - Check for JavaScript errors

3. **Verify Pixel ID:**
   - Confirm ID `635050815675719` is correct in `app/layout.tsx`

4. **Ad Blockers:**
   - Disable ad blockers when testing
   - Meta Pixel may be blocked by privacy extensions

### Purchase Events Not Firing?

1. **Check localStorage:**
   ```javascript
   // In browser console on success page
   localStorage.getItem('productId')
   localStorage.getItem('amount')
   localStorage.getItem('currency')
   // Should return: values, not null
   ```

2. **Check success page console:**
   - Look for: `[Meta Pixel] Purchase event tracked successfully`

3. **Verify success page URL:**
   - Events only fire on success page without `?error=1` parameter

---

## 📞 Support

If you need help with Meta Pixel:
- [Meta Business Help Center](https://www.facebook.com/business/help)
- [Pixel Setup Guide](https://www.facebook.com/business/help/952192354843755)
- [Pixel Troubleshooting](https://www.facebook.com/business/help/1680370045582354)

---

## 🎉 Summary

✅ **Meta Pixel installed and tracking:**
- PageView (all pages)
- ViewContent (product selection)
- InitiateCheckout (payment button clicks)
- Purchase (completed orders with revenue)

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

Your Meta Pixel is fully configured and ready to track your campaign performance! 🚀

