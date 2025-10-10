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
        window.myfatoorah?.init({
          sessionId: data.sessionId,
          countryCode: data.countryCode,
          currencyCode: data.currencyCode,
          amount: data.price,
          containerId: "embedded-payment",
          // Pick the methods you plan to enable in your MF account:
          paymentOptions: ["Card", "ApplePay", "GooglePay", "STCPay"],
          callback: paymentCallback,
        });
      } catch (e: any) {
        console.error("Initiate error:", e);
        setError(`حدث خطأ أثناء تهيئة الدفع: ${e.message}`);
      }
    })();
  }, [isReady]);

  async function paymentCallback(resp: any) {
    if (!resp?.isSuccess || !session) return;
    try {
      const r = await fetch("/api/mf/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.sessionId, amount: session.price }),
      });
      const data = await r.json();
      if (data.paymentUrl) {
        const frame = document.getElementById("mf-otp-frame") as HTMLIFrameElement | null;
        if (frame) frame.src = data.paymentUrl;
        else window.location.href = data.paymentUrl;
      } else {
        setError("تعذر بدء الدفع. حاولي مرة أخرى.");
      }
    } catch {
      setError("تعذر الاتصال بالخادم. حاولي مرة أخرى.");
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

