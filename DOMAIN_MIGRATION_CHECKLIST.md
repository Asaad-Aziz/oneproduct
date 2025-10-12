# Domain Migration Checklist
## From oneproducta.netlify.app → vegapowerfitness.com

✅ = Completed | ⏳ = In Progress | ❌ = Not Started

---

## 1. Netlify Configuration

### Update Environment Variables
❌ Go to Netlify Dashboard → Your Site → Site Settings → Environment Variables

Update the following variable:
```bash
PUBLIC_URL=https://vegapowerfitness.com
```

**Important Notes:**
- Remove any trailing slash (/)
- Use `https://` not `http://`
- After updating, trigger a new deploy for changes to take effect

**Steps:**
1. Open [Netlify Dashboard](https://app.netlify.com/)
2. Select your site
3. Go to Site Settings → Environment Variables
4. Find `PUBLIC_URL` and click Edit
5. Change value to `https://vegapowerfitness.com`
6. Click Save
7. Go to Deploys → Trigger Deploy → Deploy Site

---

## 2. Payment Gateway Webhooks

### Tamara Webhook Configuration
❌ **Action Required**

**Dashboard:** [https://merchant.tamara.co/](https://merchant.tamara.co/)

**Old Webhook:** `https://oneproducta.netlify.app/api/tamara/webhook`  
**New Webhook:** `https://vegapowerfitness.com/api/tamara/webhook`

**Steps:**
1. Login to Tamara Merchant Dashboard
2. Go to Settings → Webhooks or Integration Settings
3. Update the notification/webhook URL
4. Save changes
5. Test webhook by making a test purchase

---

### Tabby Webhook Configuration
❌ **Action Required**

**Dashboard:** [https://dashboard.tabby.ai/](https://dashboard.tabby.ai/)

**Old Webhook:** `https://oneproducta.netlify.app/api/tabby/webhook`  
**New Webhook:** `https://vegapowerfitness.com/api/tabby/webhook`

**Steps:**
1. Login to Tabby Dashboard
2. Navigate to Webhooks/Integration section
3. Update webhook endpoint
4. If you have multiple accounts (SA, KW, AE), update each one
5. Save and test

---

### MyFatoorah Configuration (Optional)
❌ **Action Required** (if you use MyFatoorah webhooks)

**Dashboard:** MyFatoorah Merchant Portal

**Old Webhook:** `https://oneproducta.netlify.app/api/mf/webhook`  
**New Webhook:** `https://vegapowerfitness.com/api/mf/webhook`

**Note:** MyFatoorah primarily uses redirect URLs (success/error callbacks) which are automatically updated via the `PUBLIC_URL` environment variable. Webhooks are optional but recommended for order tracking.

---

## 3. Resend Email Configuration

### Verify Domain for Email Sending
❌ **Action Required**

**Dashboard:** [https://resend.com/domains](https://resend.com/domains)

The email sender address has been updated to: `orders@vegapowerfitness.com`

**Steps:**
1. Login to [Resend Dashboard](https://resend.com/login)
2. Go to Domains
3. Click "Add Domain"
4. Enter: `vegapowerfitness.com`
5. Add the provided DNS records to your domain registrar:
   - SPF Record
   - DKIM Record
   - DMARC Record (optional)
6. Verify domain
7. Wait for DNS propagation (can take up to 48 hours, usually faster)

**Alternative for Testing:**
- Resend provides a testing domain that works immediately
- Emails might go to spam with testing domain
- Production domain verification is recommended for deliverability

---

## 4. Code Changes (Already Done ✅)

The following code changes have been made automatically:

✅ Updated email "from" address to `orders@vegapowerfitness.com`  
✅ Updated email footer link to `https://vegapowerfitness.com`  
✅ Updated ENV_VARIABLES.md documentation  
✅ Added webhook configuration documentation

**Next step:** Commit and push these changes to GitHub

---

## 5. Testing Checklist

After completing the above steps, test all payment methods:

### MyFatoorah (Cards & Apple Pay)
❌ Make a test purchase with card payment
- Verify payment completes successfully
- Check redirect to success page works
- Verify success page shows correct domain in URL
- Check email arrives with correct links

### Tamara (Buy Now Pay Later)
❌ Make a test purchase with Tamara
- Complete Tamara checkout flow
- Verify redirect back to your site works
- Check webhook is triggered (check Netlify Functions logs)
- Confirm email arrives

### Tabby (Split in 4)
❌ Make a test purchase with Tabby
- Complete Tabby checkout
- Verify redirect works correctly
- Check webhook triggering
- Confirm email delivery

### Email Testing
❌ Check order confirmation email:
- Email sender shows as `orders@vegapowerfitness.com`
- "Visit Website" link goes to `https://vegapowerfitness.com`
- Download links work correctly
- WhatsApp button links are correct
- Email formatting looks good on mobile and desktop

---

## 6. DNS & SSL Certificate

### Verify SSL Certificate
❌ Check that your domain has a valid SSL certificate

**Test:** Visit `https://vegapowerfitness.com` and look for the padlock icon in the browser

If there are SSL issues:
- Netlify automatically provisions SSL certificates
- Can take a few minutes after domain is connected
- Ensure DNS is properly configured

### DNS Configuration
❌ Ensure DNS records are correctly pointing to Netlify

Your domain registrar should have these records:
```
CNAME www → [your-site-name].netlify.app
A @ → Netlify IP (or ALIAS/ANAME record)
```

Or Netlify DNS if you're using their nameservers.

---

## 7. Update Documentation

❌ Update any external documentation:
- Social media links
- Business cards
- Marketing materials
- Google Business Profile
- Any places the old URL was shared

---

## 8. Redirect Old Domain (Optional)

If you want the old Netlify subdomain to redirect to your new domain:

1. Keep the Netlify site active
2. Add a `_redirects` file or configure redirects in `netlify.toml`
3. This ensures any old links still work

Example redirect rule:
```
# netlify.toml
[[redirects]]
  from = "https://oneproducta.netlify.app/*"
  to = "https://vegapowerfitness.com/:splat"
  status = 301
  force = true
```

---

## 9. Monitor First 24 Hours

After completing all steps:

❌ Monitor Netlify Functions logs for webhook calls
❌ Check Resend dashboard for email delivery status
❌ Test at least one purchase per payment method
❌ Verify Google Analytics/tracking (if configured) is working
❌ Check mobile experience on real devices

---

## Quick Reference: Updated URLs

| Service | Old URL | New URL |
|---------|---------|---------|
| **Website** | oneproducta.netlify.app | vegapowerfitness.com |
| **Tamara Webhook** | oneproducta.netlify.app/api/tamara/webhook | vegapowerfitness.com/api/tamara/webhook |
| **Tabby Webhook** | oneproducta.netlify.app/api/tabby/webhook | vegapowerfitness.com/api/tabby/webhook |
| **MyFatoorah Webhook** | oneproducta.netlify.app/api/mf/webhook | vegapowerfitness.com/api/mf/webhook |
| **Email Sender** | orders@vegapower.sa | orders@vegapowerfitness.com |

---

## Support

If you encounter issues:
- Check Netlify Functions logs for webhook errors
- Verify environment variables are set correctly
- Ensure DNS has fully propagated (use [whatsmydns.net](https://www.whatsmydns.net/))
- Test in incognito/private browsing mode
- Check payment gateway dashboard for webhook delivery status

---

## Completion

Once all items are marked ✅, your domain migration is complete! 🎉

Remember to:
- Keep this checklist for future reference
- Save webhook URLs in a secure location
- Document any custom configuration for your team

