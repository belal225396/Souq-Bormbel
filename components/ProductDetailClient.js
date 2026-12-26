"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  Zap,
} from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/lib/store-context";
import { fetchMarketplaceBundle } from "@/lib/data";
import {
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  DEMO_STORES,
} from "@/lib/demo-catalog";
import { calcDiscountPercent, formatEGP } from "@/lib/constants";
import { getWhatsAppDirectProductUrl } from "@/lib/whatsapp";

export default function ProductDetailClient({ id }) {
  const router = useRouter();
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [stores, setStores] = useState(DEMO_STORES);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    fetchMarketplaceBundle().then((b) => {
      if (b.products?.length) setProducts(b.products);
      if (b.stores?.length) setStores(b.stores);
    });
  }, []);

  const product = products.find((p) => String(p.id) === String(id));
  if (!product) {
    return (
      <div className="container" style={{ padding: "60px 0" }}>
        <div className="empty-state">
          <h1>المنتج غير موجود</h1>
          <p>ربما تم حذف هذا المنتج أو تحديث رابطه.</p>
          <Link href="/" className="btn btn-primary">
            العودة إلى الرئيسية
          </Link>
        </div>
      </div>
    );
  }

  const store = stores.find(
    (s) => s.id === product.store_id || s.name === product.store_name
  );
  const category = DEMO_CATEGORIES.find(
    (c) => c.slug === product.category_slug
  );
  const discount = calcDiscountPercent(product.price, product.old_price);
  const wished = wishlist.includes(product.id);
  const available =
    product.is_available !== false &&
    (product.stock === undefined || product.stock === null || Number(product.stock) > 0);

  const related = products
    .filter(
      (p) => p.category_slug === product.category_slug && p.id !== product.id
    )
    .slice(0, 4);

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <div className="breadcrumb dark">
        <Link href="/">الرئيسية</Link>
        <ChevronLeft size={14} />
        {category && (
          <>
            <Link href={`/categories/${category.slug}`}>
              {category.name_ar}
            </Link>
            <ChevronLeft size={14} />
          </>
        )}
        <span>{product.name}</span>
      </div>

      <div className="product-detail-grid">
        <div className="product-detail-img-wrap">
          <img
            src={product.image_url || "/images/cat-grocery.jpg"}
            alt={product.name}
            className="product-detail-img"
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {discount > 0 && (
              <span className="badge badge-discount">خصم {discount}%</span>
            )}
            <span
              className={`badge ${available ? "badge-available" : "badge-out"}`}
            >
              {available ? "متوفر للطلب الآن" : "غير متوفر حالياً"}
            </span>
            {product.subcategory && (
              <span className="badge badge-emerald">{product.subcategory}</span>
            )}
            {product.is_demo && (
              <span className="badge badge-demo">منتج عرض تجريبي</span>
            )}
          </div>

          <h1 style={{ margin: 0, fontSize: "clamp(22px, 2.8vw, 30px)", fontWeight: 900 }}>
            {product.name}
          </h1>

          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 12,
              flexWrap: "wrap",
              padding: "12px 16px",
              borderRadius: 14,
              background: "#f2f9f5",
              border: "1px solid #e5f4ec",
            }}
          >
            <span style={{ fontSize: 30, fontWeight: 900, color: "#0a6842" }}>
              {formatEGP(product.price)}
            </span>
            {discount > 0 && (
              <span
                style={{
                  fontSize: 17,
                  color: "#687d73",
                  textDecoration: "line-through",
                }}
              >
                {formatEGP(product.old_price)}
              </span>
            )}
            {product.unit && (
              <span style={{ fontSize: 14, color: "#3f544a", fontWeight: 700 }}>
                / {product.unit}
              </span>
            )}
          </div>

          <p style={{ margin: 0, fontSize: 15, color: "#3f544a", lineHeight: 1.8 }}>
            {product.description || "منتج أصلي عالي الجودة متاح عبر تجار سوق البرمبل."}
          </p>

          {/* Store Card */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              padding: 14,
              borderRadius: 14,
              border: "1px solid #e1e9e4",
              background: "#f8faf9",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div className="trust-icon" style={{ width: 42, height: 42 }}>
                <Store size={20} />
              </div>
              <div>
                <div style={{ fontSize: 12, color: "#687d73" }}>يباع بواسطة</div>
                <strong style={{ fontSize: 15 }}>
                  {store?.name || product.store_name || "متجر سوق البرمبل"}
                </strong>
              </div>
            </div>
            {store?.slug && (
              <Link href={`/stores/${store.slug}`} className="btn btn-outline btn-sm">
                زيارة المتجر
              </Link>
            )}
          </div>

          {/* Quantity + Buttons */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <span style={{ fontWeight: 800, fontSize: 14 }}>الكمية:</span>
            <div className="qty-stepper">
              <button
                type="button"
                className="qty-btn"
                style={{ width: 38, height: 38 }}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <Minus size={16} />
              </button>
              <span className="qty-val" style={{ minWidth: 38, fontSize: 15 }}>
                {qty}
              </span>
              <button
                type="button"
                className="qty-btn"
                style={{ width: 38, height: 38 }}
                onClick={() => setQty((q) => Math.min(99, q + 1))}
              >
                <Plus size={16} />
              </button>
            </div>
            <span style={{ fontSize: 13.5, color: "#687d73", fontWeight: 700 }}>
              الإجمالي: {formatEGP(Number(product.price) * qty)}
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              disabled={!available}
              onClick={() => addToCart(product, qty, true)}
            >
              <ShoppingCart size={18} />
              <span>أضف للسلة</span>
            </button>
            <button
              type="button"
              className="btn btn-orange btn-lg"
              disabled={!available}
              onClick={() => {
                addToCart(product, qty, false);
                router.push("/checkout");
              }}
            >
              <Zap size={18} />
              <span>الشراء الآن</span>
            </button>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <a
              href={getWhatsAppDirectProductUrl(product, store?.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
              style={{ flex: 1 }}
            >
              <MessageCircle size={17} />
              <span>استفسار / طلب عبر واتساب</span>
            </a>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => toggleWishlist(product.id)}
            >
              <Heart
                size={18}
                fill={wished ? "#e11d48" : "none"}
                color={wished ? "#e11d48" : "currentColor"}
              />
              <span>{wished ? "محفوظ بالمفضلة" : "أضف للمفضلة"}</span>
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10,
              paddingTop: 8,
              borderTop: "1px solid #e1e9e4",
              fontSize: 13,
              color: "#3f544a",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Truck size={16} color="#0a6842" />
              <span>توصيل سريع داخل قرية البرمبل</span>
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <ShieldCheck size={16} color="#0a6842" />
              <span>دفع آمن عند الاستلام</span>
            </span>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section" style={{ paddingBottom: 0 }}>
          <div className="section-header">
            <h2 className="section-title">منتجات مشابهة قد تعجبك</h2>
          </div>
          <div className="products-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
