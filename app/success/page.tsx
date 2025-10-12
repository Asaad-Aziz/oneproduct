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

  const waText = encodeURIComponent(`ارسل_لي_البرنامج رقم الطلب: ${orderId}`);
  const waUrl  = `https://wa.me/9665XXXXXXXX?text=${waText}`; // TODO: put your WhatsApp phone in E.164

  // Send email on success
  useEffect(() => {
    if (!error && !emailSent && !emailSending) {
      sendOrderEmail();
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

  return (
    <main className="mx-auto max-w-xl p-8 text-center">
      <h1 className="text-2xl font-semibold mb-2">
        {error ? "فشل الدفع ❌" : "تم الدفع بنجاح ✅"}
      </h1>
      <p className="mb-6">
        {error ? "حدث خطأ أثناء عملية الدفع. يرجى المحاولة مرة أخرى." : "اضغطي الزر لطلب استلام البرنامج عبر واتساب."}
      </p>
      {!error && (
        <>
          <div className="mb-4 text-sm text-gray-600">
            رقم الطلب: <span className="font-semibold">{orderId}</span>
          </div>
          {emailSent && (
            <div className="mb-4 text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg p-3">
              ✅ تم إرسال تأكيد الطلب إلى بريدك الإلكتروني
            </div>
          )}
          <a href={waUrl} className="inline-block rounded-xl px-5 py-3 bg-green-600 text-white hover:bg-green-700 transition">
            اطلب البرنامج على واتساب 📱
          </a>
        </>
      )}
      <p className="mt-4 text-sm opacity-70">لأي مساعدة، تواصلي معنا عبر واتساب أو الإيميل.</p>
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

