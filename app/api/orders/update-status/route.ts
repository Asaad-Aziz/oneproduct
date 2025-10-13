import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { orderId, paymentStatus } = body;

    if (!orderId) {
      console.error("[Update Order Status] Missing orderId");
      return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
    }

    console.log("[Update Order Status] Updating order:", orderId, "to status:", paymentStatus);

    // Update order status in Supabase
    const { data, error } = await supabaseAdmin
      .from('orders')
      .update({ 
        payment_status: paymentStatus || 'completed',
        updated_at: new Date().toISOString()
      })
      .eq('order_id', orderId)
      .select();

    if (error) {
      console.error("[Update Order Status] Supabase error:", error);
      return NextResponse.json({ 
        error: "Failed to update order status", 
        details: error.message 
      }, { status: 500 });
    }

    if (!data || data.length === 0) {
      console.warn("[Update Order Status] Order not found:", orderId);
      return NextResponse.json({ 
        error: "Order not found", 
        orderId 
      }, { status: 404 });
    }

    console.log("[Update Order Status] Successfully updated order:", data[0]);
    return NextResponse.json({ 
      message: "Order status updated successfully", 
      order: data[0] 
    }, { status: 200 });

  } catch (error: any) {
    console.error("[Update Order Status] Exception:", error);
    return NextResponse.json({ 
      error: "Failed to process request", 
      details: error.message 
    }, { status: 500 });
  }
}

