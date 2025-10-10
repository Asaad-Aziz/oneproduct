import { NextResponse } from "next/server";
import { initiateSession, getCurrencyCode } from "@/lib/myfatoorah";

export async function POST() {
  try {
    // Check if MF_TOKEN is set
    if (!process.env.MF_TOKEN) {
      console.error("MF_TOKEN environment variable is not set");
      return NextResponse.json({ error: "Payment configuration error" }, { status: 500 });
    }

    const price = Number(process.env.PRODUCT_PRICE_SAR || "179");
    const { SessionId, CountryCode } = await initiateSession();
    const currencyCode = await getCurrencyCode(price);
    return NextResponse.json({
      sessionId: SessionId,
      countryCode: CountryCode,
      currencyCode,
      price,
    });
  } catch (error: any) {
    console.error("Error initiating payment:", error);
    return NextResponse.json({ 
      error: "Failed to initiate payment", 
      details: error.message 
    }, { status: 500 });
  }
}

