export default function SuccessPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const error = searchParams?.error;
  const paymentId = searchParams?.paymentId as string;
  const orderId = (searchParams?.Id as string) || paymentId || `VP-${Date.now()}`;

  const waText = encodeURIComponent(`ارسل_لي_البرنامج رقم الطلب: ${orderId}`);
  const waUrl  = `https://wa.me/9665XXXXXXXX?text=${waText}`; // TODO: put your WhatsApp phone in E.164

  return (
    <main className="mx-auto max-w-xl p-8 text-center">
      <h1 className="text-2xl font-semibold mb-2">
        {error ? "فشل الدفع ❌" : "تم الدفع بنجاح ✅"}
      </h1>
      <p className="mb-6">
        {error ? "حدث خطأ أثناء عملية الدفع. يرجى المحاولة مرة أخرى." : "اضغطي الزر لطلب استلام البرنامج عبر واتساب."}
      </p>
      {!error && (
        <>
          <div className="mb-4 text-sm text-gray-600">
            رقم الطلب: <span className="font-semibold">{orderId}</span>
          </div>
          <a href={waUrl} className="inline-block rounded-xl px-5 py-3 bg-green-600 text-white hover:bg-green-700 transition">
            اطلب البرنامج على واتساب 📱
          </a>
        </>
      )}
      <p className="mt-4 text-sm opacity-70">لأي مساعدة، تواصلي معنا عبر واتساب أو الإيميل.</p>
    </main>
  );
}

