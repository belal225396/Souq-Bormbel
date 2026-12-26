import Link from "next/link";
import { Home, Search, ShoppingBag } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container" style={{ padding: "70px 0" }}>
      <div className="empty-state" style={{ maxWidth: 560, marginInline: "auto" }}>
        <div
          style={{
            width: 82,
            height: 82,
            borderRadius: "24px",
            background: "#e5f4ec",
            color: "#0a6842",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 32,
            fontWeight: 900,
          }}
        >
          404
        </div>
        <h1 style={{ margin: "6px 0 0", fontSize: 24, fontWeight: 900 }}>
          عذراً، الصفحة غير موجودة
        </h1>
        <p>
          قد يكون الرابط قد تم نقله أو حذفه. يمكنك العودة إلى الصفحة الرئيسية أو
          البحث عن المنتج الذي تريده في سوق البرمبل.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
          <Link href="/" className="btn btn-primary">
            <Home size={17} />
            <span>العودة للرئيسية</span>
          </Link>
          <Link href="/search" className="btn btn-outline">
            <Search size={17} />
            <span>البحث في السوق</span>
          </Link>
          <Link href="/categories/offers" className="btn btn-orange">
            <ShoppingBag size={17} />
            <span>تصفح العروض</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
