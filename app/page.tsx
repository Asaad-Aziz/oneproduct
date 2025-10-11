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
    { name: "سارة أحمد", rating: 5, text: "برنامج رائع! نتائج ملحوظة في أسبوعين فقط 💪", date: "منذ 3 أيام" },
    { name: "منى خالد", rating: 5, text: "التمارين واضحة والنظام الغذائي سهل التطبيق. أنصح به!", date: "منذ 5 أيام" },
    { name: "ريم عبدالله", rating: 5, text: "أفضل استثمار! الدعم عبر واتساب ممتاز", date: "منذ أسبوع" },
    { name: "نورة محمد", rating: 5, text: "خسرت 4 كيلو في شهر! شكراً فيغا باور ❤️", date: "منذ أسبوعين" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100">
      {/* Logo */}
      <div className="text-center pt-6 pb-4">
        <div className="inline-block">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
            VEGA POWER
          </h1>
          <div className="h-1 bg-gradient-to-r from-pink-600 to-rose-600 rounded-full mt-1"></div>
        </div>
      </div>

      {/* October Sale Banner */}
      <div className="bg-gradient-to-r from-pink-600 to-rose-600 text-white py-3 px-4 text-center animate-pulse">
        <p className="font-bold text-lg">🎉 عرض أكتوبر الحصري! خصم 39% لفترة محدودة 🎉</p>
      </div>

      <main className="mx-auto max-w-4xl p-4 md:p-6">
        {/* Countdown Timer */}
        <div className="bg-white rounded-2xl shadow-2xl p-6 mb-6 border-4 border-pink-500">
          <h2 className="text-center text-xl font-bold text-gray-800 mb-4">⏰ العرض ينتهي خلال:</h2>
          <div className="flex justify-center gap-4 text-center">
            <div className="bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-xl p-4 min-w-[80px]">
              <div className="text-3xl font-bold">{String(timeLeft.hours).padStart(2, '0')}</div>
              <div className="text-sm">ساعة</div>
            </div>
            <div className="bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-xl p-4 min-w-[80px]">
              <div className="text-3xl font-bold">{String(timeLeft.minutes).padStart(2, '0')}</div>
              <div className="text-sm">دقيقة</div>
            </div>
            <div className="bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-xl p-4 min-w-[80px]">
              <div className="text-3xl font-bold">{String(timeLeft.seconds).padStart(2, '0')}</div>
              <div className="text-sm">ثانية</div>
            </div>
          </div>
        </div>

        {/* Social Proof */}
        <div className="bg-white rounded-2xl shadow-lg p-4 mb-6 border-2 border-pink-200">
          <div className="flex items-center justify-center gap-4 flex-wrap text-sm">
            <div className="flex items-center gap-1">
              <span className="text-2xl">👥</span>
              <span className="font-bold text-pink-600">+850</span>
              <span className="text-gray-600">عميلة راضية</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-2xl">⭐</span>
              <span className="font-bold text-pink-600">4.9/5</span>
              <span className="text-gray-600">تقييم</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-2xl">🔥</span>
              <span className="font-bold text-pink-600">23</span>
              <span className="text-gray-600">شخص يشاهدون الآن</span>
            </div>
          </div>
        </div>

        {/* Main Product Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 mb-6 border-4 border-pink-500">
          <div className="text-center mb-6">
            <div className="inline-block bg-red-500 text-white px-4 py-2 rounded-full text-sm font-bold mb-4 animate-bounce">
              🔥 آخر 7 نسخ متبقية بهذا السعر!
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-3">برنامج Vega Power التدريبي</h2>
            <p className="text-lg text-gray-600">برنامج تحويل الجسم الشامل - نتائج مضمونة!</p>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="flex items-start gap-3 bg-pink-50 p-4 rounded-xl">
              <span className="text-2xl">💪</span>
              <div>
                <h3 className="font-bold text-gray-800">خطة تدريب كاملة</h3>
                <p className="text-sm text-gray-600">8 أسابيع من التمارين المُصممة خصيصاً</p>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-pink-50 p-4 rounded-xl">
              <span className="text-2xl">🥗</span>
              <div>
                <h3 className="font-bold text-gray-800">نظام غذائي مُفصّل</h3>
                <p className="text-sm text-gray-600">وجبات صحية ولذيذة مع حساب السعرات</p>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-pink-50 p-4 rounded-xl">
              <span className="text-2xl">📹</span>
              <div>
                <h3 className="font-bold text-gray-800">تمارين مصورة</h3>
                <p className="text-sm text-gray-600">شرح تفصيلي بالصور لكل تمرين</p>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-pink-50 p-4 rounded-xl">
              <span className="text-2xl">💬</span>
              <div>
                <h3 className="font-bold text-gray-800">دعم مباشر</h3>
                <p className="text-sm text-gray-600">متابعة يومية عبر واتساب</p>
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-gradient-to-br from-pink-100 to-rose-100 rounded-2xl p-6 mb-6">
            <div className="text-center">
              <p className="text-gray-600 mb-2">السعر الأصلي:</p>
              <p className="text-3xl font-bold text-gray-400 line-through mb-2">{Math.round(PRODUCT_PRICE / 0.61)} {currentConfig.symbol}</p>
              <div className="bg-red-500 text-white inline-block px-4 py-1 rounded-full text-sm font-bold mb-3">
                خصم 39% 🔥
              </div>
              <p className="text-5xl font-bold text-pink-600 mb-2">{PRODUCT_PRICE} {currentConfig.symbol} فقط!</p>
              <p className="text-sm text-gray-600">وفّري {Math.round(PRODUCT_PRICE / 0.61) - PRODUCT_PRICE} {currentConfig.symbol} اليوم!</p>
            </div>
          </div>

          {/* Country/Currency Selector */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-4 border-2 border-pink-300">
            <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">
              🌍 اختر بلدك / Select Your Country
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {(Object.keys(countryConfig) as Array<keyof typeof countryConfig>).map((country) => (
                <button
                  key={country}
                  onClick={() => setSelectedCountry(country)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    selectedCountry === country
                      ? 'border-pink-500 bg-pink-50 shadow-lg scale-105'
                      : 'border-gray-300 hover:border-pink-300 hover:bg-pink-50'
                  }`}
                >
                  <div className="text-3xl mb-2">{countryConfig[country].flag}</div>
                  <div className="font-bold text-sm text-gray-800">{countryConfig[country].name}</div>
                  <div className="text-xs text-gray-600">{countryConfig[country].currency}</div>
                </button>
              ))}
            </div>
            <div className="mt-4 text-center bg-gradient-to-r from-pink-100 to-rose-100 rounded-xl p-3">
              <p className="text-sm font-semibold text-gray-700">
                السعر: <span className="text-pink-600 text-lg">{PRODUCT_PRICE} {currentConfig.symbol}</span>
              </p>
            </div>
          </div>

          {/* Customer Information Form */}
          <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl p-6 mb-4 border-2 border-pink-200">
            <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">
              📝 معلومات العميل (مطلوبة لـ Tamara و Tabby)
            </h3>
            <div className="space-y-4">
              {/* Name Field */}
              <div>
                <label htmlFor="customerName" className="block text-sm font-semibold text-gray-700 mb-2">
                  الاسم الكامل <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="customerName"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="أدخل اسمك الكامل"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-pink-500 focus:outline-none text-right"
                  dir="rtl"
                />
              </div>

              {/* Phone Field */}
              <div>
                <label htmlFor="customerPhone" className="block text-sm font-semibold text-gray-700 mb-2">
                  رقم الجوال <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    id="customerPhone"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="5xxxxxxxx"
                    maxLength={9}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-pink-500 focus:outline-none text-right"
                    dir="ltr"
                  />
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                    {currentConfig.flag} {currentConfig.code}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1 text-right">أدخل 9 أرقام فقط (بدون {currentConfig.code})</p>
              </div>

              {/* Email Field */}
              <div>
                <label htmlFor="customerEmail" className="block text-sm font-semibold text-gray-700 mb-2">
                  البريد الإلكتروني <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  id="customerEmail"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="example@email.com"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-pink-500 focus:outline-none text-left"
                  dir="ltr"
                />
              </div>
            </div>
            
            <p className="text-xs text-gray-500 mt-4 text-center">
              ℹ️ هذه المعلومات مطلوبة للدفع عبر Tamara أو Tabby فقط
            </p>
          </div>

          {/* Payment Options */}
          <div className="space-y-3 mb-4">
            {/* Tamara Official Widget (only if price >= 100 SAR) */}
            {isTamaraAvailable ? (
              <>
                {/* Tamara Widget Container */}
                <div 
                  id="tamara-checkout-widget"
                  onClick={() => handlePayment('tamara')}
                  className="w-full cursor-pointer transition-all transform hover:scale-102 rounded-2xl overflow-hidden bg-white border-2 border-gray-200 p-4"
                  style={{ minHeight: '100px' }}
                >
                  {/* Fallback if widget doesn't load */}
                  <div className="flex items-center justify-between gap-3 py-3">
                    <div className="flex-1 text-right">
                      <div className="text-lg font-bold text-gray-800">
                        ادفع {Math.round(PRODUCT_PRICE / 4)} {currentConfig.symbol} شهرياً أو على 4 دفعات
                      </div>
                      <div className="text-sm text-gray-600">
                        دفعات شهرية. متوافقة مع الشريعة الإسلامية.
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <Image 
                        src="/tamara-logo.svg" 
                        alt="Tamara" 
                        width={100} 
                        height={31}
                        className="object-contain"
                        priority
                      />
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500">أو</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-gray-100 border-2 border-gray-300 rounded-2xl p-4 text-center">
                <p className="text-gray-600 text-sm">
                  🛍️ <strong>تمارا</strong> متاحة للطلبات من {TAMARA_MIN_AMOUNT} ريال فأكثر
                </p>
                <p className="text-gray-500 text-xs mt-1">
                  استخدمي طريقة الدفع المباشر أدناه
                </p>
              </div>
            )}

            {/* Tabby - Split in 4 */}
            {!isTabbyAvailable && (
              <div className="bg-gray-100 border-2 border-gray-300 rounded-2xl p-4 text-center">
                <p className="text-gray-600 text-sm">
                  💳 <strong>Tabby</strong> متاح حالياً للعملاء في السعودية، الكويت، والإمارات فقط
                </p>
                <p className="text-gray-500 text-xs mt-1">
                  استخدمي طريقة الدفع المباشر أدناه
                </p>
              </div>
            )}
            
            {isTabbyAvailable && (
              <>
                {/* Tabby Widget Container */}
                <div 
                  onClick={() => handlePayment('tabby')}
                  className="w-full cursor-pointer transition-all transform hover:scale-102 rounded-2xl overflow-hidden bg-white border-2 border-gray-200 p-4 hover:border-green-300"
                  style={{ minHeight: '100px' }}
                >
                  <div className="flex items-center justify-between gap-3 py-3">
                    <div className="flex-1 text-right">
                      <div className="text-lg font-bold text-gray-800">
                        قسّمها على 4 دفعات بقيمة {Math.round(PRODUCT_PRICE / 4)} {currentConfig.symbol}
                      </div>
                      <div className="text-sm text-gray-600">
                        بدون فوائد أو رسوم مخفية. موافق للشريعة.
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <Image 
                        src="/tabby-badge.png" 
                        alt="Tabby" 
                        width={100} 
                        height={31}
                        className="object-contain"
                        priority
                      />
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500">أو</span>
                  </div>
                </div>
              </>
            )}

            {/* MyFatoorah - Pay Now */}
            <button
              onClick={() => handlePayment('myfatoorah')}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-bold py-6 px-6 rounded-2xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-2xl text-xl"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  جاري المعالجة...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <span>💳 ادفعي الآن - {PRODUCT_PRICE} {currentConfig.symbol} فقط!</span>
                </span>
              )}
            </button>
          </div>

          <div className="text-center space-y-2">
            <p className="text-sm text-gray-600 flex items-center justify-center gap-2">
              <span>🔒</span>
              <span>دفع آمن 100%</span>
            </p>
            <p className="text-xs text-gray-500">
              💳 Visa • Mastercard • Mada • Apple Pay • STC Pay • Google Pay
              {isTamaraAvailable && <span> • Tamara</span>}
              {isTabbyAvailable && <span> • Tabby</span>}
            </p>
            <p className="text-sm text-green-600 font-bold">
              ✅ استلام فوري عبر واتساب بعد الدفع
            </p>
            {(isTamaraAvailable || isTabbyAvailable) && (
              <p className="text-xs text-gray-500 mt-2">
                🛍️ قسّطي مشترياتك مع {isTamaraAvailable && 'تمارا'}{isTamaraAvailable && isTabbyAvailable && ' أو '}{isTabbyAvailable && 'Tabby'} - بدون فوائد!
              </p>
            )}
          </div>
        </div>

        {/* Reviews Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
            ⭐ آراء عملائنا
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            {reviews.map((review, index) => (
              <div key={index} className="bg-pink-50 rounded-xl p-4 border-2 border-pink-200">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-rose-400 rounded-full flex items-center justify-center text-white font-bold">
                    {review.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">{review.name}</h4>
                    <div className="flex gap-1">
                      {[...Array(review.rating)].map((_, i) => (
                        <span key={i} className="text-yellow-400">⭐</span>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-gray-700 text-sm mb-2">{review.text}</p>
                <p className="text-xs text-gray-500">{review.date}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border-2 border-red-500 rounded-xl p-4 mb-6">
            <strong className="block mb-2 text-red-700">❌ خطأ في الدفع:</strong>
            <p className="text-red-600 text-sm whitespace-pre-wrap">{error}</p>
          </div>
        )}

        {/* Debug Panel - Collapsible */}
        <details className="bg-gray-100 rounded-lg border border-gray-300 p-4 mb-6">
          <summary className="cursor-pointer font-bold text-sm text-gray-700">
            🔍 سجل التشخيص (Debug Logs)
          </summary>
          <div className="mt-4">
            <button 
              onClick={() => setDebugLogs([])}
              className="text-xs px-3 py-1 bg-red-500 text-white rounded mb-3"
            >
              مسح السجلات
            </button>
            <div className="bg-white p-3 rounded border border-gray-200 max-h-64 overflow-y-auto">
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
          </div>
        </details>
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-pink-600 to-rose-600 text-white py-8 mt-12">
        <div className="mx-auto max-w-4xl px-4">
          {/* Logo */}
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold mb-2">VEGA POWER</h2>
            <div className="h-1 w-32 bg-white rounded-full mx-auto"></div>
          </div>

          {/* Disclaimers */}
          <div className="text-center space-y-4 text-sm max-w-2xl mx-auto">
            <div className="bg-white/10 rounded-lg p-4">
              <h3 className="font-bold mb-2">📋 التنازل وسياسة الاسترجاع</h3>
              <p className="text-white/90 leading-relaxed">
                نظراً لطبيعة المنتج الرقمي (ملف PDF)، لا يمكن استرجاع المبلغ بعد إرسال البرنامج. 
                يرجى التأكد من رغبتك في الشراء قبل إتمام عملية الدفع. جميع المبيعات نهائية.
              </p>
            </div>

            <div className="bg-white/10 rounded-lg p-4">
              <p className="text-white/90">
                💬 للاستفسارات والدعم: تواصلي معنا عبر واتساب
              </p>
            </div>

            <div className="text-xs text-white/70 pt-4 border-t border-white/20">
              <p>© 2024 Vega Power. جميع الحقوق محفوظة.</p>
              <p className="mt-2">🔒 موقع آمن ومحمي | الدفع عبر بوابة MyFatoorah المعتمدة</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

