import { NextRequest, NextResponse } from "next/server";

// Stub for future use: validate signature per MyFatoorah docs,
// then fetch GetPaymentStatus to confirm and reconcile an order.
export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  console.log("MF webhook:", json);
  return NextResponse.json({ ok: true });
}

