# Supabase Integration Guide
## Order Tracking & Customer Database

Your Vega Power site is now integrated with Supabase to automatically track all orders and customer data!

---

## 🚀 Quick Setup (5 minutes)

### Step 1: Create the Orders Table

1. Go to your Supabase Dashboard: [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Select your project: `scyazbrgutrccnxbdnxv`
3. Click on **SQL Editor** in the left sidebar
4. Click **+ New Query**
5. Copy the entire contents of `SUPABASE_SCHEMA.sql`
6. Paste into the SQL editor
7. Click **Run** or press `Ctrl/Cmd + Enter`

✅ Your `orders` table is now created!

---

### Step 2: Add Environment Variables to Netlify

Go to Netlify Dashboard → Your Site → Site Settings → Environment Variables

Add these 3 variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://scyazbrgutrccnxbdnxv.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNjeWF6YnJndXRyY2NueGJkbnh2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAyODU2ODIsImV4cCI6MjA3NTg2MTY4Mn0.UQFLyvv3zUdZ0mMbtWvf6TrezPyA79nAeVjPPHjR4cU
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNjeWF6YnJndXRyY2NueGJkbnh2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MDI4NTY4MiwiZXhwIjoyMDc1ODYxNjgyfQ.-3MtyKTaqCjhLnfOFjFg1Fc3uyUWDZw4mn3u3HLtoEc
```

Click **Save** → **Deploy** → **Trigger Deploy**

---

## 📊 What Gets Tracked

Every time a customer starts a payment, the following data is automatically saved:

### Order Information
- **Order ID** - Unique identifier (from payment gateway)
- **Invoice ID** - MyFatoorah invoice number
- **Created Date** - Timestamp of order creation
- **Payment Status** - pending → completed/failed/cancelled

### Customer Information
- **Name** - Full customer name
- **Email** - Customer email address
- **Phone** - Customer phone number
- **Country** - Selected country (SA, KW, AE, QA)

### Product & Payment Details
- **Product ID** - Which program (gym/home, weight-loss/bulking)
- **Product Name** - Full Arabic product name
- **Amount** - Price paid
- **Currency** - SAR, KWD, AED, or QAR
- **Payment Method** - MyFatoorah, Tabby, or Tamara
- **Payment URL** - Link to payment gateway

### Metadata
- **Product Type** - gym or home
- **Base Price (SAR)** - Original price in SAR

---

## 🔍 Viewing Your Orders

### Method 1: Supabase Dashboard (Recommended)

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Click **Table Editor** → **orders**
4. See all orders in a spreadsheet-like view
5. Filter, sort, and search orders

### Method 2: SQL Queries

In the SQL Editor, you can run custom queries:

**See all orders:**
```sql
SELECT * FROM orders ORDER BY created_at DESC;
```

**See completed orders only:**
```sql
SELECT * FROM orders 
WHERE payment_status = 'completed' 
ORDER BY created_at DESC;
```

**Revenue by country:**
```sql
SELECT country, currency, SUM(amount) as total_revenue, COUNT(*) as order_count
FROM orders 
WHERE payment_status = 'completed'
GROUP BY country, currency;
```

**Orders by payment method:**
```sql
SELECT payment_method, COUNT(*) as total, SUM(amount) as revenue
FROM orders
GROUP BY payment_method;
```

**Today's orders:**
```sql
SELECT * FROM orders 
WHERE DATE(created_at) = CURRENT_DATE 
ORDER BY created_at DESC;
```

### Method 3: Analytics View

A pre-built analytics view is available:

```sql
SELECT * FROM order_analytics ORDER BY order_date DESC;
```

This shows daily summaries including:
- Total orders per day
- Total revenue per day
- Average order value
- Breakdown by country and payment method

---

## 📈 Order Status Flow

```
pending → Customer initiated payment
   ↓
completed → Payment successful (updated by webhook)
   ↓
   OR
   ↓
failed → Payment failed
   ↓
   OR
   ↓
cancelled → Customer cancelled payment
```

**Note:** The status updates will happen automatically when you integrate webhooks (coming soon).

---

## 🔒 Security Features

✅ **Row Level Security (RLS)** - Enabled on the orders table  
✅ **Service Role Access** - Backend can read/write all orders  
✅ **User Access** - Customers can only see their own orders  
✅ **Secure Keys** - Service role key is private (never exposed to frontend)

---

## 🛠️ Advanced Features

### Exporting Orders to CSV

1. Go to Supabase Dashboard → Table Editor → orders
2. Click on the **•••** menu (top right)
3. Select **Download as CSV**
4. Open in Excel/Google Sheets

### API Access

You can also query orders via API:

```typescript
// Get all orders (server-side only)
import { supabaseAdmin } from '@/lib/supabase';

const { data, error } = await supabaseAdmin
  .from('orders')
  .select('*')
  .order('created_at', { ascending: false });
```

### Real-time Updates

Enable real-time subscriptions to watch orders as they come in:

1. Supabase Dashboard → Database → Replication
2. Enable replication for `orders` table
3. Subscribe in your code:

```typescript
supabase
  .channel('orders')
  .on('postgres_changes', 
    { event: 'INSERT', schema: 'public', table: 'orders' },
    (payload) => {
      console.log('New order:', payload.new);
    }
  )
  .subscribe();
```

---

## 📞 Troubleshooting

### Orders not being saved?

1. **Check Netlify environment variables** - Make sure all 3 Supabase variables are added
2. **Check SQL ran successfully** - Verify the `orders` table exists in Supabase
3. **Check browser console** - Look for error messages during payment
4. **Check Supabase logs** - Database → Logs

### Can't see orders in Supabase?

1. Click **Table Editor** (not API)
2. Select `orders` from the tables list
3. Refresh the page
4. Check if RLS policies are enabled

---

## 🎯 Next Steps

1. ✅ Orders table created
2. ✅ Environment variables added
3. ✅ Site redeployed
4. ✅ Orders automatically saving
5. ⏳ Add webhook handlers to update order status (optional)
6. ⏳ Create admin dashboard to manage orders (optional)
7. ⏳ Set up email notifications for new orders (optional)

---

## 💡 Tips

- Check your orders daily to track sales
- Export weekly/monthly reports for accounting
- Use the analytics view for quick insights
- Set up Supabase email notifications for new orders
- Consider adding customer notes field for support

---

## 🚀 All Set!

Your order tracking system is now live! Every payment attempt is automatically logged in Supabase.

**Supabase Dashboard:** [https://supabase.com/dashboard/project/scyazbrgutrccnxbdnxv](https://supabase.com/dashboard/project/scyazbrgutrccnxbdnxv)

