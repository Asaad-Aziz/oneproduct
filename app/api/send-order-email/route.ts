import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

export async function POST(req: NextRequest) {
  // Initialize Resend with API key check
  if (!process.env.RESEND_API_KEY) {
    console.error("[Email] RESEND_API_KEY not configured");
    return NextResponse.json({ 
      error: "Email service not configured" 
    }, { status: 500 });
  }
  
  const resend = new Resend(process.env.RESEND_API_KEY);
  try {
    const body = await req.json();
    const { 
      customerEmail, 
      customerName, 
      orderId, 
      productName, 
      amount, 
      currency,
      paymentMethod 
    } = body;

    console.log("[Email] Sending order confirmation to:", customerEmail);

    // Send email using Resend
    const { data, error } = await resend.emails.send({
      from: "Vega Power <orders@vegapower.sa>", // Update this to your verified domain
      to: [customerEmail],
      subject: `✅ تأكيد طلبك - Vega Power #${orderId}`,
      html: `
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              background-color: #f9fafb;
              margin: 0;
              padding: 20px;
              direction: rtl;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              background-color: #ffffff;
              border-radius: 12px;
              overflow: hidden;
              box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .header {
              background: linear-gradient(135deg, #ec4899 0%, #f43f5e 100%);
              color: white;
              padding: 30px 20px;
              text-align: center;
            }
            .header h1 {
              margin: 0;
              font-size: 28px;
              font-weight: bold;
            }
            .content {
              padding: 30px 20px;
            }
            .success-icon {
              text-align: center;
              font-size: 64px;
              margin-bottom: 20px;
            }
            .order-details {
              background-color: #f9fafb;
              border-radius: 8px;
              padding: 20px;
              margin: 20px 0;
            }
            .order-row {
              display: flex;
              justify-content: space-between;
              padding: 10px 0;
              border-bottom: 1px solid #e5e7eb;
            }
            .order-row:last-child {
              border-bottom: none;
            }
            .order-label {
              color: #6b7280;
              font-size: 14px;
            }
            .order-value {
              color: #111827;
              font-weight: 600;
              font-size: 14px;
            }
            .whatsapp-button {
              display: inline-block;
              background-color: #25d366;
              color: white;
              text-decoration: none;
              padding: 14px 28px;
              border-radius: 8px;
              font-weight: 600;
              margin: 20px 0;
              text-align: center;
            }
            .footer {
              background-color: #f9fafb;
              padding: 20px;
              text-align: center;
              font-size: 12px;
              color: #6b7280;
            }
            .footer a {
              color: #ec4899;
              text-decoration: none;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>VEGA POWER</h1>
            </div>
            
            <div class="content">
              <div class="success-icon">✅</div>
              
              <h2 style="text-align: center; color: #111827; margin-bottom: 10px;">تم استلام طلبك بنجاح!</h2>
              <p style="text-align: center; color: #6b7280; font-size: 16px;">مرحباً ${customerName}،</p>
              <p style="text-align: center; color: #6b7280; font-size: 16px;">
                شكراً لك على طلبك. سنرسل لك البرنامج التدريبي عبر واتساب خلال دقائق.
              </p>

              <div class="order-details">
                <h3 style="margin-top: 0; color: #111827;">تفاصيل الطلب</h3>
                
                <div class="order-row">
                  <span class="order-label">رقم الطلب:</span>
                  <span class="order-value">#${orderId}</span>
                </div>
                
                <div class="order-row">
                  <span class="order-label">البرنامج:</span>
                  <span class="order-value">${productName}</span>
                </div>
                
                <div class="order-row">
                  <span class="order-label">المبلغ المدفوع:</span>
                  <span class="order-value">${amount} ${currency}</span>
                </div>
                
                <div class="order-row">
                  <span class="order-label">طريقة الدفع:</span>
                  <span class="order-value">${paymentMethod === 'myfatoorah' ? 'بطاقة ائتمان' : paymentMethod === 'tabby' ? 'Tabby' : 'Tamara'}</span>
                </div>
              </div>

              <div style="text-align: center; margin: 30px 0;">
                <a href="https://wa.me/9665XXXXXXXX?text=${encodeURIComponent(`مرحباً، رقم طلبي: ${orderId}`)}" class="whatsapp-button">
                  📱 تواصل معنا عبر واتساب
                </a>
              </div>

              <div style="background-color: #fef3c7; border-radius: 8px; padding: 15px; margin: 20px 0; text-align: center;">
                <p style="margin: 0; color: #92400e; font-size: 14px;">
                  💡 <strong>نصيحة:</strong> احفظ رقم طلبك للرجوع إليه عند التواصل معنا
                </p>
              </div>

              <p style="text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px;">
                في حال وجود أي استفسار، لا تتردد في التواصل معنا عبر واتساب
              </p>
            </div>

            <div class="footer">
              <p>© 2024 Vega Power. جميع الحقوق محفوظة</p>
              <p style="margin-top: 10px;">
                <a href="https://oneproducta.netlify.app">زيارة الموقع</a>
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error("[Email] Error sending email:", error);
      return NextResponse.json({ error: "Failed to send email", details: error }, { status: 500 });
    }

    console.log("[Email] Email sent successfully:", data);
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("[Email] Exception:", error);
    return NextResponse.json({ 
      error: "Failed to send order confirmation email", 
      details: error.message 
    }, { status: 500 });
  }
}

