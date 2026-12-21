
import "./globals.css";

export const metadata = {
  title: "سوق البرمبل",
  description: "سوق البرمبل الإلكتروني - تسوق من محلات قريتك",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
