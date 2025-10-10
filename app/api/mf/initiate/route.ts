import { NextResponse } from "next/server";
import { initiateSession, getCurrencyCode } from "@/lib/myfatoorah";

export async function POST() {
  const price = Number(process.env.PRODUCT_PRICE_SAR || "179");
  const { SessionId, CountryCode } = await initiateSession();
  const currencyCode = await getCurrencyCode(price);
  return NextResponse.json({
    sessionId: SessionId,
    countryCode: CountryCode,
    currencyCode,
    price,
  });
}

