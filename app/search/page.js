"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Heart, Search } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import StoreCard from "@/components/StoreCard";
import { useStore } from "@/lib/store-context";
import { fetchMarketplaceBundle, searchMarketplace } from "@/lib/data";
import {
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  DEMO_STORES,
} from "@/lib/demo-catalog";

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const filterMode = searchParams.get("filter") || "";
  const { wishlist } = useStore();

  const [query, setQuery] = useState(initialQ);
  const [catSlug, setCatSlug] = useState("all");
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [stores, setStores] = useState(DEMO_STORES);
  const [categories, setCategories] = useState(DEMO_CATEGORIES);

  useEffect(() => {
    setQuery(initialQ);
  }, [initialQ]);

  useEffect(() => {
    fetchMarketplaceBundle().then((b) => {
      if (b.products?.length) setProducts(b.products);
      if (b.stores?.length) setStores(b.stores);
      if (b.categories?.length) setCategories(b.categories);
    });
  }, []);

  const results = useMemo(() => {
    if (filterMode === "wishlist") {
      return {
        products: products.filter((p) => wishlist.includes(p.id)),
        stores: [],
      };
    }
    const base = searchMarketplace(query, products, stores, categories);
    const filteredProds =
      catSlug === "all"
        ? base.products
        : base.products.filter((p) => p.category_slug === catSlug);
    return { products: filteredProds, stores: base.stores };
  }, [filterMode, query, catSlug, products, stores, categories, wishlist]);

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <div className="breadcrumb dark">
        <Link href="/">الرئيسية</Link>
        <ChevronLeft size={14} />
        <span>{filterMode === "wishlist" ? "المفضلة" : "البحث في السوق"}</span>
      </div>

      <div className="panel" style={{ marginBottom: 22 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
            flexWrap: "wrap",
          }}
        >
          <h1 className="panel-title" style={{ margin: 0 }}>
            {filterMode === "wishlist" ? (
              <>
                <Heart size={20} color="#e11d48" />
                <span>المنتجات المحفوظة في المفضلة ({results.products.length})</span>
              </>
            ) : (
              <>
                <Search size={20} color="#0a6842" />
                <span>
                  {query
                    ? `نتائج البحث عن "${query}" (${results.products.length})`
                    : `تصفح جميع المنتجات (${results.products.length})`}
                </span>
              </>
            )}
          </h1>

          {filterMode !== "wishlist" && (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", flex: "1 1 320px", maxWidth: 520 }}>
              <input
                type="search"
                className="input"
                style={{ flex: 1 }}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="اكتب اسم المنتج أو المتجر..."
              />
              <select
                className="select"
                style={{ width: "auto" }}
                value={catSlug}
                onChange={(e) => setCatSlug(e.target.value)}
              >
                <option value="all">كل الأقسام</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name_ar}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {results.products.length === 0 ? (
        <div className="empty-state">
          <h3>
            {filterMode === "wishlist"
              ? "قائمة المفضلة فارغة"
              : "لم نجد منتجات مطابقة لبحثك"}
          </h3>
          <p>
            {filterMode === "wishlist"
              ? "اضغط على أيقونة القلب على أي منتج لحفظه والرجوع إليه لاحقاً."
              : "جرب البحث بكلمة أبسط أو تصفح أقسام السوق."}
          </p>
          <Link href="/" className="btn btn-primary">
            العودة إلى الرئيسية
          </Link>
        </div>
      ) : (
        <div className="products-grid">
          {results.products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {filterMode !== "wishlist" && query && results.stores.length > 0 && (
        <section className="section" style={{ paddingBottom: 0 }}>
          <h2 className="section-title" style={{ marginBottom: 14 }}>
            متاجر مطابقة ({results.stores.length})
          </h2>
          <div className="stores-grid">
            {results.stores.map((s) => (
              <StoreCard key={s.id} store={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="container" style={{ padding: 40 }}>
          جارٍ تحميل البحث...
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
