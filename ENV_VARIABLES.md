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

**⚠️ Important:** 
- Tabby is currently enabled for **Saudi Arabia** (production), **Kuwait** (test), and **UAE** (test) customers
- Each country requires its own Tabby merchant account with region-specific credentials
- **Saudi Arabia**: Uses production URL `https://api.tabby.ai` with production credentials
- **Kuwait & UAE**: Use test/sandbox URL `https://api.tabby.dev` with test credentials (`sk_test_` prefix)
- Each Tabby account only supports its local currency (SA=SAR, UAE=AED, KW=KWD)
- **Minimum amounts:** ~100 SAR, ~30 KWD, ~30 AED (varies by country)
- The backend automatically selects the correct credentials and URL based on the selected country

## Supabase Database (Order Tracking)
```bash
NEXT_PUBLIC_SUPABASE_URL=https://scyazbrgutrccnxbdnxv.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNjeWF6YnJndXRyY2NueGJkbnh2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAyODU2ODIsImV4cCI6MjA3NTg2MTY4Mn0.UQFLyvv3zUdZ0mMbtWvf6TrezPyA79nAeVjPPHjR4cU
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNjeWF6YnJndXRyY2NueGJkbnh2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MDI4NTY4MiwiZXhwIjoyMDc1ODYxNjgyfQ.-3MtyKTaqCjhLnfOFjFg1Fc3uyUWDZw4mn3u3HLtoEc
```

**Note:** Supabase is used to store all orders and customer data for tracking and analytics.
- Project ID: `scyazbrgutrccnxbdnxv`
- The `orders` table automatically tracks all transactions
- See `SUPABASE_SCHEMA.sql` for database setup

## Resend Email Service
```bash
RESEND_API_KEY=re_NECCP4m7_7wYwKCF9C7jsm77hU5rChUnQ
```

**Note:** Resend is used to send order confirmation emails to customers after successful payment.

**Email Domain Setup:**
- Default sender: `orders@vegapowerfitness.com`
- You need to verify this domain in your Resend dashboard
- Or use Resend's default testing domain for development

## General Configuration
```bash
# Production
PUBLIC_URL=https://vegapowerfitness.com

# Local Development
# PUBLIC_URL=http://localhost:3000

PRODUCT_PRICE_SAR=110
```

---

## For Other Regions (Test/Sandbox Mode)

### Tabby UAE (Test/Sandbox - ACTIVE)
```bash
TABBY_AE_API_KEY=sk_5c33b116-91d9-488a-ad30-5c838853f68b
TABBY_AE_PUBLIC_KEY=pk_4bdc923d-5c37-4501-bf43-b4e43378bc62
TABBY_AE_BASE_URL=https://api.tabby.ai
TABBY_AE_MERCHANT_CODE=default
```

**Status:** ✅ **ACTIVE** - UAE customers can use Tabby (test/sandbox mode)  
**Minimum Amount:** ~30 AED  
**Note:** Using test credentials (`sk_test_`) with dev URL (`api.tabby.dev`). To use production, get production credentials and update environment variables in Netlify.

### Tabby Kuwait (Test/Sandbox - ACTIVE)
```bash
TABBY_KW_API_KEY=sk_5c33b116-91d9-488a-ad30-5c838853f68b
TABBY_KW_PUBLIC_KEY=pk_4bdc923d-5c37-4501-bf43-b4e43378bc62
TABBY_KW_BASE_URL=https://api.tabby.ai
TABBY_KW_MERCHANT_CODE=default
```

**Status:** ✅ **ACTIVE** - Kuwait customers can use Tabby (test/sandbox mode)  
**Minimum Amount:** ~30 KWD (product price set to 35 KWD)  
**Note:** Using test credentials (`sk_test_`) with dev URL (`api.tabby.dev`). To use production, get production credentials and update environment variables in Netlify.

---

## Setting Up for Netlify

1. Go to your Netlify site dashboard
2. Navigate to **Site settings → Environment variables**
3. Add each variable listed above under "Production" section
4. For `PUBLIC_URL`, use your actual Netlify site URL (e.g., `https://oneproducta.netlify.app`)
5. **For Kuwait Tabby support**, add the Kuwait-specific variables:
   - `TABBY_KW_API_KEY`
   - `TABBY_KW_MERCHANT_CODE`
   - `TABBY_KW_BASE_URL`
6. **For UAE Tabby support**, add the UAE-specific variables:
   - `TABBY_AE_API_KEY`
   - `TABBY_AE_MERCHANT_CODE`
   - `TABBY_AE_BASE_URL`
7. Save and redeploy your site

**Note:** If Kuwait or UAE environment variables are not set, the system will use the hardcoded production credentials as fallbacks.

## Webhook Configuration in Payment Gateways

After deploying to production, you need to configure webhook URLs in each payment gateway dashboard:

### Tamara Webhooks
**Dashboard:** [https://merchant.tamara.co/](https://merchant.tamara.co/)

Set webhook/notification URL to:
```
https://vegapowerfitness.com/api/tamara/webhook
```

**Note:** Add the `tamaraToken` parameter if required by your Tamara account

### Tabby Webhooks
**Dashboard:** [https://dashboard.tabby.ai/](https://dashboard.tabby.ai/)

Set webhook URL to:
```
https://vegapowerfitness.com/api/tabby/webhook
```

**Note:** Configure separate webhooks for each region (SA, KW, AE) if using multiple accounts

### MyFatoorah Webhooks (Optional)
**Dashboard:** MyFatoorah Merchant Portal

Set webhook URL to:
```
https://vegapowerfitness.com/api/mf/webhook
```

---

## Local Development

1. Create a `.env.local` file in the root directory
2. Copy the variables above
3. Replace placeholder values with your actual credentials
4. Run `npm run dev`

