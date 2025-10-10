const BASE = process.env.MF_BASE || "https://api-sa.myfatoorah.com";
const KEY = process.env.MF_TOKEN!; // LIVE Bearer token

async function mfFetch(path: string, body: any) {
  console.log(`[MyFatoorah] Calling ${path} with base: ${BASE}`);
  
  if (!KEY) {
    throw new Error("MF_TOKEN environment variable is not set");
  }

  const url = `${BASE}/v2/${path}`;
  console.log(`[MyFatoorah] Full URL: ${url}`);

  const r = await fetch(url, {
    method: "POST",
    headers: { 
      Authorization: `Bearer ${KEY}`, 
      "Content-Type": "application/json" 
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  console.log(`[MyFatoorah] Response status: ${r.status}`);
  console.log(`[MyFatoorah] Response headers:`, Object.fromEntries(r.headers.entries()));

  // Get the response text first to handle non-JSON responses
  const responseText = await r.text();
  console.log(`[MyFatoorah] Response body (first 500 chars):`, responseText.substring(0, 500));

  // Try to parse as JSON
  let json;
  try {
    json = JSON.parse(responseText);
  } catch (e) {
    throw new Error(`MyFatoorah ${path} returned invalid JSON. Status: ${r.status}. Response: ${responseText.substring(0, 200)}`);
  }

  if (!r.ok || json?.IsSuccess === false) {
    throw new Error(`MyFatoorah ${path} failed: ${r.status} ${JSON.stringify(json)}`);
  }
  
  return json;
}

// InitiateSession -> SessionId, CountryCode
export async function initiateSession() {
  const res = await mfFetch("InitiateSession", { CountryCode: "SAU" });
  return res.Data as { SessionId: string; CountryCode: string };
}

// Optional helper to determine currency (kept simple: SAR)
export async function getCurrencyCode(invoiceValue: number) {
  try {
    const res = await mfFetch("InitiatePayment", { InvoiceAmount: invoiceValue, CurrencyIso: "SAR" });
    const m = res.Data?.PaymentMethods?.[0];
    return m?.PaymentCurrencyIso ?? "SAR";
  } catch {
    return "SAR";
  }
}

export async function executePayment(sessionId: string, invoiceValue: number, callbackUrl: string, errorUrl: string) {
  const payload = {
    SessionId: sessionId,
    InvoiceValue: invoiceValue,
    CallBackUrl: callbackUrl,
    ErrorUrl: errorUrl,
  };
  
  console.log("[MyFatoorah] ExecutePayment payload:", payload);
  
  const res = await mfFetch("ExecutePayment", payload);
  return res.Data as { PaymentURL: string; InvoiceId: number };
}

