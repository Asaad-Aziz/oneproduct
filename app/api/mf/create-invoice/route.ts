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

    // Step 1: InitiatePayment to get payment methods and invoice ID
    const initiatePayload = {
      InvoiceAmount: PRICE,
      CurrencyIso: "SAR",
    };

    console.log("[CreateInvoice] InitiatePayment Payload:", JSON.stringify(initiatePayload, null, 2));

    const initiateResponse = await fetch(`${BASE}/v2/InitiatePayment`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(initiatePayload),
    });

    const initiateText = await initiateResponse.text();
    console.log("[CreateInvoice] InitiatePayment Response status:", initiateResponse.status);
    console.log("[CreateInvoice] InitiatePayment Response:", initiateText.substring(0, 500));

    let initiateData;
    try {
      initiateData = JSON.parse(initiateText);
    } catch (e) {
      console.error("[CreateInvoice] Failed to parse InitiatePayment response");
      return NextResponse.json({
        error: "Invalid response from payment gateway",
        details: initiateText.substring(0, 200),
      }, { status: 500 });
    }

    if (!initiateResponse.ok || initiateData?.IsSuccess === false) {
      console.error("[CreateInvoice] InitiatePayment error:", initiateData);
      return NextResponse.json({
        error: "Payment gateway error",
        details: initiateData?.Message || initiateData?.Data || "Unknown error",
      }, { status: 500 });
    }

    // Get available payment methods
    const paymentMethods = initiateData.Data?.PaymentMethods;
    if (!paymentMethods || paymentMethods.length === 0) {
      console.error("[CreateInvoice] No payment methods available");
      return NextResponse.json({
        error: "No payment methods available",
        details: "Please check your MyFatoorah account configuration",
      }, { status: 500 });
    }

    // Log all available payment methods for debugging
    console.log("[CreateInvoice] Available payment methods:", 
      paymentMethods.map((pm: any) => ({ 
        id: pm.PaymentMethodId, 
        name: pm.PaymentMethodEn,
        nameAr: pm.PaymentMethodAr
      }))
    );

    // Look for "All Payment Methods" option (usually ID 20, 1, or 2)
    // This shows all available payment methods including Apple Pay, Google Pay, etc.
    let paymentMethodId = paymentMethods.find((pm: any) => 
      pm.PaymentMethodEn?.toLowerCase().includes("all") || 
      pm.PaymentMethodAr?.includes("جميع") ||
      pm.IsDirectPayment === false
    )?.PaymentMethodId;

    // If "All Payment Methods" not found, use the first available
    if (!paymentMethodId) {
      paymentMethodId = paymentMethods[0].PaymentMethodId;
    }

    console.log("[CreateInvoice] Using PaymentMethodId:", paymentMethodId, 
      "- This should show all payment options including Apple Pay");

    // Step 2: ExecutePayment to get the payment URL
    // Don't specify PaymentMethodId - let MyFatoorah show all enabled payment methods
    const executePayload = {
      // PaymentMethodId: paymentMethodId, // Omitting this shows all enabled methods
      InvoiceValue: PRICE,
      CallBackUrl: `${PUBLIC_URL}/success`,
      ErrorUrl: `${PUBLIC_URL}/success?error=1`,
      Language: "ar",
      DisplayCurrencyIso: "SAR",
    };

    console.log("[CreateInvoice] ExecutePayment Payload:", JSON.stringify(executePayload, null, 2));

    const executeResponse = await fetch(`${BASE}/v2/ExecutePayment`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(executePayload),
    });

    const executeText = await executeResponse.text();
    console.log("[CreateInvoice] ExecutePayment Response status:", executeResponse.status);
    console.log("[CreateInvoice] ExecutePayment Response:", executeText.substring(0, 500));

    let executeData;
    try {
      executeData = JSON.parse(executeText);
    } catch (e) {
      console.error("[CreateInvoice] Failed to parse ExecutePayment response");
      return NextResponse.json({
        error: "Invalid response from payment gateway",
        details: executeText.substring(0, 200),
      }, { status: 500 });
    }

    if (!executeResponse.ok || executeData?.IsSuccess === false) {
      console.error("[CreateInvoice] ExecutePayment error:", executeData);
      return NextResponse.json({
        error: "Payment gateway error",
        details: executeData?.Message || executeData?.Data || "Unknown error",
      }, { status: 500 });
    }

    console.log("[CreateInvoice] Success! InvoiceId:", executeData.Data?.InvoiceId);

    return NextResponse.json({
      paymentUrl: executeData.Data?.PaymentURL,
      invoiceId: executeData.Data?.InvoiceId,
    });
  } catch (error: any) {
    console.error("[CreateInvoice] Exception:", error);
    return NextResponse.json({
      error: "Failed to create invoice",
      details: error.message,
    }, { status: 500 });
  }
}

