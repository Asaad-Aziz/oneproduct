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
  const [isLoading, setIsLoading] = useState(false);
  const [paymentPopup, setPaymentPopup] = useState<Window | null>(null);
  const [timeLeft, setTimeLeft] = useState({ hours: 23, minutes: 59, seconds: 59 });
  const [tamaraWidgetLoaded, setTamaraWidgetLoaded] = useState(false);
  
  // Customer information for Tabby and Tamara
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<'SA' | 'KW' | 'AE' | 'QA'>('SA');
  const [selectedProduct, setSelectedProduct] = useState<'weight-loss-gym' | 'weight-loss-home' | 'bulking-gym' | 'bulking-home'>('weight-loss-gym');
  
  // Products configuration with pricing
  const products = {
    'weight-loss-gym': {
      id: 'weight-loss-gym',
      name: 'بكج خسارة الوزن وشد الجسم المتكامل للنادي',
      shortName: 'خسارة وزن - نادي',
      description: 'برنامج شامل لخسارة الوزن وشد الجسم مع تمارين النادي',
      icon: '🏋️‍♀️',
      image: '/7.png',
      type: 'gym', // Gym program
      basePriceSAR: 188,
      features: [
        { title: 'برنامج تدريب 6 شهور', desc: 'خطة متكاملة للمقاومة والكارديو' },
        { title: 'نظام غذائي لخسارة الوزن', desc: 'وجبات متوازنة لحرق الدهون' },
        { title: 'جداول تمارين مفصلة', desc: 'برنامج يومي بالأجهزة والأوزان' },
        { title: 'ملفات PDF مدى الحياة', desc: 'احتفظ بالبرنامج للأبد' },
      ]
    },
    'weight-loss-home': {
      id: 'weight-loss-home',
      name: 'بكج خسارة الوزن وشد الجسم المتكامل للمنزل',
      shortName: 'خسارة وزن - منزل',
      description: 'برنامج شامل لخسارة الوزن وشد الجسم بأدوات منزلية بسيطة',
      icon: '🏠',
      image: '/8.png',
      type: 'home', // Home program
      basePriceSAR: 98,
      features: [
        { title: 'تمارين منزلية متنوعة', desc: 'وزن الجسم والدمبلز' },
        { title: 'نظام غذائي لخسارة الوزن', desc: 'وجبات سهلة التحضير' },
        { title: 'معدات بسيطة فقط', desc: 'دمبلز أو بدائل منزلية' },
        { title: 'ملفات PDF مدى الحياة', desc: 'احتفظ بالبرنامج للأبد' },
      ]
    },
    'bulking-gym': {
      id: 'bulking-gym',
      name: 'بكج التضخيم ورسم الجسم المتكامل للنادي',
      shortName: 'تضخيم - نادي',
      description: 'برنامج متقدم لبناء العضلات ورسم الجسم في النادي',
      icon: '💪',
      image: '/10.png',
      type: 'gym', // Gym program
      basePriceSAR: 188,
      features: [
        { title: 'برنامج تضخيم 6 شهور', desc: 'خطة متكاملة لبناء العضلات' },
        { title: 'نظام غذائي عالي البروتين', desc: 'وجبات لزيادة الكتلة العضلية' },
        { title: 'تقنيات متقدمة', desc: 'برنامج مكثف بالأوزان الحرة' },
        { title: 'ملفات PDF مدى الحياة', desc: 'احتفظ بالبرنامج للأبد' },
      ]
    },
    'bulking-home': {
      id: 'bulking-home',
      name: 'بكج التضخيم ورسم الجسم المتكامل للمنزل',
      shortName: 'تضخيم - منزل',
      description: 'برنامج بناء العضلات باستخدام معدات منزلية بسيطة',
      icon: '🏡',
      image: '/9.png',
      type: 'home', // Home program
      basePriceSAR: 98,
      features: [
        { title: 'تمارين منزلية متقدمة', desc: 'وزن الجسم والدمبلز' },
        { title: 'نظام غذائي عالي البروتين', desc: 'وجبات سهلة لبناء العضلات' },
        { title: 'معدات بسيطة فقط', desc: 'دمبلز أو بدائل منزلية' },
        { title: 'ملفات PDF مدى الحياة', desc: 'احتفظ بالبرنامج للأبد' },
      ]
    }
  };

  // Country configurations with accurate conversion rates
  // Based on current exchange rates (as of October 2024)
  const countryConfig = {
    SA: { currency: 'SAR', symbol: 'ر.س', name: 'السعودية', flag: '🇸🇦', code: '+966', conversionRate: 1.0 },
    KW: { currency: 'KWD', symbol: 'د.ك', name: 'الكويت', flag: '🇰🇼', code: '+965', conversionRate: 0.083 }, // 1 SAR ≈ 0.083 KWD
    AE: { currency: 'AED', symbol: 'د.إ', name: 'الإمارات', flag: '🇦🇪', code: '+971', conversionRate: 0.98 }, // 1 SAR ≈ 0.98 AED
    QA: { currency: 'QAR', symbol: 'ر.ق', name: 'قطر', flag: '🇶🇦', code: '+974', conversionRate: 0.98 }, // 1 SAR ≈ 0.98 QAR
  };

  // Feature flags
  const TABBY_ENABLED = false; // Set to true when API keys are ready
  
  const currentConfig = countryConfig[selectedCountry];
  const currentProduct = products[selectedProduct];
  
  // Calculate price based on product base price (SAR) and country conversion rate
  const PRODUCT_PRICE = Math.round(currentProduct.basePriceSAR * currentConfig.conversionRate);
  
  const TAMARA_MIN_AMOUNT = 100; // Will be in local currency
  // Tamara is now enabled with live production token
  const isTamaraAvailable = PRODUCT_PRICE >= TAMARA_MIN_AMOUNT && selectedCountry === 'SA';
  // Tabby is available for Saudi Arabia, Kuwait, and UAE
  const isTabbyAvailable = selectedCountry === 'SA' || selectedCountry === 'KW' || selectedCountry === 'AE';
  
  // Tamara Public Key (from env or hardcoded for production)
  const TAMARA_PUBLIC_KEY = "2ed370b2-a630-4f0e-93a5-69a0ff82c32d";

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
        console.log("🔄 تم إغلاق نافذة الدفع");
        setPaymentPopup(null);
        setIsLoading(false);
        // Check URL parameters to see if payment succeeded
        // (MyFatoorah will redirect back to our success page)
      }
    }, 500);

    return () => clearInterval(checkPopup);
  }, [paymentPopup]);

  // Track ViewContent with Meta, TikTok & Snapchat Pixels when product changes
  useEffect(() => {
    try {
      const currentProduct = products[selectedProduct];
      const productValue = currentProduct.basePriceSAR * currentConfig.conversionRate;
      
      // Meta Pixel
      if (typeof window !== 'undefined' && (window as any).fbq) {
        (window as any).fbq('track', 'ViewContent', {
          value: productValue,
          currency: currentConfig.currency,
          content_ids: [currentProduct.id],
          content_name: currentProduct.name,
          content_type: 'product',
        });
        console.log('[Meta Pixel] ViewContent tracked for:', currentProduct.name);
      }

      // TikTok Pixel
      if (typeof window !== 'undefined' && (window as any).ttq) {
        (window as any).ttq.track('ViewContent', {
          value: productValue,
          currency: currentConfig.currency,
          content_id: currentProduct.id,
          content_name: currentProduct.name,
          content_type: 'product',
        });
        console.log('[TikTok Pixel] ViewContent tracked for:', currentProduct.name);
      }

      // Snapchat Pixel
      if (typeof window !== 'undefined' && (window as any).snaptr) {
        (window as any).snaptr('track', 'VIEW_CONTENT', {
          item_ids: [currentProduct.id],
          item_category: currentProduct.type,
          price: productValue.toString(),
          currency: currentConfig.currency,
        });
        console.log('[Snapchat Pixel] VIEW_CONTENT tracked for:', currentProduct.name);
      }
    } catch (pixelErr) {
      console.error('[Pixel] Error tracking ViewContent:', pixelErr);
    }
  }, [selectedProduct, selectedCountry]);

  // Handle payment button click
  const handlePayment = async (method: 'myfatoorah' | 'tamara' | 'tabby') => {
    setError(null);
    
    // Validate customer info for ALL payment methods (required for email confirmation)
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
    
    setIsLoading(true);
    const methodName = method === 'tamara' ? 'Tamara' : method === 'tabby' ? 'Tabby' : 'MyFatoorah';
    console.log(`💳 بدء عملية الدفع عبر ${methodName}...`);

    // Track InitiateCheckout with Meta, TikTok & Snapchat Pixels
    try {
      // Meta Pixel
      if (typeof window !== 'undefined' && (window as any).fbq) {
        (window as any).fbq('track', 'InitiateCheckout', {
          value: PRODUCT_PRICE,
          currency: currentConfig.currency,
          content_ids: [currentProduct.id],
          content_name: currentProduct.name,
          content_type: 'product',
        });
        console.log('[Meta Pixel] InitiateCheckout tracked');
      }

      // TikTok Pixel
      if (typeof window !== 'undefined' && (window as any).ttq) {
        (window as any).ttq.track('InitiateCheckout', {
          value: PRODUCT_PRICE,
          currency: currentConfig.currency,
          content_id: currentProduct.id,
          content_name: currentProduct.name,
          content_type: 'product',
        });
        console.log('[TikTok Pixel] InitiateCheckout tracked');
      }

      // Snapchat Pixel
      if (typeof window !== 'undefined' && (window as any).snaptr) {
        (window as any).snaptr('track', 'START_CHECKOUT', {
          item_ids: [currentProduct.id],
          item_category: currentProduct.type,
          price: PRODUCT_PRICE.toString(),
          currency: currentConfig.currency,
          number_items: '1',
        });
        console.log('[Snapchat Pixel] START_CHECKOUT tracked');
      }
    } catch (pixelErr) {
      console.error('[Pixel] Error tracking InitiateCheckout:', pixelErr);
    }

    try {
      const apiEndpoint = method === 'tamara' ? '/api/tamara/checkout' : 
                          method === 'tabby' ? '/api/tabby/checkout' : 
                          '/api/mf/create-invoice';
      
      // Prepare request body with customer data and pricing for ALL payment methods
      const requestBody = {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim(),
        country: selectedCountry,
        currency: currentConfig.currency,
        amount: PRODUCT_PRICE,
        productName: currentProduct.name,
        productId: currentProduct.id,
      };
      
      const r = await fetch(apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const data = await r.json();

      if (data.error) {
        console.error("❌ خطأ في إنشاء الفاتورة", data);
        setError(`حدث خطأ: ${data.details || data.error}`);
        setIsLoading(false);
        return;
      }

      if (data.paymentUrl) {
        // Save order to Supabase
        try {
          const orderData = {
            order_id: data.orderId || data.invoiceId || `ORDER-${Date.now()}`,
            invoice_id: data.invoiceId?.toString(),
            customer_name: customerName.trim(),
            customer_email: customerEmail.trim(),
            customer_phone: customerPhone.trim(),
            product_id: currentProduct.id,
            product_name: currentProduct.name,
            amount: PRODUCT_PRICE,
            currency: currentConfig.currency,
            country: selectedCountry,
            payment_method: method,
            payment_status: 'pending',
            payment_url: data.paymentUrl,
            metadata: {
              product_type: currentProduct.type,
              base_price_sar: currentProduct.basePriceSAR
            }
          };

          const orderResponse = await fetch('/api/orders/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData),
          });

          if (orderResponse.ok) {
            const orderResult = await orderResponse.json();
            console.log("✅ تم حفظ الطلب بنجاح", { orderId: orderResult.order?.id });
          } else {
            console.warn("⚠️ فشل حفظ الطلب (سيستمر الدفع)", await orderResponse.text());
          }
        } catch (orderError) {
          console.warn("⚠️ خطأ في حفظ الطلب (سيستمر الدفع)", orderError);
        }

        // Save customer data to localStorage for email sending on success page (ALL payment methods)
        localStorage.setItem('customerEmail', customerEmail.trim());
        localStorage.setItem('customerName', customerName.trim());
        localStorage.setItem('productName', currentProduct.name);
        localStorage.setItem('productId', currentProduct.id);
        localStorage.setItem('amount', PRODUCT_PRICE.toString());
        localStorage.setItem('currency', currentConfig.symbol);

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
          setPaymentPopup(popup);
          popup.focus();
        } else {
          // Popup was blocked, redirect instead
          window.location.href = data.paymentUrl;
        }
      } else {
        console.error("❌ لم يتم الحصول على رابط الدفع", data);
        setError("تعذر الحصول على رابط الدفع");
        setIsLoading(false);
      }
    } catch (e: any) {
      console.error("❌ خطأ في معالجة الدفع", e);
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
      {/* Pink October Sale Banner - Mobile Optimized */}
      <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white py-2.5 px-3">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xl">🎀</span>
              <div>
                <p className="font-semibold text-xs md:text-sm">عرض أكتوبر الوردي</p>
                <p className="text-[10px] md:text-xs text-pink-100">خصم لفترة محدودة</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] md:text-xs text-pink-100 hidden sm:inline">ينتهي خلال:</span>
              <div className="flex gap-1.5">
                <div className="bg-white/20 backdrop-blur-sm rounded px-1.5 py-1 min-w-[32px] text-center">
                  <div className="font-bold text-sm leading-none">{String(timeLeft.hours).padStart(2, '0')}</div>
                  <div className="text-[8px] text-pink-100 mt-0.5">ساعة</div>
                </div>
                <div className="bg-white/20 backdrop-blur-sm rounded px-1.5 py-1 min-w-[32px] text-center">
                  <div className="font-bold text-sm leading-none">{String(timeLeft.minutes).padStart(2, '0')}</div>
                  <div className="text-[8px] text-pink-100 mt-0.5">دقيقة</div>
                </div>
                <div className="bg-white/20 backdrop-blur-sm rounded px-1.5 py-1 min-w-[32px] text-center">
                  <div className="font-bold text-sm leading-none">{String(timeLeft.seconds).padStart(2, '0')}</div>
                  <div className="text-[8px] text-pink-100 mt-0.5">ثانية</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Header - Mobile Optimized */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="mx-auto max-w-6xl px-3 py-3 md:px-4 md:py-4">
          <div className="flex justify-center">
            <Image 
              src="/LOGO.png" 
              alt="Vega Power" 
              width={180} 
              height={60}
              className="h-10 md:h-12 w-auto"
              priority
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3 py-4 md:p-6 lg:p-8">
        {/* Customer Reviews Section - Real Reviews */}
        <div className="mb-6 md:mb-8">
          {/* Stats Cards */}
          <div className="flex items-stretch justify-center gap-2 md:gap-3 mb-4 max-w-md mx-auto">
            <div className="flex-1 bg-white border border-gray-200 rounded-lg px-3 md:px-4 py-2 md:py-3 shadow-sm">
              <div className="flex flex-col items-center justify-center h-full gap-1">
                <span className="text-xl md:text-2xl font-bold text-gray-900">4.8</span>
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-3 h-3 md:w-4 md:h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                      <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                    </svg>
                  ))}
                </div>
                <p className="text-[9px] md:text-[10px] text-gray-500 mt-0.5">تقييم العملاء</p>
              </div>
            </div>
            <div className="flex-1 bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-lg px-3 md:px-4 py-2 md:py-3 shadow-sm">
              <div className="flex flex-col items-center justify-center h-full gap-1">
                <div className="text-xl md:text-2xl font-bold">+32,000</div>
                <p className="text-[9px] md:text-[10px] text-pink-100 mt-0.5">طلب</p>
              </div>
            </div>
          </div>

          {/* Reviews Carousel */}
          <div className="relative">
            <h3 className="text-center text-sm md:text-base font-semibold text-gray-900 mb-3">⭐ آراء عملائنا</h3>
            <div className="overflow-x-auto scrollbar-hide pb-2">
              <div className="flex gap-3 md:gap-4 px-1" style={{ width: 'max-content' }}>
                {[
                  { name: "ام ليان الحربي", text: "هذا الحدول وجدول المبتدئات كمان احلى شي صار بحياتي فعلا تروحي النادي وانتي عارفه ايش بتسوي م تضيعي ابدا والاحلى من ذا كله نتيجته خرافيه بنزول الوزن انصح فيه وبقوه" },
                  { name: "Rawaa Kokandy", text: "برنامج رائع ومفيد وانصح فيه كمجرب" },
                  { name: "إسراء الحمادي", text: "جربته فتره قصيره جدا وصراحه فيه كل شي من اكل وجداول حتى جدول طوارئ كله موجود" },
                  { name: "فرح الخضر", text: "أشتريت المنتج منذ سنة تقريباً وكنت أوقف وأرجع. لين ماعرفت أغلاطي وألتزمت أكثر. جدول واضح و منظم و مفهوم وأروح الجيم وأنا واثقة ومتحمسة" },
                  { name: "لينا عبدالله خليف", text: "رهيييب منظم وفيه كل شيء تحتاجونه من تمارين وشرح وجدول غذائي واشياء ثانيه مره ساعدتني انصحكم👌🏻👌🏻" },
                  { name: "نوف العمري", text: "ماشاء الله الملف مرتب وكل شي واضح ، اجيكم بعد شهور اقولكم النتيجة ادعولي 😂💪🏻" },
                  { name: "س م", text: "حياتي صارت حلوة بعد ما شريت الجدول، تعلقت بالنادي، وأول مرة في حياتي أصمل على النادي أساساً. شكراً لكل شخص بذل جهد 🩷" },
                  { name: "Khadija Hubani", text: "واضح ولله ريحني كنت ضايعه من وين ابدأ و تحمست اروح 😍" },
                  { name: "ريم المسعري", text: "مايحتاج اقول اذا اعجبني البرنامج او لا لأنه ذي رابع مره اشتري منكم برنامج صراحه متنوع وشرح كافي وتمارين قوية ومختصره يعطيكم العافية 🌺" },
                  { name: "Ahlam Ali", text: "منظم وواضح وشامل حسب خطتك الرياضيه حمسني أكثر 🫶اتمنالكم التوفيق ✨" },
                  { name: "عبدالاله الاحمدي", text: "الملف حلو ومرتب وواضح والتمارين متدرجه ومرتبه لمدة ٣ شهور عجبتني صراحه الترتيب والوضوح وفي افكار للوجبات حلوه" },
                  { name: "حنان الصيدلاني", text: "شاامل لكل شي والتمارين واضحه معايا خطوه خطوه ،، استفدت منه جدا 🤩،، انصح فيه جدا" },
                  { name: "حنين السلمي", text: "برنامج جميل وساعدني كثير الحمد لله صرت استمتع بالنادي واركز في التمارين وافهم عضلاتي وجسمي بشكل افضل😍" },
                  { name: "سماح العولقي", text: "صراحة برنامج ممتاز، أول ما بدأت النادي كنت ضايعة وما أعرف التمارين الرياضية ولا عندي فكرة عن لعبها وتقسيم الأيام ، انصح فيه جدا للي ما عنده أي فكرة💜" },
                  { name: "ليلى العتيبي", text: "الملف حلو ومرتب وواضح يستاهل كل ريال فيه صدق يفتح النفس وغير كذا الحمدالله إلى الحين انا نقصت 7 كيلو ومكمله بإذن الله" },
                  { name: "حور الشهري", text: "كنت ضايعه بالتمارين الي اسويها والنظام الغذائي وهالجدول مره فادني ورتب لي كل شي 👌🏻" },
                  { name: "Ranem Alahmadi", text: "والله ماشاءالله تبارك الله جسمي مرا تحسن يوم استخدمت برنامج التضخيم والحين برضو اشتركت بالمتقدمات مرا مبسوطه من النتيجة مرا شكرا لكم❤️" },
                  { name: "بيان العنزي", text: "حقيقة جدًا استفدت منه و ربي يعطيهم العافية و الصحة كل من قام في هالملف و كان بعد الله أفضل قرار اتخذته بعد اشتراكي بالنادي" },
                  { name: "روان النعمي", text: "كثيييررر حبيته حرفيا كأن معك مدربه نصائح وتوجيهات وسعرات ووصفات صحيه حقيقي فيه كل شي من احماء واطاله وتمارين" },
                  { name: "اسرار حشان", text: "خذيته السنه الي راحت يجننن و واضح و لاحظت بقياساتي و غيري واضح بعد بس الالتزام الالتزام يا بنات 👌🏻" },
                  { name: "ريناد الحربي", text: "جداا رائع ومفيد مراا يريحك من التفكير في تمرين اليوم 😂 والاستمرار عليه يعطي نتايج جبااره" },
                  { name: "Ghadeer Husaain", text: "جدد كنت ضايعه في النادي وكرهته بسبب كذا واشتريت الملف صرت استمتع في النادي واعرف ايش بسوي بالضبط شكرًا لكم ❤️" },
                  { name: "عميلة سعيدة", text: "افضل شي سويته في سنة 2023 جدا ساعدني في اني انزل وزني وارتبه كان وزني 77 في شهرين ونص وصل وزني 69 👍🏻" },
                  { name: "M .", text: "كملت سنتين على الجدول خورافي بما تعنيه الكلمه👏🏻" },
                ].map((review, idx) => (
                  <div key={idx} className="bg-white border border-gray-200 rounded-lg p-3 md:p-4 shadow-sm hover:shadow-md transition-shadow w-[280px] md:w-[320px] flex-shrink-0">
                    <div className="flex gap-0.5 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <svg key={i} className="w-3.5 h-3.5 md:w-4 md:h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                          <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                        </svg>
                      ))}
                    </div>
                    <p className="text-xs md:text-sm text-gray-700 mb-2 line-clamp-4 leading-relaxed text-right">{review.text}</p>
                    <p className="text-xs font-semibold text-pink-600 text-right">- {review.name}</p>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-center text-[10px] md:text-xs text-gray-500 mt-2">← اسحب لرؤية المزيد من التقييمات</p>
          </div>
        </div>

        {/* Main Product Card - Mobile Optimized */}
        <div className="bg-white rounded-lg shadow-sm p-4 md:p-8 lg:p-12 mb-4 md:mb-6 border-t-4 border-pink-500">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-6 md:mb-10">
              <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-pink-50 to-rose-50 border border-pink-200 text-pink-700 px-3 py-1.5 rounded-full text-xs md:text-sm font-medium mb-4">
                <span className="text-base">🎀</span>
                <span>عرض أكتوبر الوردي</span>
              </div>
              <h2 className="text-xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-2 md:mb-4 px-2">اختر البرنامج المناسب لك</h2>

              {/* Product Selector - Visual Grid Layout */}
              <div className="grid grid-cols-1 gap-3 md:gap-5 max-w-2xl mx-auto mb-6 md:mb-8">
                {(Object.keys(products) as Array<keyof typeof products>).map((productKey) => {
                  const product = products[productKey];
                  return (
                    <button
                      key={product.id}
                      onClick={() => setSelectedProduct(productKey)}
                      className={`group relative rounded-xl border-3 transition-all active:scale-98 overflow-hidden ${
                        selectedProduct === productKey
                          ? 'border-pink-500 shadow-lg shadow-pink-200'
                          : 'border-gray-200 hover:border-pink-300 hover:shadow-md'
                      }`}
                    >
                      {/* Selected Badge */}
                      {selectedProduct === productKey && (
                        <div className="absolute top-2 right-2 z-10 bg-pink-500 text-white px-2.5 py-1 rounded-full text-xs md:text-sm font-semibold flex items-center gap-1 shadow-lg">
                          <svg className="w-3.5 h-3.5 md:w-4 md:h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <span className="hidden sm:inline">محدد</span>
                        </div>
                      )}

                      {/* Product Image - Large and Prominent */}
                      <div className="relative aspect-square w-full overflow-hidden bg-gray-100">
                        <Image 
                          src={product.image} 
                          alt={product.name}
                          width={400}
                          height={400}
                          className="w-full h-full object-cover transition-transform group-hover:scale-105"
                          priority
                        />
                        {/* Gradient Overlay on Hover */}
                        <div className={`absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity ${selectedProduct === productKey ? 'opacity-100' : ''}`}></div>
                      </div>

                      {/* Product Info */}
                      <div className={`p-3 md:p-4 text-center transition-colors ${
                        selectedProduct === productKey
                          ? 'bg-gradient-to-br from-pink-50 to-rose-50'
                          : 'bg-white group-hover:bg-gray-50'
                      }`}>
                        <h3 className={`font-bold text-xs md:text-sm lg:text-base mb-1 leading-tight ${
                          selectedProduct === productKey ? 'text-pink-700' : 'text-gray-900'
                        }`}>
                          {product.name}
                        </h3>
                        <p className="text-[10px] md:text-xs text-gray-600 leading-snug line-clamp-2">
                          {product.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="text-center mb-6 md:mb-8 px-2">
                <h3 className="text-lg md:text-xl lg:text-2xl font-bold text-gray-900 mb-1 md:mb-2 leading-tight">{currentProduct.name}</h3>
                <p className="text-sm md:text-base text-gray-600">{currentProduct.description}</p>
              </div>
            </div>

            {/* Features Grid - Mobile Optimized */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6 mb-6 md:mb-10">
              {currentProduct.features.map((feature, index) => (
                <div key={index} className="flex items-start gap-3 md:gap-4 p-4 md:p-5 border border-gray-200 rounded-lg active:border-gray-300 transition-colors">
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 md:w-6 md:h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm md:text-base text-gray-900 mb-0.5 md:mb-1 leading-tight">{feature.title}</h3>
                    <p className="text-xs md:text-sm text-gray-600 leading-snug">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Pricing - Mobile Optimized */}
            <div className="bg-gradient-to-br from-pink-50 to-rose-50 border border-pink-200 rounded-lg p-5 md:p-8 mb-6 md:mb-8">
              <div className="text-center">
                {/* Product Image */}
                <div className="mb-4">
                  <div className="inline-block rounded-lg overflow-hidden shadow-md border-2 border-pink-200">
                    <Image 
                      src={currentProduct.image} 
                      alt={currentProduct.name}
                      width={120}
                      height={120}
                      className="w-20 h-20 md:w-24 md:h-24 object-cover"
                    />
                  </div>
                </div>
                
                <p className="text-xs md:text-sm text-gray-600 mb-2">سعر أكتوبر الخاص</p>
                <div className="flex items-center justify-center gap-2 md:gap-3 mb-3 md:mb-4">
                  <p className="text-lg md:text-2xl font-medium text-gray-400 line-through">{Math.round(PRODUCT_PRICE * 1.4)} {currentConfig.symbol}</p>
                  <div className="bg-pink-500 text-white text-[10px] md:text-xs font-semibold px-2 py-1 rounded">
                    خصم 30%
                  </div>
                </div>
                <p className="text-3xl md:text-4xl lg:text-5xl font-bold text-pink-600 mb-3 md:mb-6">{PRODUCT_PRICE} {currentConfig.symbol}</p>
                <p className="text-xs md:text-sm text-gray-600">دفع لمرة واحدة • وصول مدى الحياة</p>
              </div>
            </div>

            {/* Country/Currency Selector - Compact Design */}
            <div className="mb-4 md:mb-6">
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <span className="text-xs text-gray-500">العملة:</span>
                {(Object.keys(countryConfig) as Array<keyof typeof countryConfig>).map((country) => (
                  <button
                    key={country}
                    onClick={() => setSelectedCountry(country)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-all active:scale-95 ${
                      selectedCountry === country
                        ? 'border-pink-500 bg-pink-50 text-pink-700 shadow-sm'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-sm">{countryConfig[country].flag}</span>
                    <span>{countryConfig[country].currency}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Customer Information Form - Mobile Optimized */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6 mb-4 md:mb-6">
              <h3 className="text-sm md:text-base font-semibold text-gray-900 mb-3 md:mb-4 text-center">
                معلومات الاتصال
              </h3>
              <div className="space-y-3 md:space-y-4">
                {/* Name Field */}
                <div>
                  <label htmlFor="customerName" className="block text-xs md:text-sm font-medium text-gray-700 mb-1.5 md:mb-2">
                    الاسم الكامل
                  </label>
                  <input
                    type="text"
                    id="customerName"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="أدخل اسمك الكامل"
                    className="w-full px-3 py-2.5 md:px-4 md:py-3 border border-gray-300 rounded-lg focus:border-gray-900 focus:ring-1 focus:ring-gray-900 focus:outline-none text-right text-sm md:text-base"
                    dir="rtl"
                  />
                </div>

                {/* Phone Field */}
                <div>
                  <label htmlFor="customerPhone" className="block text-xs md:text-sm font-medium text-gray-700 mb-1.5 md:mb-2">
                    رقم الجوال
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      inputMode="numeric"
                      id="customerPhone"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="5xxxxxxxx"
                      maxLength={9}
                      className="w-full px-3 py-2.5 md:px-4 md:py-3 border border-gray-300 rounded-lg focus:border-gray-900 focus:ring-1 focus:ring-gray-900 focus:outline-none text-right text-sm md:text-base"
                      dir="ltr"
                    />
                    <span className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-500 text-xs md:text-sm">
                      {currentConfig.code}
                    </span>
                  </div>
                  <p className="text-[10px] md:text-xs text-gray-500 mt-1 text-right">9 أرقام بدون رمز البلد</p>
                </div>

                {/* Email Field */}
                <div>
                  <label htmlFor="customerEmail" className="block text-xs md:text-sm font-medium text-gray-700 mb-1.5 md:mb-2">
                    البريد الإلكتروني
                  </label>
                  <input
                    type="email"
                    inputMode="email"
                    id="customerEmail"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="example@email.com"
                    className="w-full px-3 py-2.5 md:px-4 md:py-3 border border-gray-300 rounded-lg focus:border-gray-900 focus:ring-1 focus:ring-gray-900 focus:outline-none text-left text-sm md:text-base"
                    dir="ltr"
                  />
                </div>
              </div>
              
              
            </div>

            {/* Payment Options - Mobile Optimized */}
            <div className="space-y-3 md:space-y-4 mb-4 md:mb-6">
              <h3 className="text-sm md:text-base font-semibold text-gray-900 mb-3 md:mb-4 text-center">
                طرق الدفع
              </h3>
              
              {/* MyFatoorah - Pay Now - Mobile Optimized (TOP BUTTON) */}
              <button
                onClick={() => handlePayment('myfatoorah')}
                disabled={isLoading}
                className="w-full bg-gray-900 active:bg-gray-800 text-white font-semibold py-3.5 md:py-4 px-5 md:px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base min-h-[48px]"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4 md:h-5 md:w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>جاري المعالجة</span>
                  </span>
                ) : (
                  <div className="flex flex-col items-center gap-1.5">
                    <span>ادفع الآن - {PRODUCT_PRICE} {currentConfig.symbol}</span>
                    <div className="flex items-center gap-2 text-xs text-gray-300">
                      <span>💳 Visa</span>
                      <span>•</span>
                      <span>Mastercard</span>
                      <span>•</span>
                      <span>Mada</span>
                      <span>•</span>
                      <span>🍎 Apple Pay</span>
                    </div>
                  </div>
                )}
              </button>
              
              {/* Tabby - Mobile Optimized (Hidden until API keys are ready) */}
              {TABBY_ENABLED && isTabbyAvailable && (
                <div 
                  onClick={() => handlePayment('tabby')}
                  className="w-full cursor-pointer transition-all rounded-lg overflow-hidden bg-white border border-gray-300 p-4 md:p-5 active:border-gray-400 active:bg-gray-50"
                >
                  <div className="flex items-center justify-between gap-3 md:gap-4">
                    <div className="flex-1 text-right min-w-0">
                      <div className="text-sm md:text-base font-semibold text-gray-900 mb-0.5 md:mb-1 leading-tight">
                        قسّط على 4 دفعات × {Math.round(PRODUCT_PRICE / 4)} {currentConfig.symbol}
                      </div>
                      <div className="text-xs md:text-sm text-gray-600">
                        بدون فوائد • بدون رسوم مخفية
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <Image 
                        src="/tabby-badge.png" 
                        alt="Tabby" 
                        width={70} 
                        height={22}
                        className="object-contain md:w-[80px] md:h-[25px]"
                        priority
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Tamara Official Widget - Mobile Optimized */}
              {isTamaraAvailable ? (
                <div 
                  id="tamara-checkout-widget"
                  onClick={() => handlePayment('tamara')}
                  className="w-full cursor-pointer transition-all rounded-lg overflow-hidden bg-white border border-gray-300 p-4 md:p-5 active:border-gray-400 active:bg-gray-50"
                >
                  <div className="flex items-center justify-between gap-3 md:gap-4">
                    <div className="flex-1 text-right min-w-0">
                      <div className="text-sm md:text-base font-semibold text-gray-900 mb-0.5 md:mb-1 leading-tight">
                        قسّط على 4 دفعات × {Math.round(PRODUCT_PRICE / 4)} {currentConfig.symbol}
                      </div>
                      <div className="text-xs md:text-sm text-gray-600">
                        بدون فوائد • متوافق مع الشريعة
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <Image 
                        src="/tamara-logo.svg" 
                        alt="Tamara" 
                        width={70} 
                        height={22}
                        className="object-contain md:w-[80px] md:h-[25px]"
                        priority
                      />
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="text-center space-y-2 md:space-y-3 pt-3 md:pt-4 border-t border-gray-200">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-[10px] md:text-xs text-gray-500 mb-2 md:mb-3">
                <div className="flex items-center gap-1.5 md:gap-2">
                  <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-green-500 rounded-full animate-pulse flex-shrink-0"></div>
                  <span>15 شخص يشاهدون الآن</span>
                </div>
                <div className="flex items-center gap-1.5 md:gap-2">
                  <svg className="w-3 h-3 md:w-4 md:h-4 text-pink-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                  <span>العرض ينتهي قريباً</span>
                </div>
              </div>
              <p className="text-xs md:text-sm text-gray-600">
                🔒 دفع آمن ومشفر
              </p>
              <p className="text-xs md:text-sm text-gray-900 font-medium">
                ✅ استلام فوري عبر الإيميل
              </p>
            </div>
          </div>
        </div>

        {/* Reviews Section - Mobile Optimized */}
        <div className="bg-white rounded-lg shadow-sm p-4 md:p-6 lg:p-8 mb-4 md:mb-6">
          <h3 className="text-lg md:text-xl lg:text-2xl font-bold text-center text-gray-900 mb-4 md:mb-6 lg:mb-8">
            آراء العملاء
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6">
            {reviews.map((review, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 md:p-5">
                <div className="flex items-start gap-2 md:gap-3 mb-2 md:mb-3">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-700 font-semibold flex-shrink-0 text-sm md:text-base">
                    {review.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 text-sm md:text-base">{review.name}</h4>
                    <div className="flex gap-0.5 md:gap-1 mt-0.5 md:mt-1">
                      {[...Array(review.rating)].map((_, i) => (
                        <svg key={i} className="w-3 h-3 md:w-4 md:h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                  <span className="text-[10px] md:text-xs text-gray-500 flex-shrink-0">{review.date}</span>
                </div>
                <p className="text-gray-700 text-xs md:text-sm leading-relaxed">{review.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Error Display - Mobile Optimized */}
        {error && (
          <div className="bg-red-50 border border-red-300 rounded-lg p-3 md:p-4 mb-4 md:mb-6">
            <strong className="block mb-1 md:mb-2 text-red-700 text-sm md:text-base">خطأ في الدفع</strong>
            <p className="text-red-600 text-xs md:text-sm whitespace-pre-wrap">{error}</p>
          </div>
        )}
      </main>

      {/* Footer - Mobile Optimized */}
      <footer className="bg-white border-t border-gray-200 py-6 md:py-10 lg:py-12 mt-8 md:mt-12 lg:mt-16">
        <div className="mx-auto max-w-6xl px-3 md:px-4">
          {/* Logo */}
          <div className="text-center mb-4 md:mb-6 lg:mb-8">
            <h2 className="text-lg md:text-xl lg:text-2xl font-bold text-gray-900">VEGA POWER</h2>
          </div>

          {/* Disclaimers */}
          <div className="text-center space-y-3 md:space-y-4 lg:space-y-6 text-xs md:text-sm max-w-3xl mx-auto">
            <div className="border border-gray-200 rounded-lg p-4 md:p-5 lg:p-6">
              <h3 className="font-semibold text-gray-900 mb-2 md:mb-3 text-sm md:text-base">سياسة الاسترجاع</h3>
              <p className="text-gray-600 leading-relaxed text-xs md:text-sm">
                نظراً لطبيعة المنتج الرقمي، لا يمكن استرجاع المبلغ بعد إرسال البرنامج. 
                يرجى التأكد من رغبتك في الشراء قبل إتمام عملية الدفع.
              </p>
            </div>

            <div className="border border-amber-200 bg-amber-50 rounded-lg p-4 md:p-5 lg:p-6">
              <h3 className="font-semibold text-amber-900 mb-2 md:mb-3 text-sm md:text-base">⚠️ إخلاء مسؤولية</h3>
              <div className="text-amber-800 leading-relaxed text-xs md:text-sm space-y-2">
                <p className="flex items-start gap-2">
                  <span className="text-amber-600">🔹</span>
                  <span>الجدول بدون متابعة</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-amber-600">🔹</span>
                  <span>في حالة وجود أعراض طبية، الرجاء المراجعة مع طبيب صحي لمعرفة التمارين المناسبة لك. جدول التمارين مصمم للأشخاص بدون أعراض طبية ويعتبر جدول عام</span>
                </p>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-4 md:p-5 lg:p-6">
              <p className="text-gray-600 text-xs md:text-sm">
                للاستفسارات والدعم: تواصل معنا عبر واتساب
              </p>
            </div>

            <div className="text-[10px] md:text-xs text-gray-500 pt-4 md:pt-6 border-t border-gray-200">
              <p>© 2024 Vega Power. جميع الحقوق محفوظة</p>
              <p className="mt-1 md:mt-2">دفع آمن عبر MyFatoorah</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

