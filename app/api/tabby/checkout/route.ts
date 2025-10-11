import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    // Get customer data from request body
    const body = await req.json();
    const { 
      customerName = "Guest Customer", 
      customerPhone = "512345678", 
      customerEmail = "order@vegapower.sa",
      country = "SA",
      currency = "SAR",
      amount = 110
    } = body;
    
    // Select Tabby credentials based on country
    let TABBY_API_KEY, TABBY_MERCHANT_CODE, TABBY_BASE_URL;
    
    if (country === 'KW') {
      // Kuwait - test credentials require dev URL
      TABBY_API_KEY = process.env.TABBY_KW_API_KEY || "sk_test_01904486-a42b-789f-08fe-02734c1a2789";
      TABBY_MERCHANT_CODE = process.env.TABBY_KW_MERCHANT_CODE || "lll";
      TABBY_BASE_URL = process.env.TABBY_KW_BASE_URL || "https://api.tabby.dev";
    } else if (country === 'AE') {
      // UAE - test credentials require dev URL
      TABBY_API_KEY = process.env.TABBY_AE_API_KEY || "sk_test_0190589c-b195-a2cb-257b-432e1d918890";
      TABBY_MERCHANT_CODE = process.env.TABBY_AE_MERCHANT_CODE || "oii";
      TABBY_BASE_URL = process.env.TABBY_AE_BASE_URL || "https://api.tabby.dev";
    } else {
      // Saudi Arabia production credentials (default)
      TABBY_API_KEY = process.env.TABBY_API_KEY || "sk_5c33b116-91d9-488a-ad30-5c838853f68b";
      TABBY_MERCHANT_CODE = process.env.TABBY_MERCHANT_CODE || "default";
      TABBY_BASE_URL = process.env.TABBY_BASE_URL || "https://api.tabby.ai";
    }
    
    const PUBLIC_URL = process.env.PUBLIC_URL || "http://localhost:3000";
    const PRICE = Number(amount);
    
    console.log("[Tabby] ===== ENVIRONMENT CHECK =====");
    console.log("[Tabby] Country:", country);
    console.log("[Tabby] Currency:", currency);
    console.log("[Tabby] Amount:", PRICE);
    console.log("[Tabby] Using base URL:", TABBY_BASE_URL);
    console.log("[Tabby] API Key present:", !!TABBY_API_KEY);
    console.log("[Tabby] Merchant Code:", TABBY_MERCHANT_CODE);
    console.log("[Tabby] ===============================");

    if (!TABBY_API_KEY || !TABBY_MERCHANT_CODE) {
      console.error("[Tabby] API key or merchant code not set");
      return NextResponse.json({ error: "Tabby configuration error" }, { status: 500 });
    }

    // Generate unique order reference
    const orderRef = `VP-TABBY-${Date.now()}`;
    
    console.log("[Tabby] Creating checkout session for order:", orderRef);

    // Step 1: Check eligibility first (optional but recommended)
    const eligibilityPayload = {
      payment: {
        amount: PRICE.toString(),
        currency: currency,
        buyer: {
          phone: customerPhone,
          email: customerEmail,
        },
      },
      merchant_code: TABBY_MERCHANT_CODE,
    };

    console.log("[Tabby] Checking eligibility...");
    console.log("[Tabby] Eligibility payload:", JSON.stringify(eligibilityPayload, null, 2));

    const eligibilityResponse = await fetch(`${TABBY_BASE_URL}/api/v2/checkout`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${TABBY_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(eligibilityPayload),
    });

    const eligibilityText = await eligibilityResponse.text();
    console.log("[Tabby] Eligibility response status:", eligibilityResponse.status);
    console.log("[Tabby] Eligibility response:", eligibilityText);

    let eligibilityData;
    try {
      eligibilityData = JSON.parse(eligibilityText);
    } catch (e) {
      console.error("[Tabby] Failed to parse eligibility response");
      return NextResponse.json({
        error: "Invalid response from Tabby",
        details: eligibilityText.substring(0, 200),
      }, { status: 500 });
    }

    // Check if customer is eligible
    if (eligibilityData.status === "rejected") {
      console.log("[Tabby] Customer not eligible for Tabby");
      return NextResponse.json({
        error: "غير مؤهل للدفع عبر Tabby",
        details: "عذراً، أنت غير مؤهل للدفع عبر Tabby في الوقت الحالي. يرجى استخدام طريقة دفع أخرى.",
      }, { status: 400 });
    }

    // Step 2: Create full payment session
    const checkoutPayload = {
      payment: {
        amount: PRICE.toString(),
        currency: currency,
        description: "Vega Power Training Program",
        buyer: {
          phone: customerPhone,
          email: customerEmail,
          name: customerName,
        },
        shipping_address: {
          city: country === 'SA' ? "Riyadh" : country === 'KW' ? "Kuwait City" : country === 'AE' ? "Dubai" : "Doha",
          address: "To be provided",
          zip: "11564",
        },
        order: {
          tax_amount: "0.00",
          shipping_amount: "0.00",
          discount_amount: "0.00",
          reference_id: orderRef,
          items: [
            {
              title: "برنامج Vega Power التدريبي",
              description: "Digital training program",
              quantity: 1,
              unit_price: PRICE.toString(),
              discount_amount: "0.00",
              reference_id: "VEGA-PROGRAM-001",
              image_url: `${PUBLIC_URL}/vega-program.jpg`,
              product_url: PUBLIC_URL,
              category: "Digital Goods",
            },
          ],
        },
        buyer_history: {
          registered_since: new Date().toISOString(),
          loyalty_level: 0,
        },
        order_history: [
          {
            purchased_at: new Date().toISOString(),
            amount: "0.00",
            status: "new",
          },
        ],
        meta: {
          order_id: orderRef,
          customer: "Vega Power Customer",
        },
      },
      lang: "ar",
      merchant_code: TABBY_MERCHANT_CODE,
      merchant_urls: {
        success: `${PUBLIC_URL}/success?payment=tabby&order_id=${orderRef}`,
        cancel: `${PUBLIC_URL}?canceled=1`,
        failure: `${PUBLIC_URL}/success?error=1&payment=tabby`,
      },
    };

    console.log("[Tabby] ===== CHECKOUT REQUEST =====");
    console.log("[Tabby] Endpoint:", `${TABBY_BASE_URL}/api/v2/checkout`);
    console.log("[Tabby] Payload:", JSON.stringify(checkoutPayload, null, 2));
    console.log("[Tabby] ===============================");

    const checkoutResponse = await fetch(`${TABBY_BASE_URL}/api/v2/checkout`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${TABBY_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(checkoutPayload),
    });

    const checkoutText = await checkoutResponse.text();
    console.log("[Tabby] Checkout response status:", checkoutResponse.status);
    console.log("[Tabby] Checkout response:", checkoutText);

    let checkoutData;
    try {
      checkoutData = JSON.parse(checkoutText);
    } catch (e) {
      console.error("[Tabby] Failed to parse checkout response");
      return NextResponse.json({
        error: "Invalid response from Tabby",
        details: checkoutText.substring(0, 200),
      }, { status: 500 });
    }

    if (!checkoutResponse.ok || checkoutData.status === "rejected") {
      console.error("[Tabby] Checkout failed:", checkoutData);
      return NextResponse.json({
        error: "Tabby checkout error",
        details: checkoutData?.message || "فشل إنشاء جلسة الدفع",
        raw_error: checkoutData,
      }, { status: 500 });
    }

    console.log("[Tabby] Success! Payment ID:", checkoutData.payment?.id);
    console.log("[Tabby] Checkout URL:", checkoutData.configuration?.available_products?.installments?.[0]?.web_url);

    // Get the web URL from the response
    const webUrl = checkoutData.configuration?.available_products?.installments?.[0]?.web_url;

    if (!webUrl) {
      console.error("[Tabby] No web URL in response");
      return NextResponse.json({
        error: "Failed to get payment URL",
        details: "لم يتم الحصول على رابط الدفع من Tabby",
      }, { status: 500 });
    }

    return NextResponse.json({
      paymentUrl: webUrl,
      paymentId: checkoutData.payment?.id,
      orderRef: orderRef,
    });
  } catch (error: any) {
    console.error("[Tabby] Exception:", error);
    return NextResponse.json({
      error: "Failed to create Tabby checkout",
      details: error.message,
    }, { status: 500 });
  }
}

