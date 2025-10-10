"use client";

import { useEffect, useState } from "react";

export default function Page() {
  const [error, setError] = useState<string | null>(null);
  const [debugLogs, setDebugLogs] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [paymentPopup, setPaymentPopup] = useState<Window | null>(null);

  // Helper function to add debug log
  const addDebugLog = (message: string, data?: any) => {
    const timestamp = new Date().toLocaleTimeString('ar-SA');
    const logMessage = data 
      ? `[${timestamp}] ${message}\n${JSON.stringify(data, null, 2)}`
      : `[${timestamp}] ${message}`;
    console.log(logMessage);
    setDebugLogs(prev => [...prev, logMessage]);
  };

  // Monitor popup for completion
  useEffect(() => {
    if (!paymentPopup) return;

    const checkPopup = setInterval(() => {
      if (paymentPopup.closed) {
        clearInterval(checkPopup);
        addDebugLog("🔄 تم إغلاق نافذة الدفع");
        setPaymentPopup(null);
        setIsLoading(false);
        // Check URL parameters to see if payment succeeded
        // (MyFatoorah will redirect back to our success page)
      }
    }, 500);

    return () => clearInterval(checkPopup);
  }, [paymentPopup]);

  // Handle payment button click
  const handlePayment = async () => {
    setError(null);
    setIsLoading(true);
    addDebugLog("💳 بدء عملية الدفع...");

    try {
      addDebugLog("🔄 استدعاء API لإنشاء فاتورة الدفع...");
      
      // Call ExecutePayment directly (no session needed for redirect method)
      const r = await fetch("/api/mf/create-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const data = await r.json();
      addDebugLog("📥 استجابة API", { status: r.status, data });

      if (data.error) {
        addDebugLog("❌ خطأ في إنشاء الفاتورة", data);
        setError(`حدث خطأ: ${data.details || data.error}`);
        setIsLoading(false);
        return;
      }

      if (data.paymentUrl) {
        addDebugLog("✅ تم الحصول على رابط الدفع", {
          paymentUrl: data.paymentUrl.substring(0, 50) + "...",
          invoiceId: data.invoiceId
        });

        // Open payment in popup
        const width = 600;
        const height = 700;
        const left = (window.screen.width - width) / 2;
        const top = (window.screen.height - height) / 2;
        
        const popup = window.open(
          data.paymentUrl,
          'MyFatoorahPayment',
          `width=${width},height=${height},left=${left},top=${top},toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=yes`
        );

        if (popup) {
          addDebugLog("✅ تم فتح نافذة الدفع المنبثقة");
          setPaymentPopup(popup);
          popup.focus();
        } else {
          addDebugLog("⚠️ تم حظر النافذة المنبثقة، إعادة التوجيه...");
          // Popup was blocked, redirect instead
          window.location.href = data.paymentUrl;
        }
      } else {
        addDebugLog("❌ لم يتم الحصول على رابط الدفع", data);
        setError("تعذر الحصول على رابط الدفع");
        setIsLoading(false);
      }
    } catch (e: any) {
      addDebugLog("❌ خطأ في معالجة الدفع", {
        message: e.message,
        stack: e.stack
      });
      setError(`حدث خطأ: ${e.message}`);
      setIsLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-semibold mb-2">Vega Power — برنامج PDF</h1>
      <p className="mb-4">برنامج تدريبي شامل للحصول على جسم قوي وصحي. بعد الدفع ستظهر صفحة النجاح مع زر لطلب البرنامج عبر واتساب.</p>

      {/* Product Card */}
      <div className="border rounded-xl p-6 bg-gradient-to-br from-purple-50 to-pink-50 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold mb-2">برنامج Vega Power</h2>
            <p className="text-gray-700 text-sm mb-3">برنامج تدريبي متكامل PDF</p>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>✅ خطة تدريب كاملة</li>
              <li>✅ نظام غذائي مُفصّل</li>
              <li>✅ تمارين مصورة</li>
              <li>✅ دعم فني عبر واتساب</li>
            </ul>
          </div>
          <div className="text-left">
            <div className="text-3xl font-bold text-purple-600">179</div>
            <div className="text-sm text-gray-600">ريال سعودي</div>
          </div>
        </div>

        <button
          onClick={handlePayment}
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              جاري المعالجة...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <span>ادفع الآن 179 ريال</span>
              <span>💳</span>
            </span>
          )}
        </button>

        <p className="text-xs text-center text-gray-500 mt-3">
          🔒 دفع آمن عبر MyFatoorah | جميع وسائل الدفع متاحة
        </p>
        <p className="text-xs text-center text-gray-500 mt-1">
          💳 Visa • Mastercard • Mada | 🍎 Apple Pay | 📱 STC Pay | 🌐 Google Pay
        </p>
      </div>

      {error && (
        <div className="mt-4 p-3 rounded bg-red-50 text-red-700 whitespace-pre-wrap text-xs">
          <strong className="block mb-2 text-sm">❌ خطأ في الدفع:</strong>
          {error}
        </div>
      )}

      {/* Debug Panel - Always visible on mobile */}
      <div className="mt-6 p-4 bg-gray-100 rounded-lg border border-gray-300">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-sm">🔍 سجل التشخيص (Debug Logs)</h3>
          <button 
            onClick={() => setDebugLogs([])}
            className="text-xs px-2 py-1 bg-red-500 text-white rounded"
          >
            مسح
          </button>
        </div>
        
        <div className="bg-white p-3 rounded border border-gray-200 max-h-96 overflow-y-auto">
          {debugLogs.length === 0 ? (
            <p className="text-gray-400 text-xs">لا توجد سجلات بعد...</p>
          ) : (
            <div className="space-y-2">
              {debugLogs.map((log, index) => (
                <div 
                  key={index} 
                  className="text-xs font-mono bg-gray-50 p-2 rounded border border-gray-200 whitespace-pre-wrap break-words"
                >
                  {log}
                </div>
              ))}
            </div>
          )}
        </div>
        
        <p className="text-xs text-gray-500 mt-2">
          📱 هذا السجل يساعد في تحديد المشكلة. التقط لقطة شاشة وأرسلها للدعم الفني.
        </p>
      </div>
    </main>
  );
}

