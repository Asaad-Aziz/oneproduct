import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

// Product configurations with download links
const PRODUCTS = {
  'weight-loss-gym': {
    name: 'بكج خسارة الوزن وشد الجسم المتكامل للنادي',
    description: 'برنامج تدريبي شامل لخسارة الوزن وشد الجسم باستخدام أجهزة النادي',
    downloadLink: 'https://drive.google.com/drive/folders/1U4H2vRT0u_-Xy2IRjzPJj3Ai2dMCGUNI?usp=sharing',
    image: 'https://vegapowerfitness.com/7.png',
    features: [
      '✓ 8 أسابيع من تمارين المقاومة والكارديو',
      '✓ نظام غذائي متوازن لحرق الدهون',
      '✓ جداول تمارين مفصلة بالأجهزة والأوزان',
      '✓ شرح مصور لكل تمرين',
    ]
  },
  'weight-loss-home': {
    name: 'بكج خسارة الوزن وشد الجسم المتكامل للمنزل',
    description: 'برنامج تدريبي شامل لخسارة الوزن وشد الجسم في المنزل بدون معدات',
    downloadLink: 'https://drive.google.com/drive/folders/1izxygEyZCaDlJYEvlF1lo5rFot_PztJ8?usp=sharing',
    image: 'https://vegapowerfitness.com/8.png',
    features: [
      '✓ 8 أسابيع من تمارين وزن الجسم',
      '✓ نظام غذائي سهل التحضير',
      '✓ تمارين فعالة بدون معدات',
      '✓ مناسب لجميع المستويات',
    ]
  },
  'bulking-gym': {
    name: 'بكج التضخيم ورسم الجسم المتكامل للنادي',
    description: 'برنامج متقدم لبناء العضلات ورسم الجسم باستخدام أجهزة النادي',
    downloadLink: 'https://drive.google.com/drive/folders/1WxGJKn9qBS_tWzNlvbHLFx-8onEIvGZe?usp=sharing',
    image: 'https://vegapowerfitness.com/10.png',
    features: [
      '✓ 8 أسابيع من تمارين بناء العضلات',
      '✓ نظام غذائي عالي البروتين',
      '✓ تقنيات متقدمة بالأوزان الحرة',
      '✓ برنامج مكثف للتضخيم',
    ]
  },
  'bulking-home': {
    name: 'بكج التضخيم ورسم الجسم المتكامل للمنزل',
    description: 'برنامج بناء العضلات باستخدام معدات منزلية بسيطة',
    downloadLink: 'https://drive.google.com/drive/folders/1_44Axmy9AF3_nGJ2QOUUezZEoAHkokIf?usp=sharing',
    image: 'https://vegapowerfitness.com/9.png',
    features: [
      '✓ 8 أسابيع من تمارين منزلية مكثفة',
      '✓ نظام غذائي لبناء العضلات',
      '✓ تمارين بالدمبلز والبار',
      '✓ بدائل منزلية للأجهزة',
    ]
  }
};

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
      productId,
      amount, 
      currency,
      paymentMethod 
    } = body;

    console.log("[Email] Sending order confirmation to:", customerEmail);
    console.log("[Email] Product ID:", productId);

    // Get product details
    const product = PRODUCTS[productId as keyof typeof PRODUCTS] || {
      name: productName,
      description: 'برنامج Vega Power التدريبي',
      downloadLink: 'https://vegapower.sa/download', // Default link
      features: [
        '✓ برنامج تدريبي شامل',
        '✓ نظام غذائي متكامل',
        '✓ دعم عبر واتساب',
      ]
    };

    // Send email using Resend
    const { data, error } = await resend.emails.send({
      from: "Vega Power <orders@vegapowerfitness.com>", // Updated to match new domain
      to: [customerEmail],
      subject: `✅ تأكيد طلبك - ${product.name} #${orderId}`,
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

              <!-- Product Image -->
              <div style="text-align: center; margin: 25px 0;">
                <img src="${product.image}" alt="${product.name}" style="max-width: 300px; width: 100%; height: auto; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);" />
              </div>

              <div class="order-details">
                <h3 style="margin-top: 0; color: #111827;">تفاصيل الطلب</h3>
                
                <div class="order-row">
                  <span class="order-label">رقم الطلب:</span>
                  <span class="order-value">#${orderId}</span>
                </div>
                
                <div class="order-row">
                  <span class="order-label">البرنامج:</span>
                  <span class="order-value">${product.name}</span>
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

              <!-- Product Features -->
              <div style="background-color: #f0fdf4; border: 2px solid #22c55e; border-radius: 8px; padding: 20px; margin: 25px 0; text-align: right;">
                <h3 style="margin-top: 0; color: #166534; font-size: 18px; margin-bottom: 15px;">📦 محتويات البرنامج</h3>
                <p style="color: #166534; font-size: 14px; margin-bottom: 12px;">${product.description}</p>
                ${product.features.map(feature => `
                  <p style="margin: 8px 0; color: #166534; font-size: 14px;">${feature}</p>
                `).join('')}
              </div>

              <!-- Download Button -->
              <div style="text-align: center; margin: 30px 0;">
                <a href="${product.downloadLink}" style="display: inline-block; background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); color: white; text-decoration: none; padding: 16px 32px; border-radius: 8px; font-weight: 600; margin-bottom: 15px; font-size: 16px;">
                  📥 تحميل البرنامج الآن
                </a>
                <p style="margin: 10px 0 0 0; color: #6b7280; font-size: 12px;">انقر على الزر أعلاه لتحميل برنامجك التدريبي</p>
              </div>

                  <div style="text-align: center; margin: 20px 0;">
                    <a href="https://wa.me/966580959739?text=${encodeURIComponent(`مرحباً، رقم طلبي: ${orderId}`)}" class="whatsapp-button">
                      📱 تواصل معنا عبر واتساب
                    </a>
                  </div>

                  <div style="background-color: #fef3c7; border-radius: 8px; padding: 15px; margin: 20px 0; text-align: center;">
                    <p style="margin: 0; color: #92400e; font-size: 14px;">
                      💡 <strong>نصيحة:</strong> احفظ رقم طلبك للرجوع إليه عند التواصل معنا
                    </p>
                  </div>

                  <div style="background-color: #fff3cd; border: 2px solid #ffc107; border-radius: 8px; padding: 15px; margin: 20px 0; text-align: center;">
                    <p style="margin: 0; color: #856404; font-size: 14px;">
                      <strong>⚠️ ملاحظة مهمة:</strong><br>
                      إذا لم تجد هذا الإيميل في صندوق الوارد، يرجى التحقق من <strong>مجلد الرسائل غير المرغوب فيها (Spam)</strong>
                    </p>
                  </div>

                  <p style="text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px;">
                    في حال وجود أي استفسار، لا تتردد في التواصل معنا عبر واتساب
                  </p>
            </div>

            <div class="footer">
              <p>© 2024 Vega Power. جميع الحقوق محفوظة</p>
              <p style="margin-top: 10px;">
                <a href="https://vegapowerfitness.com">زيارة الموقع</a>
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

