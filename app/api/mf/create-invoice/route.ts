import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    // Get amount, currency, and customer info from request body
    const body = await req.json();
    const { 
      amount, 
      currency = "SAR",
      customerName = "Vega Customer",
      customerEmail = "customer@vegapower.sa",
      customerPhone = "",
      productName = "Vega Power Training Program",
      productId = "VEGA-PROGRAM-001"
    } = body;

    const BASE = process.env.MF_BASE || "https://api-sa.myfatoorah.com";
    const TOKEN = process.env.MF_TOKEN;
    const PUBLIC_URL = process.env.PUBLIC_URL || "https://vegapowerfitness.com";
    const PRICE = Number(amount);

    if (!TOKEN) {
      console.error("[CreateInvoice] MF_TOKEN not set");
      return NextResponse.json({ error: "Payment configuration error" }, { status: 500 });
    }

    if (!amount || isNaN(PRICE)) {
      console.error("[CreateInvoice] Invalid amount:", amount);
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    console.log("[CreateInvoice] Creating invoice with amount:", PRICE, currency);
    console.log("[CreateInvoice] Product:", productName, "ID:", productId);

    // Use SendPayment endpoint - this is the correct endpoint for creating invoice links
    // It automatically shows all enabled payment methods including Apple Pay
    const payload = {
      InvoiceValue: PRICE,
      CustomerName: customerName,
      CustomerEmail: customerEmail,
      CustomerMobile: customerPhone,
      NotificationOption: "LNK", // Just return the link, don't send notifications
      CallBackUrl: `${PUBLIC_URL}/success`,
      ErrorUrl: `${PUBLIC_URL}/success?error=1`,
      Language: "ar",
      DisplayCurrencyIso: currency,
      UserDefinedField: JSON.stringify({ productId, productName, customerEmail }),
    };

    console.log("[CreateInvoice] SendPayment Payload:", JSON.stringify(payload, null, 2));

    const response = await fetch(`${BASE}/v2/SendPayment`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const responseText = await response.text();
    console.log("[CreateInvoice] SendPayment Response status:", response.status);
    console.log("[CreateInvoice] SendPayment Response:", responseText.substring(0, 500));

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
      console.error("[CreateInvoice] SendPayment error:", data);
      return NextResponse.json({
        error: "Payment gateway error",
        details: data?.Message || data?.Data || "Unknown error",
      }, { status: 500 });
    }

    console.log("[CreateInvoice] Success! InvoiceId:", data.Data?.InvoiceId);

    return NextResponse.json({
      paymentUrl: data.Data?.InvoiceURL,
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

