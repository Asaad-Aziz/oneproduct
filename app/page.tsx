"use client";

import { useEffect, useState } from "react";

declare global {
  interface Window {
    myfatoorah?: any;
  }
}

export default function Page() {
  const [isReady, setReady] = useState(false);
  const [session, setSession] = useState<{ sessionId: string; countryCode: string; currencyCode: string; price: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [debugLogs, setDebugLogs] = useState<string[]>([]);

  // Helper function to add debug log
  const addDebugLog = (message: string, data?: any) => {
    const timestamp = new Date().toLocaleTimeString('ar-SA');
    const logMessage = data 
      ? `[${timestamp}] ${message}\n${JSON.stringify(data, null, 2)}`
      : `[${timestamp}] ${message}`;
    console.log(logMessage);
    setDebugLogs(prev => [...prev, logMessage]);
  };

  // 1) Load MyFatoorah session.js for KSA
  useEffect(() => {
    addDebugLog("بدء تحميل MyFatoorah script...");
    const s = document.createElement("script");
    s.src = "https://sa.myfatoorah.com/payment/v1/session.js";
    s.onload = () => {
      addDebugLog("✅ تم تحميل MyFatoorah script بنجاح");
      setReady(true);
    };
    s.onerror = () => {
      addDebugLog("❌ فشل تحميل MyFatoorah script");
      setError("فشل تحميل بوابة الدفع. جرّبي تحديث الصفحة.");
    };
    document.body.appendChild(s);
  }, []);

  // 2) Initiate session from backend and init widget
  useEffect(() => {
    if (!isReady) return;
    (async () => {
      try {
        addDebugLog("🔄 استدعاء API لتهيئة الجلسة...");
        const r = await fetch("/api/mf/initiate", { method: "POST" });
        const data = await r.json();
        
        addDebugLog("📥 استجابة API", { status: r.status, data });
        
        // Check if there's an error response
        if (!r.ok || data.error) {
          addDebugLog("❌ خطأ في استجابة API", data);
          setError(`حدث خطأ أثناء تهيئة الدفع: ${data.details || data.error || "Unknown error"}`);
          return;
        }
        
        setSession(data);
        addDebugLog("✅ تم الحصول على معلومات الجلسة بنجاح", {
          sessionId: data.sessionId?.substring(0, 20) + "...",
          price: data.price,
          currency: data.currencyCode
        });
        
        // Initialize MyFatoorah embedded payment with proper config
        const config = {
          sessionId: data.sessionId,
          countryCode: data.countryCode,
          currencyCode: data.currencyCode,
          amount: data.price,
          containerId: "embedded-payment",
          callback: paymentCallback,
          paymentOptions: ["Card", "GooglePay", "STCPay"], // Removed ApplePay temporarily until domain is verified
          supportedNetworks: ["visa", "masterCard", "mada", "amex"],
          language: "ar", // Arabic language
          settings: {
            applePay: {
              style: {
                frameHeight: "50px",
                frameWidth: "100%",
                button: {
                  height: "40px",
                  type: "pay",
                  borderRadius: "8px"
                }
              },
              sessionStarted: (apData: any) => {
                addDebugLog("🍎 Apple Pay: بدء الجلسة", apData);
              },
              sessionCanceled: () => {
                addDebugLog("🍎 Apple Pay: تم إلغاء الجلسة من قبل المستخدم");
                setError("تم إلغاء الدفع عبر Apple Pay");
              },
            },
            googlePay: {
              style: {
                frameHeight: "70px",
                frameWidth: "100%",
                button: {
                  height: "40px",
                  type: "pay",
                  borderRadius: "8px",
                  color: "black",
                  language: "ar"
                }
              }
            }
          }
        };
        
        addDebugLog("🎨 تهيئة واجهة الدفع...", {
          containerId: config.containerId,
          paymentOptions: config.paymentOptions,
          amount: config.amount
        });
        window.myfatoorah?.init(config);
        addDebugLog("✅ تمت تهيئة واجهة الدفع بنجاح");
      } catch (e: any) {
        addDebugLog("❌ خطأ في التهيئة", { message: e.message, stack: e.stack });
        setError(`حدث خطأ أثناء تهيئة الدفع: ${e.message}`);
      }
    })();
  }, [isReady]);

  async function paymentCallback(response: any) {
    addDebugLog("💳 استلام استجابة الدفع", {
      isSuccess: response?.isSuccess,
      paymentType: response?.paymentType,
      sessionId: response?.sessionId?.substring(0, 20) + "...",
      fullResponse: response
    });
    
    // Handle failed payment
    if (!response?.isSuccess) {
      addDebugLog("❌ فشل الدفع", {
        response,
        errorMessage: response?.error || response?.message || "No error message provided"
      });
      setError(`فشلت عملية الدفع. التفاصيل: ${JSON.stringify(response, null, 2)}`);
      return;
    }

    // Log payment type for debugging
    addDebugLog(`✅ نجح الدفع عبر ${response.paymentType}`, {
      sessionId: response.sessionId?.substring(0, 20) + "...",
      card: response.card
    });
    
    try {
      const executePayload = { 
        sessionId: response.sessionId,
        amount: session?.price || 179 
      };
      
      addDebugLog("🔄 استدعاء ExecutePayment API...", executePayload);
      
      // Call backend to execute payment with the session ID from the response
      const r = await fetch("/api/mf/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(executePayload),
      });
      
      const data = await r.json();
      addDebugLog("📥 استجابة ExecutePayment", { status: r.status, data });
      
      if (data.error) {
        addDebugLog("❌ خطأ في ExecutePayment", data);
        setError(`تعذر إكمال الدفع: ${data.details || data.error}\n\nالتفاصيل الكاملة: ${JSON.stringify(data, null, 2)}`);
        return;
      }
      
      if (data.paymentUrl) {
        addDebugLog("🔗 تم الحصول على رابط الدفع", {
          paymentUrl: data.paymentUrl.substring(0, 50) + "...",
          invoiceId: data.invoiceId
        });
        
        // Open payment URL in iframe or redirect
        const frame = document.getElementById("mf-otp-frame") as HTMLIFrameElement | null;
        if (frame) {
          addDebugLog("📱 فتح صفحة التحقق في iframe");
          frame.src = data.paymentUrl;
        } else {
          addDebugLog("🔄 إعادة التوجيه إلى صفحة التحقق");
          window.location.href = data.paymentUrl;
        }
      } else {
        addDebugLog("❌ لم يتم الحصول على paymentUrl", data);
        setError(`تعذر بدء الدفع. الاستجابة: ${JSON.stringify(data, null, 2)}`);
      }
    } catch (e: any) {
      addDebugLog("❌ استثناء في معالجة الدفع", {
        message: e.message,
        stack: e.stack,
        error: e
      });
      setError(`تعذر الاتصال بالخادم: ${e.message}\n\nالتفاصيل: ${e.stack}`);
    }
  }

  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-semibold mb-2">Vega Power — برنامج PDF</h1>
      <p className="mb-4">دفع آمن من نفس الصفحة. بعد الدفع ستظهر صفحة النجاح مع زر لطلب البرنامج عبر واتساب.</p>

      <div id="embedded-payment" className="border rounded-lg p-4" />

      <iframe id="mf-otp-frame" className="w-full h-[520px] mt-4 border rounded-lg" />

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

