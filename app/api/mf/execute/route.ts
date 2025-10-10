import { NextRequest, NextResponse } from "next/server";
import { executePayment } from "@/lib/myfatoorah";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId, amount } = body || {};
    if (!sessionId || !amount) return NextResponse.json({ error: "Missing params" }, { status: 400 });

    const base = process.env.PUBLIC_URL || "http://localhost:8888";
    const data = await executePayment(
      sessionId,
      Number(amount),
      `${base}/success`,
      `${base}/success?error=1`
    );
    return NextResponse.json({ paymentUrl: data.PaymentURL });
  } catch (error: any) {
    console.error("Error executing payment:", error);
    return NextResponse.json({ 
      error: "Failed to execute payment", 
      details: error.message 
    }, { status: 500 });
  }
}

