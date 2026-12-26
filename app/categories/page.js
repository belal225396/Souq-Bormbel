import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { DEMO_CATEGORIES } from "@/lib/demo-catalog";

export const metadata = {
  title: "جميع أقسام سوق البرمبل | Souq El Bermbel",
  description:
    "تصفح جميع أقسام سوق البرمبل: الملابس، المطاعم، الخضار والفاكهة، السوبر ماركت، اللحوم، الصيدليات، الأجهزة الكهربائية، الأدوات المنزلية، الحلويات والعروض.",
};

export default function AllCategoriesPage() {
  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <div className="breadcrumb dark">
        <Link href="/">الرئيسية</Link>
        <ChevronLeft size={14} />
        <span>أقسام السوق</span>
      </div>

      <div className="page-hero">
        <img
          src="/images/hero-main.jpg"
          alt="أقسام سوق البرمبل"
          className="page-hero-bg"
        />
        <div className="page-hero-shade" />
        <div className="page-hero-body">
          <h1>جميع أقسام سوق البرمبل</h1>
          <p>اختر القسم المطلوب لتصفح المنتجات والأسعار والتصنيفات الفرعية بسهولة.</p>
        </div>
      </div>

      <div className="categories-grid">
        {DEMO_CATEGORIES.map((cat) => (
          <Link
            key={cat.slug}
            href={`/categories/${cat.slug}`}
            className="category-card"
          >
            <div className="category-card-img-wrap">
              <img
                src={cat.image_url}
                alt={cat.name_ar}
                className="category-card-img"
              />
            </div>
            <div className="category-card-body">
              <h2 className="category-card-title">{cat.name_ar}</h2>
              <span className="category-card-count">{cat.description_ar}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
