import { NextResponse } from "next/server";

export async function POST() {
  try {
    const TAMARA_API_TOKEN = process.env.TAMARA_API_TOKEN;
    // Use sandbox by default for testing, change to https://api.tamara.co for production
    const TAMARA_BASE_URL = process.env.TAMARA_BASE_URL || "https://api-sandbox.tamara.co";
    const PUBLIC_URL = process.env.PUBLIC_URL || "http://localhost:3000";
    const PRICE = Number(process.env.PRODUCT_PRICE_SAR || "110");
    
    console.log("[Tamara] ===== ENVIRONMENT CHECK =====");
    console.log("[Tamara] PRODUCT_PRICE_SAR env var:", process.env.PRODUCT_PRICE_SAR);
    console.log("[Tamara] Parsed PRICE:", PRICE);
    console.log("[Tamara] Using base URL:", TAMARA_BASE_URL);
    console.log("[Tamara] Token present:", !!TAMARA_API_TOKEN);
    console.log("[Tamara] Token length:", TAMARA_API_TOKEN?.length);
    console.log("[Tamara] ===============================");

    if (!TAMARA_API_TOKEN) {
      console.error("[Tamara] API token not set");
      return NextResponse.json({ error: "Tamara configuration error" }, { status: 500 });
    }

    // Tamara minimum amount check (100 SAR for installments)
    const TAMARA_MIN_AMOUNT = 100;
    if (PRICE < TAMARA_MIN_AMOUNT) {
      console.error("[Tamara] ❌ PRICE CHECK FAILED!");
      console.error("[Tamara] process.env.PRODUCT_PRICE_SAR:", process.env.PRODUCT_PRICE_SAR);
      console.error("[Tamara] Calculated PRICE:", PRICE, "Type:", typeof PRICE);
      console.error("[Tamara] Required minimum:", TAMARA_MIN_AMOUNT);
      console.error("[Tamara] Comparison result:", PRICE, "<", TAMARA_MIN_AMOUNT, "=", PRICE < TAMARA_MIN_AMOUNT);
      
      return NextResponse.json({
        error: "المبلغ أقل من الحد الأدنى لتمارا",
        details: `تمارا تتطلب حد أدنى ${TAMARA_MIN_AMOUNT} ريال للتقسيط. المبلغ الحالي: ${PRICE} ريال. يرجى استخدام طريقة الدفع الأخرى.`,
        minimum_required: TAMARA_MIN_AMOUNT,
        current_amount: PRICE,
        debug: {
          env_var: process.env.PRODUCT_PRICE_SAR,
          parsed: PRICE,
          type: typeof PRICE
        }
      }, { status: 400 });
    }
    
    console.log("[Tamara] ✅ Price check passed:", PRICE, ">=", TAMARA_MIN_AMOUNT);

    console.log("[Tamara] Creating checkout session with amount:", PRICE, "SAR");

    // Generate unique order reference
    const orderRef = `VP-${Date.now()}`;

    // Create Tamara checkout session
    const payload = {
      order_reference_id: orderRef,
      order_number: orderRef,
      total_amount: {
        amount: PRICE,
        currency: "SAR"
      },
      description: "Vega Power Training Program",
      country_code: "SA",
      payment_type: "PAY_BY_INSTALMENTS", // or "PAY_BY_LATER" for single payment
      locale: "ar_SA",
      items: [
        {
          reference_id: "VEGA-PROGRAM-001",
          type: "Digital",
          name: "برنامج Vega Power التدريبي",
          sku: "VEGA-001",
          quantity: 1,
          total_amount: {
            amount: PRICE,
            currency: "SAR"
          }
        }
      ],
      consumer: {
        first_name: "Vega",
        last_name: "Customer",
        phone_number: "500000000", // Placeholder
        email: "customer@example.com" // Placeholder
      },
      merchant_url: {
        success: `${PUBLIC_URL}/success?payment=tamara&order_id=${orderRef}`,
        failure: `${PUBLIC_URL}/success?error=1&payment=tamara`,
        cancel: `${PUBLIC_URL}?canceled=1`,
        notification: `${PUBLIC_URL}/api/tamara/webhook`
      },
      shipping_address: {
        first_name: "Vega",
        last_name: "Customer",
        line1: "Digital Delivery",
        city: "Riyadh",
        country_code: "SA"
      },
      platform: "Web"
    };

    console.log("[Tamara] Checkout payload:", JSON.stringify(payload, null, 2));

    const response = await fetch(`${TAMARA_BASE_URL}/checkout`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${TAMARA_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const responseText = await response.text();
    console.log("[Tamara] Response status:", response.status);
    console.log("[Tamara] Response headers:", Object.fromEntries(response.headers.entries()));
    console.log("[Tamara] Full response body:", responseText);

    let data;
    try {
      data = JSON.parse(responseText);
    } catch (e) {
      console.error("[Tamara] Failed to parse response as JSON");
      console.error("[Tamara] Raw response:", responseText);
      return NextResponse.json({
        error: "Invalid response from Tamara",
        details: responseText.substring(0, 200),
      }, { status: 500 });
    }

    if (!response.ok) {
      console.error("[Tamara] Checkout error - Full response:", JSON.stringify(data, null, 2));
      console.error("[Tamara] Error details:", {
        message: data?.message,
        errors: data?.errors,
        error: data?.error,
        error_code: data?.error_code,
        status: response.status
      });
      
      // Check for minimum amount error
      if (data?.message?.includes("minimum") || data?.errors) {
        return NextResponse.json({
          error: "المبلغ أقل من الحد الأدنى لتمارا",
          details: "تمارا تتطلب حد أدنى 100 ريال للتقسيط. يرجى استخدام طريقة الدفع الأخرى.",
          minimum_required: 100,
        }, { status: 400 });
      }
      
      return NextResponse.json({
        error: "Tamara checkout error",
        details: data?.message || JSON.stringify(data?.errors) || JSON.stringify(data?.error) || "Unknown error",
        raw_error: data,
        status_code: response.status,
        sent_payload: {
          amount: PRICE,
          base_url: TAMARA_BASE_URL,
          has_token: !!TAMARA_API_TOKEN,
          token_length: TAMARA_API_TOKEN?.length
        }
      }, { status: 500 });
    }

    console.log("[Tamara] Success! Order ID:", data.order_id);
    console.log("[Tamara] Checkout URL:", data.checkout_url);

    return NextResponse.json({
      paymentUrl: data.checkout_url,
      orderId: data.order_id,
      orderRef: orderRef,
    });
  } catch (error: any) {
    console.error("[Tamara] Exception:", error);
    return NextResponse.json({
      error: "Failed to create Tamara checkout",
      details: error.message,
    }, { status: 500 });
  }
}

