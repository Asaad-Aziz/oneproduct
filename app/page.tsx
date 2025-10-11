"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

// Declare Tamara widget types
declare global {
  interface Window {
    TamaraWidgetV2?: any;
  }
}

export default function Page() {
  const [error, setError] = useState<string | null>(null);
  const [debugLogs, setDebugLogs] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [paymentPopup, setPaymentPopup] = useState<Window | null>(null);
  const [timeLeft, setTimeLeft] = useState({ hours: 23, minutes: 59, seconds: 59 });
  const [tamaraWidgetLoaded, setTamaraWidgetLoaded] = useState(false);
  
  // Customer information for Tabby and Tamara
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<'SA' | 'KW' | 'AE' | 'QA'>('SA');
  
  // Country configurations
  const countryConfig = {
    SA: { currency: 'SAR', symbol: 'ر.س', name: 'السعودية', flag: '🇸🇦', code: '+966', price: 110 },
    KW: { currency: 'KWD', symbol: 'د.ك', name: 'الكويت', flag: '🇰🇼', code: '+965', price: 35 },
    AE: { currency: 'AED', symbol: 'د.إ', name: 'الإمارات', flag: '🇦🇪', code: '+971', price: 110 },
    QA: { currency: 'QAR', symbol: 'ر.ق', name: 'قطر', flag: '🇶🇦', code: '+974', price: 110 },
  };
  
  const currentConfig = countryConfig[selectedCountry];
  const PRODUCT_PRICE = currentConfig.price;
  const TAMARA_MIN_AMOUNT = 100; // Will be in local currency
  // Tamara is now enabled with live production token
  const isTamaraAvailable = PRODUCT_PRICE >= TAMARA_MIN_AMOUNT;
  // Tabby is available for Saudi Arabia, Kuwait, and UAE
  const isTabbyAvailable = selectedCountry === 'SA' || selectedCountry === 'KW' || selectedCountry === 'AE';
  
  // Tamara Public Key (from env or hardcoded for production)
  const TAMARA_PUBLIC_KEY = "2ed370b2-a630-4f0e-93a5-69a0ff82c32d";

  // Helper function to add debug log
  const addDebugLog = (message: string, data?: any) => {
    const timestamp = new Date().toLocaleTimeString('ar-SA');
    const logMessage = data 
      ? `[${timestamp}] ${message}\n${JSON.stringify(data, null, 2)}`
      : `[${timestamp}] ${message}`;
    console.log(logMessage);
    setDebugLogs(prev => [...prev, logMessage]);
  };

  // Load Tamara Widget Script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://cdn.tamara.co/widget-v2/tamara-widget.js';
    script.async = true;
    script.onload = () => {
      console.log('[Tamara Widget] Script loaded');
      setTamaraWidgetLoaded(true);
    };
    script.onerror = () => {
      console.error('[Tamara Widget] Failed to load script');
    };
    document.body.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  // Initialize Tamara Widget when loaded
  useEffect(() => {
    if (tamaraWidgetLoaded && window.TamaraWidgetV2 && isTamaraAvailable) {
      console.log('[Tamara Widget] Initializing with config:', {
        lang: 'ar',
        country: 'SA',
        publicKey: TAMARA_PUBLIC_KEY.substring(0, 20) + '...',
        amount: PRODUCT_PRICE
      });
      
      try {
        // Initialize widget
        window.TamaraWidgetV2.init({
          lang: 'ar',
          country: 'SA',
          publicKey: TAMARA_PUBLIC_KEY,
        });
        
        console.log('[Tamara Widget] Init successful, rendering...');
        
        // Render widget with a slight delay to ensure DOM is ready
        setTimeout(() => {
          try {
            window.TamaraWidgetV2.render({
              type: 'summary',
              amount: PRODUCT_PRICE,
              currency: 'SAR',
              containerSelector: '#tamara-checkout-widget',
              widgetType: 'single-checkout',
            });
            console.log('[Tamara Widget] Render successful');
          } catch (renderError) {
            console.error('[Tamara Widget] Render error:', renderError);
          }
        }, 100);
        
      } catch (error) {
        console.error('[Tamara Widget] Init error:', error);
      }
    } else {
      console.log('[Tamara Widget] Waiting...', {
        scriptLoaded: tamaraWidgetLoaded,
        widgetAvailable: !!window.TamaraWidgetV2,
        priceOk: isTamaraAvailable
      });
    }
  }, [tamaraWidgetLoaded, isTamaraAvailable, PRODUCT_PRICE]);

  // Countdown timer for FOMO
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 23, minutes: 59, seconds: 59 }; // Reset
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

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
  const handlePayment = async (method: 'myfatoorah' | 'tamara' | 'tabby') => {
    setError(null);
    
    // Validate customer info for Tabby and Tamara
    if (method === 'tamara' || method === 'tabby') {
      if (!customerName.trim()) {
        setError("يرجى إدخال الاسم الكامل");
        return;
      }
      if (!customerPhone.trim() || customerPhone.length < 9) {
        setError("يرجى إدخال رقم جوال صحيح (9 أرقام)");
        return;
      }
      if (!customerEmail.trim() || !customerEmail.includes('@')) {
        setError("يرجى إدخال بريد إلكتروني صحيح");
        return;
      }
    }
    
    setIsLoading(true);
    const methodName = method === 'tamara' ? 'Tamara' : method === 'tabby' ? 'Tabby' : 'MyFatoorah';
    addDebugLog(`💳 بدء عملية الدفع عبر ${methodName}...`);

    try {
      const apiEndpoint = method === 'tamara' ? '/api/tamara/checkout' : 
                          method === 'tabby' ? '/api/tabby/checkout' : 
                          '/api/mf/create-invoice';
      addDebugLog(`🔄 استدعاء ${apiEndpoint}...`);
      
      // Prepare request body with customer data for Tabby/Tamara
      const requestBody = (method === 'tamara' || method === 'tabby') ? {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim(),
        country: selectedCountry,
        currency: currentConfig.currency,
        amount: PRODUCT_PRICE,
      } : {};
      
      const r = await fetch(apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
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
          orderId: data.orderId || data.invoiceId
        });

        // Open payment in popup
        const width = 600;
        const height = 700;
        const left = (window.screen.width - width) / 2;
        const top = (window.screen.height - height) / 2;
        
        const popupName = method === 'tamara' ? 'TamaraPayment' : 
                          method === 'tabby' ? 'TabbyPayment' : 
                          'MyFatoorahPayment';
        const popup = window.open(
          data.paymentUrl,
          popupName,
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

  const reviews = [
    { name: "سارة أحمد", rating: 5, text: "برنامج رائع! نتائج ملحوظة في أسبوعين فقط", date: "منذ 3 أيام" },
    { name: "منى خالد", rating: 5, text: "التمارين واضحة والنظام الغذائي سهل التطبيق. أنصح به", date: "منذ 5 أيام" },
    { name: "ريم عبدالله", rating: 5, text: "أفضل استثمار! الدعم عبر واتساب ممتاز", date: "منذ أسبوع" },
    { name: "نورة محمد", rating: 5, text: "خسرت 4 كيلو في شهر. شكراً فيغا باور", date: "منذ أسبوعين" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Pink October Sale Banner */}
      <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white py-3 px-4">
        <div className="mx-auto max-w-6xl flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎀</span>
            <div>
              <p className="font-semibold text-sm md:text-base">عرض أكتوبر الوردي</p>
              <p className="text-xs text-pink-100">خصم خاص لفترة محدودة</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-pink-100">ينتهي خلال:</span>
            <div className="flex gap-2">
              <div className="bg-white/20 backdrop-blur-sm rounded px-2 py-1 min-w-[40px] text-center">
                <div className="font-bold">{String(timeLeft.hours).padStart(2, '0')}</div>
                <div className="text-[10px] text-pink-100">ساعة</div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded px-2 py-1 min-w-[40px] text-center">
                <div className="font-bold">{String(timeLeft.minutes).padStart(2, '0')}</div>
                <div className="text-[10px] text-pink-100">دقيقة</div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded px-2 py-1 min-w-[40px] text-center">
                <div className="font-bold">{String(timeLeft.seconds).padStart(2, '0')}</div>
                <div className="text-[10px] text-pink-100">ثانية</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            VEGA POWER
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-4 md:p-8 mt-8">
        {/* Main Product Card */}
        <div className="bg-white rounded-lg shadow-sm p-8 md:p-12 mb-8 border-t-4 border-pink-500">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-50 to-rose-50 border border-pink-200 text-pink-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
                <span>🎀</span>
                <span>عرض أكتوبر الوردي</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">برنامج التدريب الشامل</h2>
              <p className="text-xl text-gray-600">برنامج احترافي لتحويل الجسم وبناء نمط حياة صحي</p>
            </div>

            {/* Features Grid */}
            <div className="grid md:grid-cols-2 gap-6 mb-12">
              <div className="flex items-start gap-4 p-5 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">خطة تدريب كاملة</h3>
                  <p className="text-sm text-gray-600">8 أسابيع من التمارين المُصممة خصيصاً</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-5 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">نظام غذائي مُفصّل</h3>
                  <p className="text-sm text-gray-600">وجبات صحية ولذيذة مع حساب السعرات</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-5 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">تمارين مصورة</h3>
                  <p className="text-sm text-gray-600">شرح تفصيلي بالصور لكل تمرين</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-5 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">دعم مباشر</h3>
                  <p className="text-sm text-gray-600">متابعة يومية عبر واتساب</p>
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-gradient-to-br from-pink-50 to-rose-50 border border-pink-200 rounded-lg p-8 mb-8">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">سعر أكتوبر الخاص</p>
                <div className="flex items-center justify-center gap-3 mb-4">
                  <p className="text-2xl font-medium text-gray-400 line-through">{Math.round(PRODUCT_PRICE * 1.4)} {currentConfig.symbol}</p>
                  <div className="bg-pink-500 text-white text-xs font-semibold px-2 py-1 rounded">
                    خصم 30%
                  </div>
                </div>
                <p className="text-5xl font-bold text-pink-600 mb-6">{PRODUCT_PRICE} {currentConfig.symbol}</p>
                <p className="text-sm text-gray-600">دفع لمرة واحدة • وصول مدى الحياة</p>
              </div>
            </div>

            {/* Country/Currency Selector */}
            <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
              <h3 className="text-base font-semibold text-gray-900 mb-4 text-center">
                اختر بلدك
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {(Object.keys(countryConfig) as Array<keyof typeof countryConfig>).map((country) => (
                  <button
                    key={country}
                    onClick={() => setSelectedCountry(country)}
                    className={`p-4 rounded-lg border transition-all ${
                      selectedCountry === country
                        ? 'border-gray-900 bg-gray-50'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="text-2xl mb-2">{countryConfig[country].flag}</div>
                    <div className="font-medium text-sm text-gray-900">{countryConfig[country].name}</div>
                    <div className="text-xs text-gray-500">{countryConfig[country].currency}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Customer Information Form */}
            <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
              <h3 className="text-base font-semibold text-gray-900 mb-4 text-center">
                معلومات الاتصال
              </h3>
              <div className="space-y-4">
                {/* Name Field */}
                <div>
                  <label htmlFor="customerName" className="block text-sm font-medium text-gray-700 mb-2">
                    الاسم الكامل
                  </label>
                  <input
                    type="text"
                    id="customerName"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="أدخل اسمك الكامل"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-gray-900 focus:ring-1 focus:ring-gray-900 focus:outline-none text-right"
                    dir="rtl"
                  />
                </div>

                {/* Phone Field */}
                <div>
                  <label htmlFor="customerPhone" className="block text-sm font-medium text-gray-700 mb-2">
                    رقم الجوال
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      id="customerPhone"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="5xxxxxxxx"
                      maxLength={9}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-gray-900 focus:ring-1 focus:ring-gray-900 focus:outline-none text-right"
                      dir="ltr"
                    />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                      {currentConfig.code}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 text-right">9 أرقام بدون رمز البلد</p>
                </div>

                {/* Email Field */}
                <div>
                  <label htmlFor="customerEmail" className="block text-sm font-medium text-gray-700 mb-2">
                    البريد الإلكتروني
                  </label>
                  <input
                    type="email"
                    id="customerEmail"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="example@email.com"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-gray-900 focus:ring-1 focus:ring-gray-900 focus:outline-none text-left"
                    dir="ltr"
                  />
                </div>
              </div>
              
              <p className="text-xs text-gray-500 mt-4 text-center">
                مطلوبة للدفع بالتقسيط
              </p>
            </div>

            {/* Payment Options */}
            <div className="space-y-4 mb-6">
              <h3 className="text-base font-semibold text-gray-900 mb-4 text-center">
                طرق الدفع
              </h3>
              
              {/* Tamara Official Widget */}
              {isTamaraAvailable ? (
                <div 
                  id="tamara-checkout-widget"
                  onClick={() => handlePayment('tamara')}
                  className="w-full cursor-pointer transition-all rounded-lg overflow-hidden bg-white border border-gray-300 p-5 hover:border-gray-400"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1 text-right">
                      <div className="text-base font-semibold text-gray-900 mb-1">
                        قسّط على 4 دفعات × {Math.round(PRODUCT_PRICE / 4)} {currentConfig.symbol}
                      </div>
                      <div className="text-sm text-gray-600">
                        بدون فوائد • متوافق مع الشريعة
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <Image 
                        src="/tamara-logo.svg" 
                        alt="Tamara" 
                        width={80} 
                        height={25}
                        className="object-contain"
                        priority
                      />
                    </div>
                  </div>
                </div>
              ) : null}
              
              {/* Tabby */}
              {isTabbyAvailable && (
                <div 
                  onClick={() => handlePayment('tabby')}
                  className="w-full cursor-pointer transition-all rounded-lg overflow-hidden bg-white border border-gray-300 p-5 hover:border-gray-400"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1 text-right">
                      <div className="text-base font-semibold text-gray-900 mb-1">
                        قسّط على 4 دفعات × {Math.round(PRODUCT_PRICE / 4)} {currentConfig.symbol}
                      </div>
                      <div className="text-sm text-gray-600">
                        بدون فوائد • بدون رسوم مخفية
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <Image 
                        src="/tabby-badge.png" 
                        alt="Tabby" 
                        width={80} 
                        height={25}
                        className="object-contain"
                        priority
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* MyFatoorah - Pay Now */}
              <button
                onClick={() => handlePayment('myfatoorah')}
                disabled={isLoading}
                className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-4 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-base"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    جاري المعالجة
                  </span>
                ) : (
                  `ادفع الآن - ${PRODUCT_PRICE} ${currentConfig.symbol}`
                )}
              </button>
            </div>

            <div className="text-center space-y-3 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-center gap-6 text-xs text-gray-500 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span>15 شخص يشاهدون الآن</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-pink-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                  <span>العرض ينتهي قريباً</span>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                دفع آمن ومشفر
              </p>
              <p className="text-xs text-gray-500">
                Visa • Mastercard • Mada • Apple Pay
              </p>
              <p className="text-sm text-gray-900 font-medium">
                استلام فوري عبر واتساب
              </p>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
          <h3 className="text-2xl font-bold text-center text-gray-900 mb-8">
            آراء العملاء
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            {reviews.map((review, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-5">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-700 font-semibold flex-shrink-0">
                    {review.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{review.name}</h4>
                    <div className="flex gap-1 mt-1">
                      {[...Array(review.rating)].map((_, i) => (
                        <svg key={i} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">{review.date}</span>
                </div>
                <p className="text-gray-700 text-sm leading-relaxed">{review.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-300 rounded-lg p-4 mb-6">
            <strong className="block mb-2 text-red-700">خطأ في الدفع</strong>
            <p className="text-red-600 text-sm whitespace-pre-wrap">{error}</p>
          </div>
        )}

        {/* Debug Panel - Collapsible */}
        <details className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
          <summary className="cursor-pointer font-medium text-sm text-gray-700">
            سجل التشخيص
          </summary>
          <div className="mt-4">
            <button 
              onClick={() => setDebugLogs([])}
              className="text-xs px-3 py-1.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 mb-3"
            >
              مسح
            </button>
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 max-h-64 overflow-y-auto">
              {debugLogs.length === 0 ? (
                <p className="text-gray-500 text-xs">لا توجد سجلات</p>
              ) : (
                <div className="space-y-2">
                  {debugLogs.map((log, index) => (
                    <div 
                      key={index} 
                      className="text-xs font-mono bg-white p-2 rounded border border-gray-200 whitespace-pre-wrap break-words"
                    >
                      {log}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </details>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-12 mt-16">
        <div className="mx-auto max-w-6xl px-4">
          {/* Logo */}
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">VEGA POWER</h2>
          </div>

          {/* Disclaimers */}
          <div className="text-center space-y-6 text-sm max-w-3xl mx-auto">
            <div className="border border-gray-200 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-3">سياسة الاسترجاع</h3>
              <p className="text-gray-600 leading-relaxed">
                نظراً لطبيعة المنتج الرقمي، لا يمكن استرجاع المبلغ بعد إرسال البرنامج. 
                يرجى التأكد من رغبتك في الشراء قبل إتمام عملية الدفع.
              </p>
            </div>

            <div className="border border-gray-200 rounded-lg p-6">
              <p className="text-gray-600">
                للاستفسارات والدعم: تواصل معنا عبر واتساب
              </p>
            </div>

            <div className="text-xs text-gray-500 pt-6 border-t border-gray-200">
              <p>© 2024 Vega Power. جميع الحقوق محفوظة</p>
              <p className="mt-2">دفع آمن عبر MyFatoorah</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

