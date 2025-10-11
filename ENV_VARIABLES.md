# Environment Variables Configuration

Copy these to your `.env.local` file for local development, or add them to Netlify Environment Variables for production.

## MyFatoorah Payment Gateway (Saudi Arabia)
```bash
MF_BASE=https://api-sa.myfatoorah.com
MF_TOKEN=your_myfatoorah_bearer_token_here
```

## Tamara Buy Now Pay Later (Saudi Arabia Production)
```bash
TAMARA_API_TOKEN=your_tamara_api_token_here
TAMARA_BASE_URL=https://api.tamara.co
TAMARA_NOTIFICATION_TOKEN=your_tamara_notification_token_here
TAMARA_PUBLIC_KEY=your_tamara_public_key_here
```

## Tabby Split in 4 (Saudi Arabia Production)
```bash
TABBY_API_KEY=sk_5c33b116-91d9-488a-ad30-5c838853f68b
TABBY_PUBLIC_KEY=pk_4bdc923d-5c37-4501-bf43-b4e43378bc62
TABBY_BASE_URL=https://api.tabby.ai
TABBY_MERCHANT_CODE=default
```

## General Configuration
```bash
PUBLIC_URL=http://localhost:3000
PRODUCT_PRICE_SAR=110
```

---

## For Other Regions (Reference Only)

### Tabby UAE (Test Credentials)
```bash
TABBY_API_KEY=sk_test_0190589c-b195-a2cb-257b-432e1d918890
TABBY_PUBLIC_KEY=pk_test_0190589c-b195-a2cb-257b-432d447bd4d1
TABBY_BASE_URL=https://api.tabby.dev
TABBY_MERCHANT_CODE=oii
```

### Tabby Kuwait (Test Credentials)
```bash
TABBY_API_KEY=sk_test_01904486-a42b-789f-08fe-02734c1a2789
TABBY_PUBLIC_KEY=pk_test_01904486-a42b-789f-08fe-02727557b81c
TABBY_BASE_URL=https://api.tabby.dev
TABBY_MERCHANT_CODE=lll
```

---

## Setting Up for Netlify

1. Go to your Netlify site dashboard
2. Navigate to **Site settings → Environment variables**
3. Add each variable listed above under "Production" section
4. For `PUBLIC_URL`, use your actual Netlify site URL (e.g., `https://oneproducta.netlify.app`)
5. Save and redeploy your site

## Local Development

1. Create a `.env.local` file in the root directory
2. Copy the variables above
3. Replace placeholder values with your actual credentials
4. Run `npm run dev`

