import { NextRequest, NextResponse } from "next/server";
import { executePayment } from "@/lib/myfatoorah";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId, amount } = body || {};
    
    console.log("[Execute] Received request:", { sessionId, amount });
    
    if (!sessionId || !amount) {
      console.error("[Execute] Missing required params");
      return NextResponse.json({ error: "Missing sessionId or amount" }, { status: 400 });
    }

    const base = process.env.PUBLIC_URL || "http://localhost:8888";
    console.log("[Execute] Using base URL:", base);
    
    const data = await executePayment(
      sessionId,
      Number(amount),
      `${base}/success`,
      `${base}/success?error=1`
    );
    
    console.log("[Execute] ExecutePayment response:", data);
    
    return NextResponse.json({ 
      paymentUrl: data.PaymentURL,
      invoiceId: data.InvoiceId,
    });
  } catch (error: any) {
    console.error("[Execute] Error executing payment:", error);
    return NextResponse.json({ 
      error: "Failed to execute payment", 
      details: error.message 
    }, { status: 500 });
  }
}

