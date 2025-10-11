# Vega Power — Single Program Checkout (Multi-Gateway Payment + WhatsApp button)

## What this does
- One-page product with **multiple payment options**: MyFatoorah, Tamara, and Tabby.
- **MyFatoorah**: Direct card payments (Visa, Mastercard, Mada, Apple Pay, STC Pay, etc.)
- **Tamara**: Buy now, pay later with installments (requires 100 SAR minimum)
- **Tabby**: Split payment into 4 equal installments (no minimum)
- On success, shows a **WhatsApp button** that opens a chat with prefilled "ارسل_لي_البرنامج رقم الطلب: ...".
- Includes **webhook handlers** for all payment gateways for payment status verification and order fulfillment.

## Env Vars (set locally and in Netlify)

### MyFatoorah
- `MF_BASE` = `https://api-sa.myfatoorah.com` (Saudi Arabia live API)
- `MF_TOKEN` = `<YOUR LIVE BEARER TOKEN>`

### Tamara (Buy Now, Pay Later)
- `TAMARA_API_TOKEN` = `eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhY2NvdW50SWQiOiI0YWE0M2FhNC04MWY1LTQyMzItYTJjMC0wY2UyZjczMjlkYzgiLCJ0eXBlIjoibWVyY2hhbnQiLCJzYWx0IjoiMWIwZTk2Y2YtMmU3YS00NWQyLWJhOWYtZTc5ZTRhMzRkNjQ0Iiwicm9sZXMiOlsiUk9MRV9NRVJDSEFOVCJdLCJpc010bHMiOmZhbHNlLCJpYXQiOjE3NjAxOTcwMjksImlzcyI6IlRhbWFyYSBQUCJ9.xes1e0siCIXY6JPt6R4jRf0vTeCQwRaXVh2QOIe1DHyKV6KXixOmIbdyvFJlmGVKsG18ccADx17SrCx8KgiSiMnNyL4pOadmKX_qtq_9P5tC73rrAeN_cSHVlzRJTgwOWlytWMvBzdlSin6frCWci_v3WkRXkT30xp7f5kBBCi2ZMFHVlxcdBPi6vrczNjxTedMkX4GAiiPGPjZa7fNagXXdECXfmNmC5kSAAEqOhwBXY0h1K8dTuWYkBQG1k9jHULPZFUMyuarE6agXXucvDBC6I9pF48i8fKQJAvtD-0tQEtcX9XwrRbWCBtVBKFOjPl1plDb_zbUOnwZ7kW8U5A` (LIVE production token)
- `TAMARA_BASE_URL` = `https://api.tamara.co` (production - default)
- `TAMARA_NOTIFICATION_TOKEN` = `c6b28ed3-84f5-4cab-9999-4fa8129103d1`
- `TAMARA_PUBLIC_KEY` = `2ed370b2-a630-4f0e-93a5-69a0ff82c32d`

**Notes:** 
- Tamara requires a minimum order amount of **100 SAR** for installment payments. The Tamara button will automatically hide if the product price is below this threshold.
- Configured for **production environment** by default.
- Get your API tokens from Tamara Merchant Dashboard: https://dashboard.tamara.co

### Tabby (Split in 4 Payments)
- `TABBY_API_KEY` = `<YOUR TABBY API KEY>` (Get from Tabby Merchant Dashboard)
- `TABBY_BASE_URL` = `https://api.tabby.ai` (production - default, use `https://api.tabby.dev` for sandbox)
- `TABBY_MERCHANT_CODE` = `<YOUR MERCHANT CODE>` (Get from Tabby Merchant Dashboard)

**Notes:** 
- Tabby allows customers to split payments into 4 equal installments with no additional fees or interest.
- No minimum order amount required (unlike Tamara).
- Integration includes eligibility check before showing payment option.
- Configured for **production environment** by default.
- Get your credentials from Tabby Merchant Dashboard: https://dashboard.tabby.ai

### General
- `PUBLIC_URL` = `https://<your-site>.netlify.app` (after first deploy, set then redeploy)
- `PRODUCT_PRICE_SAR` = `110`

## Local Dev
```bash
npm i
npm run dev
# open http://localhost:3000
```

## Deploy to Netlify (Production)

1. Push this repo to GitHub.

2. In Netlify, **New site from Git** → select repo.

3. Build command: `npm run build`, Publish dir: `.next`

4. Add Env Vars in **Site settings → Environment**:
   - `MF_BASE`
   - `MF_TOKEN`
   - `TAMARA_API_TOKEN`
   - `TAMARA_BASE_URL`
   - `TAMARA_NOTIFICATION_TOKEN`
   - `TAMARA_PUBLIC_KEY`
   - `TABBY_API_KEY`
   - `TABBY_BASE_URL`
   - `TABBY_MERCHANT_CODE`
   - `PUBLIC_URL`
   - `PRODUCT_PRICE_SAR`

5. Deploy site. After deploy, copy the live URL into `PUBLIC_URL` if you didn't set it before, save, and redeploy.

6. In MyFatoorah dashboard:
   - Ensure your account is live and payment methods enabled.
   - Set Callback (success) to `${PUBLIC_URL}/success`, Error to `${PUBLIC_URL}/success?error=1` if needed by your MF setup, or rely on ExecutePayment's parameters.
   - If enabling Apple Pay, complete domain verification in MF.

7. Test a real payment (small amount) and verify the success page shows the WhatsApp button.

## Notes

- The embedded widget is initialized with `session.js` (KSA host). The callback triggers `ExecutePayment` and opens the 3DS PaymentURL within the page.
- The WhatsApp delivery for the PDF is manual/semi-automatic via the button & your auto-reply bot. (No WhatsApp API code is included here.)
- Later, you can wire the `/api/mf/webhook` to confirm status and auto-issue links.

## Placeholders to Replace

- `MF_TOKEN` (live token from MyFatoorah)
- `PUBLIC_URL` (your Netlify site URL)
- WhatsApp number in `/app/success/page.tsx`: change `9665XXXXXXXX` to your number in E.164 format
- Optionally adjust `PRODUCT_PRICE_SAR`

