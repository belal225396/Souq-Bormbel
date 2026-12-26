"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, Clock, MapPin, Phone, Star, Truck } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { fetchMarketplaceBundle } from "@/lib/data";
import { DEMO_PRODUCTS, DEMO_STORES } from "@/lib/demo-catalog";
import { formatEGP } from "@/lib/constants";

export default function StoreDetailClient({ slug }) {
  const [stores, setStores] = useState(DEMO_STORES);
  const [products, setProducts] = useState(DEMO_PRODUCTS);

  useEffect(() => {
    fetchMarketplaceBundle().then((b) => {
      if (b.stores?.length) setStores(b.stores);
      if (b.products?.length) setProducts(b.products);
    });
  }, []);

  const store = stores.find((s) => s.slug === slug);
  if (!store) {
    return (
      <div className="container" style={{ padding: "60px 0" }}>
        <div className="empty-state">
          <h1>المتجر غير موجود</h1>
          <Link href="/stores" className="btn btn-primary">
            عرض جميع المحلات
          </Link>
        </div>
      </div>
    );
  }

  const storeProducts = products.filter(
    (p) => p.store_id === store.id || p.store_name === store.name
  );

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <div className="page-hero">
        <img
          src={store.cover_url || store.logo_url || "/images/cat-grocery.jpg"}
          alt={store.name}
          className="page-hero-bg"
        />
        <div className="page-hero-shade" />
        <div className="page-hero-body">
          <div className="breadcrumb">
            <Link href="/">الرئيسية</Link>
            <ChevronLeft size={14} />
            <Link href="/stores">المحلات</Link>
            <ChevronLeft size={14} />
            <span>{store.name}</span>
          </div>
          <h1>{store.name}</h1>
          <p>{store.description}</p>
        </div>
      </div>

      <div className="trust-grid" style={{ marginBottom: 24 }}>
        <div className="trust-card">
          <div className="trust-icon">
            <Star size={20} />
          </div>
          <div>
            <div className="trust-title">التقييم {Number(store.rating || 4.8).toFixed(1)} / 5</div>
            <p className="trust-desc">متجر موثوق في البرمبل</p>
          </div>
        </div>
        <div className="trust-card">
          <div className="trust-icon orange">
            <Clock size={20} />
          </div>
          <div>
            <div className="trust-title">{store.delivery_time || "25 - 40 دقيقة"}</div>
            <p className="trust-desc">{store.opening_hours || "مفتوح يومياً"}</p>
          </div>
        </div>
        <div className="trust-card">
          <div className="trust-icon">
            <Truck size={20} />
          </div>
          <div>
            <div className="trust-title">
              رسوم التوصيل {formatEGP(store.delivery_fee || 15)}
            </div>
            <p className="trust-desc">الدفع عند الاستلام</p>
          </div>
        </div>
        <div className="trust-card">
          <div className="trust-icon orange">
            <MapPin size={20} />
          </div>
          <div>
            <div className="trust-title" style={{ fontSize: 13 }}>
              {store.address}
            </div>
            <p className="trust-desc" dir="ltr" style={{ textAlign: "right" }}>
              <Phone size={12} style={{ verticalAlign: "middle" }} />{" "}
              {store.phone || "01017213181"}
            </p>
          </div>
        </div>
      </div>

      <div className="section-header">
        <h2 className="section-title">
          منتجات {store.name} ({storeProducts.length})
        </h2>
      </div>

      {storeProducts.length === 0 ? (
        <div className="empty-state">
          <h3>لا توجد منتجات مضافة لهذا المتجر بعد</h3>
          <p>يمكن للتاجر إضافة المنتجات والأسعار والصور من لوحة التاجر.</p>
        </div>
      ) : (
        <div className="products-grid">
          {storeProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
