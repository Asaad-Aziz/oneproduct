import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const TAMARA_API_TOKEN = process.env.TAMARA_API_TOKEN;
    const TAMARA_BASE_URL = process.env.TAMARA_BASE_URL || "https://api.tamara.co";
    const TAMARA_NOTIFICATION_TOKEN = process.env.TAMARA_NOTIFICATION_TOKEN;

    // Get tamaraToken from query params or authorization header
    const url = new URL(req.url);
    const tamaraToken = url.searchParams.get('tamaraToken') || 
                        req.headers.get('authorization')?.replace('Bearer ', '');

    console.log("[Tamara Webhook] Received notification");
    console.log("[Tamara Webhook] Token present:", !!tamaraToken);

    // TODO: Verify JWT token with TAMARA_NOTIFICATION_TOKEN
    // For now, we'll log and process

    const payload = await req.json();
    console.log("[Tamara Webhook] Payload:", JSON.stringify(payload, null, 2));

    const { order_id, order_reference_id, event_type } = payload;

    console.log(`[Tamara Webhook] Event: ${event_type}, Order: ${order_id}, Ref: ${order_reference_id}`);

    // Handle different event types
    switch (event_type) {
      case "order_approved":
        console.log("[Tamara Webhook] Order approved! Auto-authorizing...");
        
        // Authorize the order
        if (TAMARA_API_TOKEN) {
          try {
            const authorizeResponse = await fetch(
              `${TAMARA_BASE_URL}/orders/${order_id}/authorise`,
              {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${TAMARA_API_TOKEN}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  order_id: order_id
                }),
              }
            );

            if (authorizeResponse.ok) {
              console.log("[Tamara Webhook] Order authorized successfully");
              
              // For digital goods, immediately capture
              const captureResponse = await fetch(
                `${TAMARA_BASE_URL}/payments/capture`,
                {
                  method: "POST",
                  headers: {
                    Authorization: `Bearer ${TAMARA_API_TOKEN}`,
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    order_id: order_id,
                    total_amount: {
                      amount: Number(process.env.PRODUCT_PRICE_SAR || "5"),
                      currency: "SAR"
                    },
                    shipping_info: {
                      shipped_at: new Date().toISOString(),
                      shipping_company: "Digital Delivery"
                    }
                  }),
                }
              );

              if (captureResponse.ok) {
                console.log("[Tamara Webhook] Order captured successfully - Payment complete!");
                // TODO: Send PDF via WhatsApp here
              } else {
                console.error("[Tamara Webhook] Failed to capture order");
              }
            } else {
              console.error("[Tamara Webhook] Failed to authorize order");
            }
          } catch (error) {
            console.error("[Tamara Webhook] Error in authorize/capture:", error);
          }
        }
        break;

      case "order_authorised":
        console.log("[Tamara Webhook] Order authorised");
        break;

      case "order_captured":
        console.log("[Tamara Webhook] Order captured - Payment confirmed!");
        break;

      case "order_declined":
        console.log("[Tamara Webhook] Order declined");
        break;

      case "order_expired":
        console.log("[Tamara Webhook] Order expired");
        break;

      case "order_canceled":
        console.log("[Tamara Webhook] Order canceled");
        break;

      default:
        console.log("[Tamara Webhook] Unknown event type:", event_type);
    }

    return NextResponse.json({ success: true, received: event_type });
  } catch (error: any) {
    console.error("[Tamara Webhook] Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

