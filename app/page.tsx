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

  // 1) Load MyFatoorah session.js for KSA
  useEffect(() => {
    const s = document.createElement("script");
    s.src = "https://sa.myfatoorah.com/payment/v1/session.js";
    s.onload = () => setReady(true);
    s.onerror = () => setError("فشل تحميل بوابة الدفع. جرّبي تحديث الصفحة.");
    document.body.appendChild(s);
  }, []);

  // 2) Initiate session from backend and init widget
  useEffect(() => {
    if (!isReady) return;
    (async () => {
      try {
        const r = await fetch("/api/mf/initiate", { method: "POST" });
        const data = await r.json();
        
        // Check if there's an error response
        if (!r.ok || data.error) {
          console.error("API Error:", data);
          setError(`حدث خطأ أثناء تهيئة الدفع: ${data.details || data.error || "Unknown error"}`);
          return;
        }
        
        setSession(data);
        
        // Initialize MyFatoorah embedded payment with proper config
        const config = {
          sessionId: data.sessionId,
          countryCode: data.countryCode,
          currencyCode: data.currencyCode,
          amount: data.price,
          containerId: "embedded-payment",
          callback: paymentCallback,
          paymentOptions: ["Card", "ApplePay", "GooglePay", "STCPay"],
          supportedNetworks: ["visa", "masterCard", "mada", "amex"],
          language: "ar", // Arabic language
          settings: {
            applePay: {
              style: {
                frameHeight: "50px",
                frameWidth: "100%",
                button: {
                  height: "40px",
                  type: "pay", // ["plain", "buy", "pay", "checkout", "continue", "book", "donate", "subscribe", "reload", "add", "topup", "order", "rent", "support", "contribute", "setup", "tip"]
                  borderRadius: "8px"
                }
              },
              sessionStarted: (data: any) => {
                console.log("Apple Pay Session Started:", data);
              },
              sessionCanceled: () => {
                console.log("Apple Pay Session Canceled by user");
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
        
        console.log("Initializing MyFatoorah with config:", config);
        window.myfatoorah?.init(config);
      } catch (e: any) {
        console.error("Initiate error:", e);
        setError(`حدث خطأ أثناء تهيئة الدفع: ${e.message}`);
      }
    })();
  }, [isReady]);

  async function paymentCallback(response: any) {
    console.log("Payment callback received:", response);
    
    // Handle failed payment
    if (!response?.isSuccess) {
      console.error("Payment failed:", response);
      setError("فشلت عملية الدفع. يرجى المحاولة مرة أخرى.");
      return;
    }

    // Log payment type for debugging
    console.log(`Payment successful via ${response.paymentType}`);
    
    try {
      // Call backend to execute payment with the session ID from the response
      const r = await fetch("/api/mf/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          sessionId: response.sessionId, // Use sessionId from callback response
          amount: session?.price || 179 
        }),
      });
      
      const data = await r.json();
      
      if (data.error) {
        console.error("Execute payment error:", data);
        setError(`تعذر إكمال الدفع: ${data.details || data.error}`);
        return;
      }
      
      if (data.paymentUrl) {
        console.log("Redirecting to payment URL:", data.paymentUrl);
        // Open payment URL in iframe or redirect
        const frame = document.getElementById("mf-otp-frame") as HTMLIFrameElement | null;
        if (frame) {
          frame.src = data.paymentUrl;
        } else {
          window.location.href = data.paymentUrl;
        }
      } else {
        setError("تعذر بدء الدفع. حاولي مرة أخرى.");
      }
    } catch (e: any) {
      console.error("Payment execution error:", e);
      setError(`تعذر الاتصال بالخادم: ${e.message}`);
    }
  }

  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-semibold mb-2">Vega Power — برنامج PDF</h1>
      <p className="mb-4">دفع آمن من نفس الصفحة. بعد الدفع ستظهر صفحة النجاح مع زر لطلب البرنامج عبر واتساب.</p>

      <div id="embedded-payment" className="border rounded-lg p-4" />

      <iframe id="mf-otp-frame" className="w-full h-[520px] mt-4 border rounded-lg" />

      {error && <div className="mt-4 p-3 rounded bg-red-50 text-red-700">{error}</div>}
    </main>
  );
}

