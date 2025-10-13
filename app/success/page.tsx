"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";

function SuccessContent() {
  const searchParams = useSearchParams();
  const [emailSent, setEmailSent] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  
  const error = searchParams.get('error');
  const paymentId = searchParams.get('paymentId');
  const orderId = searchParams.get('Id') || searchParams.get('order_id') || paymentId || `VP-${Date.now()}`;
  const payment = searchParams.get('payment'); // 'tamara', 'tabby', or null (myfatoorah)

  const waText = encodeURIComponent(`مرحباً، رقم طلبي: ${orderId}`);
  const waUrl  = `https://wa.me/966580959739?text=${waText}`;

  // Send email, update order status, and track purchase on success
  useEffect(() => {
    if (!error && !emailSent && !emailSending) {
      sendOrderEmail();
      updateOrderStatus();
      trackPurchase();
    }
  }, [error, emailSent, emailSending]);

  const sendOrderEmail = async () => {
    try {
      setEmailSending(true);
      
      // Try to get customer info from localStorage
      const customerEmail = localStorage.getItem('customerEmail') || '';
      const customerName = localStorage.getItem('customerName') || 'عميل Vega Power';
      const productName = localStorage.getItem('productName') || 'برنامج Vega Power التدريبي';
      const productId = localStorage.getItem('productId') || 'weight-loss-gym';
      const amount = localStorage.getItem('amount') || '110';
      const currency = localStorage.getItem('currency') || 'SAR';
      
      if (!customerEmail || !customerEmail.includes('@')) {
        console.log('[Success] No valid email found, skipping email send');
        setEmailSent(true);
        return;
      }

      console.log('[Success] Sending order confirmation email to:', customerEmail);

      const response = await fetch('/api/send-order-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerEmail,
          customerName,
          orderId,
          productName,
          productId,
          amount,
          currency,
          paymentMethod: payment || 'myfatoorah',
        }),
      });

      if (response.ok) {
        console.log('[Success] Email sent successfully');
        setEmailSent(true);
      } else {
        console.error('[Success] Failed to send email:', await response.text());
      }
    } catch (err) {
      console.error('[Success] Error sending email:', err);
    } finally {
      setEmailSending(false);
    }
  };

  const updateOrderStatus = async () => {
    try {
      if (!orderId) {
        console.log('[Success] No order ID found, skipping status update');
        return;
      }

      console.log('[Success] Updating order status to completed for:', orderId);

      const response = await fetch('/api/orders/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: orderId,
          paymentStatus: 'completed',
        }),
      });

      if (response.ok) {
        console.log('[Success] Order status updated to completed');
      } else {
        console.error('[Success] Failed to update order status:', await response.text());
      }
    } catch (err) {
      console.error('[Success] Error updating order status:', err);
    }
  };

  const trackPurchase = () => {
    try {
      // Get order details from localStorage
      const productId = localStorage.getItem('productId') || 'unknown';
      const productName = localStorage.getItem('productName') || 'Vega Power Program';
      const amount = localStorage.getItem('amount') || '0';
      const currency = localStorage.getItem('currency') || 'SAR';
      const customerEmail = localStorage.getItem('customerEmail') || '';
      const numericAmount = parseFloat(amount);

      console.log('[Pixel] Tracking Purchase event:', {
        value: numericAmount,
        currency: currency,
        content_id: productId,
        content_name: productName,
      });

      // Track purchase event with Meta Pixel
      if (typeof window !== 'undefined' && (window as any).fbq) {
        (window as any).fbq('track', 'Purchase', {
          value: numericAmount,
          currency: currency,
          content_ids: [productId],
          content_name: productName,
          content_type: 'product',
        });
        console.log('[Meta Pixel] Purchase event tracked successfully');
      } else {
        console.warn('[Meta Pixel] fbq not available');
      }

      // Track purchase event with TikTok Pixel
      if (typeof window !== 'undefined' && (window as any).ttq) {
        (window as any).ttq.track('CompletePayment', {
          value: numericAmount,
          currency: currency,
          content_id: productId,
          content_name: productName,
          content_type: 'product',
        });
        console.log('[TikTok Pixel] CompletePayment event tracked successfully');
      } else {
        console.warn('[TikTok Pixel] ttq not available');
      }

      // Track purchase event with Snapchat Pixel
      if (typeof window !== 'undefined' && (window as any).snaptr) {
        const snapData: any = {
          item_ids: [productId],
          price: amount,
          currency: currency,
          number_items: '1',
          transaction_id: orderId,
        };
        
        // Include email if available (hashed by Snapchat automatically)
        if (customerEmail && customerEmail.includes('@')) {
          snapData.user_email = customerEmail;
        }

        (window as any).snaptr('track', 'PURCHASE', snapData);
        console.log('[Snapchat Pixel] PURCHASE event tracked successfully');
      } else {
        console.warn('[Snapchat Pixel] snaptr not available');
      }
    } catch (err) {
      console.error('[Pixel] Error tracking purchase:', err);
    }
  };

  return (
    <main className="mx-auto max-w-2xl p-6 md:p-8" dir="rtl">
      <div className="bg-white rounded-2xl shadow-lg p-8 text-center border-t-4 border-pink-500">
        {error ? (
          <>
            <div className="text-6xl mb-4">❌</div>
            <h1 className="text-3xl font-bold mb-3 text-gray-800">فشل الدفع</h1>
            <p className="text-gray-600 mb-6">
              حدث خطأ أثناء عملية الدفع. يرجى المحاولة مرة أخرى.
            </p>
            <a 
              href="/" 
              className="inline-block rounded-xl px-6 py-3 bg-pink-500 text-white hover:bg-pink-600 transition font-semibold"
            >
              العودة للصفحة الرئيسية
            </a>
          </>
        ) : (
          <>
            <div className="text-6xl mb-4 animate-bounce">✅</div>
            <h1 className="text-3xl font-bold mb-3 text-gray-800">تم الدفع بنجاح!</h1>
            
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-600 mb-1">رقم الطلب</p>
              <p className="text-2xl font-bold text-pink-600">{orderId}</p>
            </div>

            {/* Email Sent Notification */}
            {emailSending && (
              <div className="mb-6 text-sm text-blue-600 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="animate-pulse">⏳ جاري إرسال البريد الإلكتروني...</div>
              </div>
            )}
            
            {emailSent && (
              <div className="mb-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-5 shadow-sm">
                <div className="text-3xl mb-2">📧</div>
                <p className="text-lg font-semibold text-green-800 mb-2">
                  تم إرسال البرنامج إلى بريدك الإلكتروني!
                </p>
                <p className="text-sm text-green-700 mb-3">
                  يحتوي الإيميل على رابط تحميل البرنامج التدريبي الكامل
                </p>
                <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-3 text-sm">
                  <p className="font-semibold text-yellow-800 mb-1">⚠️ تنبيه مهم:</p>
                  <p className="text-yellow-700">
                    إذا لم تجد الإيميل في صندوق الوارد، <strong>تفقد مجلد الرسائل غير المرغوب فيها (Spam)</strong>
                  </p>
                </div>
              </div>
            )}

            {/* WhatsApp Button */}
            <div className="mb-6">
              <a 
                href={waUrl} 
                className="inline-flex items-center gap-2 rounded-xl px-8 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 transition font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <span className="text-2xl">📱</span>
                <span>تواصل معنا على واتساب</span>
              </a>
              <p className="text-xs text-gray-500 mt-2">للدعم الفوري وأي استفسار</p>
            </div>

            {/* Additional Info */}
            <div className="bg-pink-50 border border-pink-200 rounded-lg p-4 text-sm text-gray-700">
              <p className="font-semibold mb-2">✨ ماذا بعد؟</p>
              <ul className="text-right space-y-1">
                <li>✓ تحميل البرنامج من الإيميل</li>
                <li>✓ تواصل معنا على واتساب لأي استفسار</li>
                <li>✓ ابدأ رحلتك نحو جسم أفضل اليوم!</li>
              </ul>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <main className="mx-auto max-w-xl p-8 text-center">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mx-auto mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-64 mx-auto"></div>
        </div>
      </main>
    }>
      <SuccessContent />
    </Suspense>
  );
}

