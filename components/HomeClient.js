"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Flame,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  Utensils,
  MessageCircle,
  Wallet,
  Clock,
  Info,
} from "lucide-react";
import ProductCard from "./ProductCard";
import StoreCard from "./StoreCard";
import { fetchMarketplaceBundle, filterProductsByCategory } from "@/lib/data";
import {
  DEMO_BANNERS,
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  DEMO_STORES,
} from "@/lib/demo-catalog";
import { WHATSAPP_DISPLAY } from "@/lib/constants";
import { getWhatsAppSupportUrl } from "@/lib/whatsapp";

export default function HomeClient() {
  const [banners, setBanners] = useState(DEMO_BANNERS);
  const [categories, setCategories] = useState(DEMO_CATEGORIES);
  const [stores, setStores] = useState(DEMO_STORES);
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [usingDemoCatalog, setUsingDemoCatalog] = useState(true);

  const [activeSlide, setActiveSlide] = useState(0);
  const [latestFilter, setLatestFilter] = useState("all");
  const [countdown, setCountdown] = useState({ h: 5, m: 42, s: 18 });

  useEffect(() => {
    fetchMarketplaceBundle().then((bundle) => {
      if (bundle.banners?.length) setBanners(bundle.banners);
      if (bundle.categories?.length) setCategories(bundle.categories);
      if (bundle.stores?.length) setStores(bundle.stores);
      if (bundle.products?.length) setProducts(bundle.products);
      setUsingDemoCatalog(Boolean(bundle.usingDemoCatalog));
    });
  }, []);

  // Auto-advance hero carousel
  useEffect(() => {
    if (banners.length <= 1) return;
    const id = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(id);
  }, [banners.length]);

  // Daily deals countdown timer
  useEffect(() => {
    const id = setInterval(() => {
      setCountdown((prev) => {
        let total = prev.h * 3600 + prev.m * 60 + prev.s - 1;
        if (total <= 0) total = 6 * 3600 - 1;
        return {
          h: Math.floor(total / 3600),
          m: Math.floor((total % 3600) / 60),
          s: total % 60,
        };
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const dealsProducts = useMemo(
    () =>
      products
        .filter(
          (p) => p.is_deal || (p.old_price && Number(p.old_price) > Number(p.price))
        )
        .slice(0, 4),
    [products]
  );

  const bestSellers = useMemo(
    () => products.filter((p) => p.is_best_seller).slice(0, 8),
    [products]
  );

  const latestProducts = useMemo(() => {
    const list = filterProductsByCategory(products, latestFilter);
    return list.slice(0, 8);
  }, [products, latestFilter]);

  const suggestedProducts = useMemo(() => {
    const picked = products.filter((p) => p.is_featured);
    return (picked.length >= 4 ? picked : products).slice(0, 8);
  }, [products]);

  const featuredStores = useMemo(
    () => stores.filter((s) => s.is_featured).slice(0, 6),
    [stores]
  );

  const restaurants = useMemo(
    () => stores.filter((s) => s.store_type === "restaurant").slice(0, 3),
    [stores]
  );

  const categoryCounts = useMemo(() => {
    const counts = {};
    categories.forEach((c) => {
      counts[c.slug] = filterProductsByCategory(products, c.slug).length;
    });
    return counts;
  }, [categories, products]);

  const pad = (n) => String(n).padStart(2, "0");

  return (
    <>
      {/* ==================== HERO CAROUSEL + SIDE PROMOS ==================== */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-carousel" aria-label="البنرات الإعلانية">
              {banners.map((banner, idx) => (
                <div
                  key={banner.id || idx}
                  className={`hero-slide ${idx === activeSlide ? "active" : ""}`}
                >
                  <img
                    src={banner.image_url || "/images/hero-main.jpg"}
                    alt={banner.title}
                    className="hero-slide-img"
                  />
                  <div
                    className={`hero-slide-overlay theme-${
                      banner.theme || "emerald"
                    }`}
                  >
                    <div className="hero-content">
                      {banner.badge_text && (
                        <span className="hero-badge">
                          <Sparkles size={15} />
                          <span>{banner.badge_text}</span>
                        </span>
                      )}
                      {idx === 0 ? (
                        <h1 className="hero-title">{banner.title}</h1>
                      ) : (
                        <h2 className="hero-title">{banner.title}</h2>
                      )}
                      <p className="hero-subtitle">{banner.subtitle}</p>
                      <div className="hero-cta-row">
                        <Link
                          href={banner.cta_link || "/categories/offers"}
                          className="btn btn-orange btn-lg"
                        >
                          <span>{banner.cta_text || "تسوق الآن"}</span>
                          <ArrowLeft size={18} />
                        </Link>
                        <Link
                          href="/stores"
                          className="btn btn-outline btn-lg"
                          style={{
                            background: "rgba(255,255,255,0.14)",
                            color: "#fff",
                            borderColor: "rgba(255,255,255,0.4)",
                          }}
                        >
                          <Store size={18} />
                          <span>تصفح المحلات</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {banners.length > 1 && (
                <>
                  <button
                    type="button"
                    className="hero-arrow prev"
                    aria-label="الشريحة السابقة"
                    onClick={() =>
                      setActiveSlide(
                        (prev) => (prev - 1 + banners.length) % banners.length
                      )
                    }
                  >
                    <ChevronRight size={20} />
                  </button>
                  <button
                    type="button"
                    className="hero-arrow next"
                    aria-label="الشريحة التالية"
                    onClick={() =>
                      setActiveSlide((prev) => (prev + 1) % banners.length)
                    }
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <div className="hero-controls">
                    {banners.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`hero-dot ${
                          idx === activeSlide ? "active" : ""
                        }`}
                        aria-label={`انتقل إلى العرض ${idx + 1}`}
                        onClick={() => setActiveSlide(idx)}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="hero-side-stack">
              <Link href="/categories/restaurants" className="side-promo-card">
                <img
                  src="/images/cat-restaurants.jpg"
                  alt="المطاعم والوجبات في البرمبل"
                  className="side-promo-img"
                />
                <div className="side-promo-shade orange" />
                <div className="side-promo-body">
                  <div className="side-promo-tag">توصيل خلال 30 دقيقة</div>
                  <h3 className="side-promo-title">مطاعم ووجبات ساخنة</h3>
                  <span className="side-promo-cta">
                    <span>اطلب الآن</span>
                    <ArrowLeft size={15} />
                  </span>
                </div>
              </Link>

              <Link href="/merchant" className="side-promo-card">
                <img
                  src="/images/cat-produce.jpg"
                  alt="انضم كتاجر في سوق البرمبل"
                  className="side-promo-img"
                />
                <div className="side-promo-shade" />
                <div className="side-promo-body">
                  <div className="side-promo-tag">لأصحاب المحلات في البرمبل</div>
                  <h3 className="side-promo-title">افتح متجرك الإلكتروني مجاناً</h3>
                  <span className="side-promo-cta">
                    <span>سجّل متجرك الآن</span>
                    <ArrowLeft size={15} />
                  </span>
                </div>
              </Link>
            </div>
          </div>

          {usingDemoCatalog && (
            <div className="alert alert-info" style={{ marginTop: 14 }}>
              <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                المنتجات والمتاجر المعروضة حالياً هي <strong>بيانات عرض تجريبية</strong>{" "}
                لاستعراض تصميم السوق وأقسامه فقط، ولا توجد أي طلبات أو مبيعات وهمية.
                يمكن للتجار تسجيل متاجرهم الحقيقية وإضافتها مباشرة فور ربط مفتاح Supabase.
              </span>
            </div>
          )}
        </div>
      </section>

      {/* ==================== TRUST STRIP ==================== */}
      <section className="trust-strip">
        <div className="container">
          <div className="trust-grid">
            <div className="trust-card">
              <div className="trust-icon">
                <Truck size={22} />
              </div>
              <div>
                <h3 className="trust-title">توصيل سريع داخل البرمبل</h3>
                <p className="trust-desc">لجميع الشوارع والعزب المجاورة</p>
              </div>
            </div>
            <div className="trust-card">
              <div className="trust-icon orange">
                <Wallet size={22} />
              </div>
              <div>
                <h3 className="trust-title">الدفع عند الاستلام</h3>
                <p className="trust-desc">أمان كامل وبدون بطاقات بنكية</p>
              </div>
            </div>
            <div className="trust-card">
              <div className="trust-icon">
                <ShieldCheck size={22} />
              </div>
              <div>
                <h3 className="trust-title">محلات ومطاعم موثوقة</h3>
                <p className="trust-desc">أسعار حقيقية من تجار قريتك</p>
              </div>
            </div>
            <div className="trust-card">
              <div className="trust-icon orange">
                <MessageCircle size={22} />
              </div>
              <div>
                <h3 className="trust-title">تأكيد فوري عبر واتساب</h3>
                <p className="trust-desc" dir="ltr" style={{ textAlign: "right" }}>
                  {WHATSAPP_DISPLAY}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== ALL 10 MARKETPLACE CATEGORIES ==================== */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-heading-wrap">
              <span className="section-kicker">تصفح كل الأقسام</span>
              <h2 className="section-title">أقسام سوق البرمبل</h2>
              <p className="section-subtitle">
                10 أقسام متكاملة تغطي كل احتياجات بيتك اليومية من محلات القرية
              </p>
            </div>
            <Link href="/categories" className="section-more-link">
              <span>عرض الكل</span>
              <ArrowLeft size={15} />
            </Link>
          </div>

          <div className="categories-grid">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="category-card"
              >
                <div className="category-card-img-wrap">
                  <img
                    src={cat.image_url || "/images/cat-grocery.jpg"}
                    alt={cat.name_ar}
                    className="category-card-img"
                    loading="lazy"
                  />
                </div>
                <div className="category-card-body">
                  <h3 className="category-card-title">{cat.name_ar}</h3>
                  <span className="category-card-count">
                    {categoryCounts[cat.slug] || 0} منتج متاح
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== FLASH DEALS OF THE DAY ==================== */}
      <section className="section">
        <div className="container">
          <div className="deals-band">
            <div className="deals-header">
              <div className="deals-title-group">
                <div className="deals-icon-box">
                  <Flame size={25} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: 25, fontWeight: 900 }}>
                    عروض وخصومات اليوم
                  </h2>
                  <p style={{ margin: 0, fontSize: 13.5, opacity: 0.86 }}>
                    أقوى التخفيضات اليومية من تجار ومطاعم قرية البرمبل
                  </p>
                </div>
                <div className="deals-countdown" aria-label="الوقت المتبقي للعرض">
                  <Clock size={15} color="#fed7aa" />
                  <span className="deals-timer-box">{pad(countdown.h)}</span>
                  <span>:</span>
                  <span className="deals-timer-box">{pad(countdown.m)}</span>
                  <span>:</span>
                  <span className="deals-timer-box">{pad(countdown.s)}</span>
                </div>
              </div>

              <Link href="/categories/offers" className="btn btn-orange">
                <span>جميع العروض</span>
                <ArrowLeft size={16} />
              </Link>
            </div>

            <div className="products-grid">
              {dealsProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== BEST SELLERS ==================== */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-heading-wrap">
              <span className="section-kicker">الأكثر طلباً من أهالي القرية</span>
              <h2 className="section-title">المنتجات الأكثر مبيعًا</h2>
            </div>
            <Link href="/search" className="section-more-link">
              <span>تصفح المزيد</span>
              <ArrowLeft size={15} />
            </Link>
          </div>

          <div className="products-grid">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ==================== FEATURED STORES ==================== */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-heading-wrap">
              <span className="section-kicker">شركاء سوق البرمبل</span>
              <h2 className="section-title">المحلات المميزة</h2>
              <p className="section-subtitle">
                تسوق مباشرة من أشهر المحلات الموثوقة في البرمبل
              </p>
            </div>
            <Link href="/stores" className="section-more-link">
              <span>كل المحلات</span>
              <ArrowLeft size={15} />
            </Link>
          </div>

          <div className="stores-grid">
            {featuredStores.map((store) => (
              <StoreCard key={store.id} store={store} />
            ))}
          </div>
        </div>
      </section>

      {/* ==================== NEARBY RESTAURANTS ==================== */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-heading-wrap">
              <span className="section-kicker">
                <Utensils size={14} />
                <span>جعان؟ اطلب الآن</span>
              </span>
              <h2 className="section-title">المطاعم القريبة</h2>
              <p className="section-subtitle">
                وجبات ساخنة ومشويات ومخبوزات تصلك طازجة في أسرع وقت
              </p>
            </div>
            <Link href="/categories/restaurants" className="section-more-link">
              <span>كل المطاعم والوجبات</span>
              <ArrowLeft size={15} />
            </Link>
          </div>

          <div className="stores-grid">
            {restaurants.map((store) => (
              <StoreCard key={store.id} store={store} />
            ))}
          </div>
        </div>
      </section>

      {/* ==================== LATEST PRODUCTS WITH FILTER TABS ==================== */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-heading-wrap">
              <span className="section-kicker">وصلنا حديثاً</span>
              <h2 className="section-title">أحدث المنتجات</h2>
            </div>
          </div>

          <div className="filter-pills">
            {[
              { slug: "all", label: "الكل" },
              { slug: "grocery", label: "السوبر ماركت" },
              { slug: "produce", label: "الخضار والفاكهة" },
              { slug: "restaurants", label: "المطاعم" },
              { slug: "fashion", label: "الملابس والأحذية" },
              { slug: "electronics", label: "الأجهزة الكهربائية" },
              { slug: "bakery", label: "الحلويات والمخبوزات" },
            ].map((tab) => (
              <button
                key={tab.slug}
                type="button"
                className={`pill-btn ${
                  latestFilter === tab.slug ? "active" : ""
                }`}
                onClick={() => setLatestFilter(tab.slug)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="products-grid">
            {latestProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ==================== DUAL PROMO MID-BANNERS ==================== */}
      <section className="section">
        <div className="container">
          <div className="dual-promo-grid">
            <div className="dual-promo-card emerald">
              <h3>عندك محل أو مطعم في البرمبل؟</h3>
              <p>
                اعرض منتجاتك لكل أهالي القرية، استقبل الطلبات أونلاين وتابع مبيعاتك
                من لوحة تحكم سهلة واحترافية.
              </p>
              <div>
                <Link href="/merchant" className="btn btn-orange">
                  <Store size={17} />
                  <span>سجّل متجرك مجاناً</span>
                </Link>
              </div>
            </div>

            <div className="dual-promo-card orange">
              <h3>اطلب بسهولة وأكّد عبر واتساب</h3>
              <p>
                أضف احتياجاتك للسلة واملأ بيانات التوصيل، وسيتم إرسال تفاصيل الطلب
                كاملة تلقائياً إلى واتساب سوق البرمبل.
              </p>
              <div>
                <a
                  href={getWhatsAppSupportUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                  style={{ background: "#fff", color: "#9a3412" }}
                >
                  <MessageCircle size={17} />
                  <span dir="ltr">{WHATSAPP_DISPLAY}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SUGGESTED PRODUCTS ==================== */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-heading-wrap">
              <span className="section-kicker">اختياراتنا لك</span>
              <h2 className="section-title">المنتجات المقترحة</h2>
              <p className="section-subtitle">
                مجموعة مختارة من المنتجات عالية الجودة والأسعار المميزة
              </p>
            </div>
            <Link href="/search" className="section-more-link">
              <span>اكتشف الكل</span>
              <ArrowLeft size={15} />
            </Link>
          </div>

          <div className="products-grid">
            {suggestedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
