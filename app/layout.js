import { Cairo } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/AppShell";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata = {
  title: "سوق البرمبل | Souq El Bermbel — سوق قرية البرمبل الإلكتروني",
  description:
    "سوق البرمبل الإلكتروني — تسوق من أفضل محلات ومطاعم قرية البرمبل، مركز أطفيح، محافظة الجيزة. سوبر ماركت، خضار وفاكهة، لحوم، ملابس، أجهزة كهربائية، صيدليات وتوصيل سريع حتى باب المنزل.",
  keywords: [
    "سوق البرمبل",
    "Souq El Bermbel",
    "قرية البرمبل",
    "أطفيح",
    "الجيزة",
    "توصيل طلبات البرمبل",
    "مطاعم البرمبل",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body style={{ fontFamily: "var(--font-cairo)" }}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
