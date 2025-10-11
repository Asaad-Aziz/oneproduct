# Vega Power — Single Program Checkout (MyFatoorah Embedded + WhatsApp button)

## What this does
- One-page product with **MyFatoorah Embedded Payment**.
- On success, shows a **WhatsApp button** that opens a chat with prefilled "ارسل_لي_البرنامج رقم الطلب: ...".
- Includes a **webhook stub** `/api/mf/webhook` for future reconciliation.

## Env Vars (set locally and in Netlify)

### MyFatoorah
- `MF_BASE` = `https://api-sa.myfatoorah.com` (Saudi Arabia live API)
- `MF_TOKEN` = `<YOUR LIVE BEARER TOKEN>`

### Tamara (Buy Now, Pay Later)
- `TAMARA_API_TOKEN` = `<YOUR PRODUCTION TAMARA API TOKEN>` (get from https://dashboard.tamara.co)
- `TAMARA_BASE_URL` = `https://api.tamara.co` (production - default)
- `TAMARA_NOTIFICATION_TOKEN` = `<YOUR TAMARA NOTIFICATION TOKEN>`
- `TAMARA_PUBLIC_KEY` = `<YOUR TAMARA PUBLIC KEY>`

**Notes:** 
- Tamara requires a minimum order amount of **100 SAR** for installment payments. The Tamara button will automatically hide if the product price is below this threshold.
- Configured for **production environment** by default.
- Get your API tokens from Tamara Merchant Dashboard: https://dashboard.tamara.co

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

