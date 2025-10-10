import { NextResponse } from "next/server";

export async function POST() {
  try {
    const BASE = process.env.MF_BASE || "https://api-sa.myfatoorah.com";
    const TOKEN = process.env.MF_TOKEN;
    const PUBLIC_URL = process.env.PUBLIC_URL || "http://localhost:3000";
    const PRICE = Number(process.env.PRODUCT_PRICE_SAR || "179");

    if (!TOKEN) {
      console.error("[CreateInvoice] MF_TOKEN not set");
      return NextResponse.json({ error: "Payment configuration error" }, { status: 500 });
    }

    console.log("[CreateInvoice] Creating invoice with amount:", PRICE);

    // Call ExecutePayment directly (redirect method doesn't need InitiateSession)
    const response = await fetch(`${BASE}/v2/ExecutePayment`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        InvoiceValue: PRICE,
        CallBackUrl: `${PUBLIC_URL}/success`,
        ErrorUrl: `${PUBLIC_URL}/success?error=1`,
        Language: "ar",
        DisplayCurrencyIso: "SAR",
      }),
    });

    const responseText = await response.text();
    console.log("[CreateInvoice] Response status:", response.status);
    console.log("[CreateInvoice] Response body:", responseText.substring(0, 500));

    let data;
    try {
      data = JSON.parse(responseText);
    } catch (e) {
      console.error("[CreateInvoice] Failed to parse response as JSON");
      return NextResponse.json({
        error: "Invalid response from payment gateway",
        details: responseText.substring(0, 200),
      }, { status: 500 });
    }

    if (!response.ok || data?.IsSuccess === false) {
      console.error("[CreateInvoice] Payment gateway error:", data);
      return NextResponse.json({
        error: "Payment gateway error",
        details: data?.Message || data?.Data || "Unknown error",
      }, { status: 500 });
    }

    console.log("[CreateInvoice] Success! InvoiceId:", data.Data?.InvoiceId);

    return NextResponse.json({
      paymentUrl: data.Data?.PaymentURL,
      invoiceId: data.Data?.InvoiceId,
    });
  } catch (error: any) {
    console.error("[CreateInvoice] Exception:", error);
    return NextResponse.json({
      error: "Failed to create invoice",
      details: error.message,
    }, { status: 500 });
  }
}

