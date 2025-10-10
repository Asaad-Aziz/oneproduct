import { NextResponse } from "next/server";

export async function GET() {
  const mfBase = process.env.MF_BASE;
  const mfToken = process.env.MF_TOKEN;
  const publicUrl = process.env.PUBLIC_URL;
  const price = process.env.PRODUCT_PRICE_SAR;

  return NextResponse.json({
    environment: {
      MF_BASE: mfBase || "NOT SET",
      MF_TOKEN: mfToken ? `${mfToken.substring(0, 20)}...${mfToken.substring(mfToken.length - 10)}` : "NOT SET",
      PUBLIC_URL: publicUrl || "NOT SET",
      PRODUCT_PRICE_SAR: price || "NOT SET",
    },
    tokenLength: mfToken ? mfToken.length : 0,
    baseUrl: mfBase || "https://api-sa.myfatoorah.com (default)",
  });
}

