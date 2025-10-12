# Product Download Links Configuration

## 📥 Update Required: Add Your Product Download Links

Each product needs a direct download link. You can use Google Drive, Dropbox, or any file hosting service.

### Current Links (Update These!)

Replace the placeholder links in `app/api/send-order-email/route.ts` with your actual download links:

#### 1. Weight Loss Gym Program
```
Product ID: weight-loss-gym
Current Link: https://drive.google.com/file/d/YOUR_WEIGHT_LOSS_GYM_FILE_ID/view
```
**Update to:** Your actual Google Drive/Dropbox link for the weight loss gym program

#### 2. Weight Loss Home Program
```
Product ID: weight-loss-home
Current Link: https://drive.google.com/file/d/YOUR_WEIGHT_LOSS_HOME_FILE_ID/view
```
**Update to:** Your actual Google Drive/Dropbox link for the weight loss home program

#### 3. Bulking Gym Program
```
Product ID: bulking-gym
Current Link: https://drive.google.com/file/d/YOUR_BULKING_GYM_FILE_ID/view
```
**Update to:** Your actual Google Drive/Dropbox link for the bulking gym program

#### 4. Bulking Home Program
```
Product ID: bulking-home
Current Link: https://drive.google.com/file/d/YOUR_BULKING_HOME_FILE_ID/view
```
**Update to:** Your actual Google Drive/Dropbox link for the bulking home program

---

## 📝 How to Get Google Drive Direct Download Links

### Option 1: Using Google Drive (Recommended)

1. **Upload Your Program File** to Google Drive
2. **Right-click** on the file → **Get link**
3. **Set permissions** to "Anyone with the link can view"
4. **Copy the link** - it will look like:
   ```
   https://drive.google.com/file/d/1ABcd-EfghIjKLmnoPQrsTUvwxYZ/view?usp=sharing
   ```
5. **Use this link** in the PRODUCTS configuration

### Option 2: Using Dropbox

1. **Upload file** to Dropbox
2. **Create a shared link**
3. **Change the end** of the link from `?dl=0` to `?dl=1` for direct download
4. **Use this link** in the PRODUCTS configuration

### Option 3: Self-Hosted

If you have your own server, upload the files and use direct URLs:
```
https://yourdomain.com/downloads/weight-loss-gym.pdf
```

---

## 🔧 Where to Update the Links

Open `app/api/send-order-email/route.ts` and find the `PRODUCTS` object at the top of the file (lines 5-50).

Replace the placeholder `downloadLink` values with your actual links:

```typescript
const PRODUCTS = {
  'weight-loss-gym': {
    name: 'بكج خسارة الوزن وشد الجسم المتكامل للنادي',
    description: '...',
    downloadLink: 'YOUR_ACTUAL_LINK_HERE', // ← Update this
    features: [...]
  },
  // ... repeat for other products
};
```

---

## ✅ Testing

After updating the links:

1. Make a test purchase on your site
2. Check your email
3. Click the "📥 تحميل البرنامج الآن" button
4. Verify the correct program file downloads

---

## 🔒 Security Tips

1. **Use password protection** on files if needed (Google Drive supports this)
2. **Set expiry dates** for sensitive links
3. **Monitor downloads** to prevent abuse
4. **Consider using signed URLs** for production (more secure)

---

## 📧 Email Features Per Product

Each product gets a customized email with:

- ✅ **Product-specific name** in subject line
- 📦 **Product description** and features list
- 📥 **Direct download button** with product link
- 💳 **Order details** (Order ID, Amount, Payment Method)
- 📱 **WhatsApp contact button**

---

## 🚀 After Updating

1. **Save** the changes to `app/api/send-order-email/route.ts`
2. **Test** with a real purchase
3. **Commit and push** to GitHub:
   ```bash
   git add app/api/send-order-email/route.ts
   git commit -m "Update product download links"
   git push
   ```
4. Netlify will automatically deploy your changes

---

## 📞 Support

If you need help setting up the download links, contact your developer or check the documentation for your file hosting service.

