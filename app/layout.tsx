import "./globals.css";

export const metadata = {
  title: "Vega Power — Program",
  description: "Buy and receive your program via WhatsApp",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-white text-gray-900">{children}</body>
    </html>
  );
}

