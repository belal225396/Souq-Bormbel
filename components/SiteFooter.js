import Link from "next/link";
import { MapPin, MessageCircle, Phone, ShieldCheck, Store } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { DEMO_CATEGORIES } from "@/lib/demo-catalog";
import { SITE_LOCATION, WHATSAPP_DISPLAY } from "@/lib/constants";
import { getWhatsAppSupportUrl } from "@/lib/whatsapp";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <BrandLogo inverted size={44} />
            <p
              style={{
                marginTop: 14,
                fontSize: 13.5,
                lineHeight: 1.8,
                color: "rgba(255,255,255,0.78)",
              }}
            >
              المنصة الإلكترونية الأولى لأهالي قرية البرمبل بمركز أطفيح، محافظة
              الجيزة. نجمع لك محلات القرية، السوبر ماركت، المطاعم، الخضار
              والفاكهة، الصيدليات والملابس في مكان واحد مع توصيل سريع حتى باب
              المنزل.
            </p>
            <div style={{ marginTop: 14 }}>
              <a
                href={getWhatsAppSupportUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-sm"
              >
                <MessageCircle size={16} />
                <span>تواصل عبر واتساب</span>
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>أقسام السوق</h4>
            <div className="footer-links">
              {DEMO_CATEGORIES.slice(0, 6).map((cat) => (
                <Link key={cat.slug} href={`/categories/${cat.slug}`}>
                  {cat.name_ar}
                </Link>
              ))}
            </div>
          </div>

          <div className="footer-col">
            <h4>روابط سريعة</h4>
            <div className="footer-links">
              <Link href="/categories/offers">عروض وخصومات اليوم</Link>
              <Link href="/stores">المحلات والمطاعم</Link>
              <Link href="/cart">سلة المشتريات</Link>
              <Link href="/orders">تتبع الطلبات</Link>
              <Link href="/merchant" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Store size={14} />
                <span>لوحة تحكم التجار</span>
              </Link>
              <Link href="/admin" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <ShieldCheck size={14} />
                <span>لوحة المدير</span>
              </Link>
            </div>
          </div>

          <div className="footer-col">
            <h4>بيانات التواصل</h4>
            <div className="footer-contact-item">
              <MapPin size={17} color="#fb923c" />
              <span>{SITE_LOCATION}</span>
            </div>
            <div className="footer-contact-item" dir="ltr" style={{ justifyContent: "flex-end" }}>
              <span>{WHATSAPP_DISPLAY}</span>
              <Phone size={17} color="#4ade80" />
            </div>
            <div className="footer-contact-item">
              <MessageCircle size={17} color="#4ade80" />
              <span>خدمة تأكيد الطلبات يومياً عبر واتساب</span>
            </div>
            <p
              style={{
                fontSize: 12.5,
                color: "rgba(255,255,255,0.62)",
                marginTop: 12,
                lineHeight: 1.7,
              }}
            >
              الدفع عند الاستلام داخل قرية البرمبل، مع إمكانية الاستلام المباشر
              من المتجر.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} سوق البرمبل (Souq El Bermbel) — جميع
            الحقوق محفوظة.
          </span>
          <span>صُمّم لخدمة أهالي قرية البرمبل، مركز أطفيح، الجيزة</span>
        </div>
      </div>
    </footer>
  );
}
