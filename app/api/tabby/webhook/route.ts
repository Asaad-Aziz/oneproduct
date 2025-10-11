import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const TABBY_API_KEY = process.env.TABBY_API_KEY;
  const TABBY_BASE_URL = process.env.TABBY_BASE_URL || "https://api.tabby.ai";

  try {
    const body = await req.json();
    console.log("[Tabby Webhook] Received notification:", JSON.stringify(body, null, 2));

    const { id: paymentId, status } = body;

    if (!paymentId || !status) {
      console.error("[Tabby Webhook] Missing payment ID or status");
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    // Verify payment status with Tabby API (always verify!)
    console.log(`[Tabby Webhook] Verifying payment ${paymentId} with status ${status}`);
    
    const verifyResponse = await fetch(`${TABBY_BASE_URL}/api/v2/payments/${paymentId}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${TABBY_API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    const paymentData = await verifyResponse.json();
    console.log("[Tabby Webhook] Payment verification response:", JSON.stringify(paymentData, null, 2));

    if (!verifyResponse.ok) {
      console.error("[Tabby Webhook] Failed to verify payment");
      return NextResponse.json({ error: "Failed to verify payment" }, { status: 500 });
    }

    const verifiedStatus = paymentData.status;
    console.log(`[Tabby Webhook] Verified status: ${verifiedStatus}`);

    // Handle different payment statuses
    switch (verifiedStatus) {
      case "AUTHORIZED":
        console.log(`[Tabby Webhook] Payment ${paymentId} authorized. Capturing...`);
        
        // Capture the payment
        const capturePayload = {
          amount: paymentData.amount,
          reference_id: paymentData.order?.reference_id || `CAPTURE-${Date.now()}`,
        };

        const captureResponse = await fetch(`${TABBY_BASE_URL}/api/v2/payments/${paymentId}/captures`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${TABBY_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(capturePayload),
        });

        const captureData = await captureResponse.json();
        console.log("[Tabby Webhook] Capture response:", JSON.stringify(captureData, null, 2));

        if (!captureResponse.ok) {
          console.error(`[Tabby Webhook] Failed to capture payment ${paymentId}`);
          return NextResponse.json({ error: "Failed to capture payment" }, { status: 500 });
        }

        console.log(`[Tabby Webhook] Payment ${paymentId} captured successfully.`);
        // TODO: Fulfill order here (send WhatsApp message, email, etc.)
        break;

      case "CLOSED":
        console.log(`[Tabby Webhook] Payment ${paymentId} already closed/captured.`);
        // TODO: Confirm fulfillment if not already done
        break;

      case "REJECTED":
        console.log(`[Tabby Webhook] Payment ${paymentId} rejected.`);
        // TODO: Handle rejected payment
        break;

      case "EXPIRED":
        console.log(`[Tabby Webhook] Payment ${paymentId} expired.`);
        // TODO: Handle expired payment
        break;

      case "CANCELED":
        console.log(`[Tabby Webhook] Payment ${paymentId} canceled by customer.`);
        // TODO: Handle cancellation
        break;

      default:
        console.log(`[Tabby Webhook] Unhandled status for payment ${paymentId}: ${verifiedStatus}`);
    }

    return NextResponse.json({ message: "Webhook processed successfully" }, { status: 200 });
  } catch (error: any) {
    console.error("[Tabby Webhook] Exception:", error);
    return NextResponse.json({ 
      error: "Webhook processing failed", 
      details: error.message 
    }, { status: 500 });
  }
}

