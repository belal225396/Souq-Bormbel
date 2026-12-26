"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ChevronLeft, Store } from "lucide-react";
import StoreCard from "@/components/StoreCard";
import { fetchStores } from "@/lib/data";
import { DEMO_STORES } from "@/lib/demo-catalog";

export default function StoresPage() {
  const [stores, setStores] = useState(DEMO_STORES);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchStores().then((res) => {
      if (res?.data?.length) setStores(res.data);
    });
  }, []);

  const filtered = useMemo(() => {
    if (filter === "all") return stores;
    return stores.filter((s) => s.store_type === filter);
  }, [stores, filter]);

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <div className="breadcrumb dark">
        <Link href="/">الرئيسية</Link>
        <ChevronLeft size={14} />
        <span>المحلات والمطاعم</span>
      </div>

      <div className="page-hero">
        <img
          src="/images/hero-food.jpg"
          alt="محلات ومطاعم البرمبل"
          className="page-hero-bg"
        />
        <div className="page-hero-shade" />
        <div className="page-hero-body">
          <h1>محلات ومطاعم قرية البرمبل</h1>
          <p>
            اختر متجرك المفضل وتصفح جميع منتجاته وأسعاره مع خدمة التوصيل السريع.
          </p>
        </div>
      </div>

      <div className="filter-pills">
        {[
          { key: "all", label: `الكل (${stores.length})` },
          {
            key: "shop",
            label: `المحلات والسوبر ماركت (${stores.filter((s) => s.store_type !== "restaurant").length})`,
          },
          {
            key: "restaurant",
            label: `المطاعم والمخابز (${stores.filter((s) => s.store_type === "restaurant").length})`,
          },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            className={`pill-btn ${filter === t.key ? "active" : ""}`}
            onClick={() => setFilter(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="stores-grid">
        {filtered.map((store) => (
          <StoreCard key={store.id} store={store} />
        ))}
      </div>

      <div
        className="panel"
        style={{
          marginTop: 28,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
          background: "#f2f9f5",
        }}
      >
        <div>
          <h3 style={{ margin: "0 0 4px", fontWeight: 900 }}>
            هل تملك محلاً أو مطعماً في قرية البرمبل؟
          </h3>
          <p style={{ margin: 0, color: "#3f544a", fontSize: 14 }}>
            سجّل متجرك الآن وابدأ في عرض منتجاتك واستقبال الطلبات أونلاين مجاناً.
          </p>
        </div>
        <Link href="/merchant" className="btn btn-primary">
          <Store size={17} />
          <span>سجّل متجرك الآن</span>
        </Link>
      </div>
    </div>
  );
}
