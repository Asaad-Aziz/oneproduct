const BASE = process.env.MF_BASE || "https://api.myfatoorah.com";
const KEY = process.env.MF_TOKEN!; // LIVE Bearer token

async function mfFetch(path: string, body: any) {
  const r = await fetch(`${BASE}/v2/${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const json = await r.json();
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
  const res = await mfFetch("ExecutePayment", {
    SessionId: sessionId,
    InvoiceValue: invoiceValue,
    CallBackUrl: callbackUrl,
    ErrorUrl: errorUrl,
  });
  return res.Data as { PaymentURL: string };
}

