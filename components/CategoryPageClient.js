"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ChevronLeft, SlidersHorizontal, Store } from "lucide-react";
import ProductCard from "./ProductCard";
import StoreCard from "./StoreCard";
import { fetchMarketplaceBundle, filterProductsByCategory } from "@/lib/data";
import {
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  DEMO_STORES,
} from "@/lib/demo-catalog";

export default function CategoryPageClient({ slug }) {
  const [categories, setCategories] = useState(DEMO_CATEGORIES);
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [stores, setStores] = useState(DEMO_STORES);

  const [subcategory, setSubcategory] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  useEffect(() => {
    fetchMarketplaceBundle().then((b) => {
      if (b.categories?.length) setCategories(b.categories);
      if (b.products?.length) setProducts(b.products);
      if (b.stores?.length) setStores(b.stores);
    });
  }, []);

  const category =
    categories.find((c) => c.slug === slug) ||
    DEMO_CATEGORIES.find((c) => c.slug === slug);

  const categoryStores = useMemo(
    () =>
      slug === "offers"
        ? stores.slice(0, 3)
        : stores.filter((s) => s.category_slug === slug),
    [stores, slug]
  );

  const baseProducts = useMemo(
    () => filterProductsByCategory(products, slug),
    [products, slug]
  );

  const subcategories = useMemo(() => {
    const fromCat = Array.isArray(category?.subcategories)
      ? category.subcategories
      : [];
    const fromProds = baseProducts
      .map((p) => p.subcategory)
      .filter(Boolean);
    return Array.from(new Set([...fromCat, ...fromProds]));
  }, [category, baseProducts]);

  const filteredProducts = useMemo(() => {
    let list = [...baseProducts];
    if (subcategory !== "all") {
      list = list.filter((p) => p.subcategory === subcategory);
    }
    if (onlyAvailable) {
      list = list.filter(
        (p) => p.is_available !== false && Number(p.stock ?? 1) > 0
      );
    }
    if (sortBy === "price_asc") {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "price_desc") {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === "discount") {
      list.sort((a, b) => {
        const da = a.old_price ? (a.old_price - a.price) / a.old_price : 0;
        const db = b.old_price ? (b.old_price - b.price) / b.old_price : 0;
        return db - da;
      });
    } else {
      list.sort((a, b) => (b.is_best_seller ? 1 : 0) - (a.is_best_seller ? 1 : 0));
    }
    return list;
  }, [baseProducts, subcategory, onlyAvailable, sortBy]);

  if (!category) {
    return (
      <div className="container" style={{ padding: "60px 0" }}>
        <div className="empty-state">
          <h1>القسم غير موجود</h1>
          <p>يمكنك تصفح جميع أقسام سوق البرمبل المتاحة.</p>
          <Link href="/categories" className="btn btn-primary">
            عرض كل الأقسام
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <div className="page-hero">
        <img
          src={category.image_url || "/images/hero-main.jpg"}
          alt={category.name_ar}
          className="page-hero-bg"
        />
        <div className="page-hero-shade" />
        <div className="page-hero-body">
          <div className="breadcrumb">
            <Link href="/">الرئيسية</Link>
            <ChevronLeft size={14} />
            <Link href="/categories">الأقسام</Link>
            <ChevronLeft size={14} />
            <span>{category.name_ar}</span>
          </div>
          <h1>{category.name_ar}</h1>
          <p>{category.description_ar}</p>
        </div>
      </div>

      {/* Subcategories filter pills */}
      {subcategories.length > 0 && (
        <div className="filter-pills">
          <button
            type="button"
            className={`pill-btn ${subcategory === "all" ? "active" : ""}`}
            onClick={() => setSubcategory("all")}
          >
            الكل ({baseProducts.length})
          </button>
          {subcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              className={`pill-btn ${subcategory === sub ? "active" : ""}`}
              onClick={() => setSubcategory(sub)}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* Sort & Availability Toolbar */}
      <div className="toolbar">
        <div className="toolbar-group">
          <SlidersHorizontal size={16} color="#0a6842" />
          <strong>{filteredProducts.length} منتج</strong>
          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 13.5,
              fontWeight: 600,
              cursor: "pointer",
              marginInlineStart: 10,
            }}
          >
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
            />
            <span>المتوفر فقط</span>
          </label>
        </div>

        <div className="toolbar-group">
          <label htmlFor="cat-sort-select" style={{ fontSize: 13, fontWeight: 700 }}>
            ترتيب حسب:
          </label>
          <select
            id="cat-sort-select"
            className="select"
            style={{ width: "auto", padding: "7px 12px" }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="featured">الأكثر مبيعًا</option>
            <option value="price_asc">السعر: من الأقل للأعلى</option>
            <option value="price_desc">السعر: من الأعلى للأقل</option>
            <option value="discount">أكبر خصم</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="empty-state">
          <h3>لا توجد منتجات مطابقة في هذا التصنيف حالياً</h3>
          <p>جرب اختيار تصنيف فرعي آخر أو تصفح باقي أقسام السوق.</p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setSubcategory("all");
              setOnlyAvailable(false);
            }}
          >
            إعادة ضبط الفلاتر
          </button>
        </div>
      ) : (
        <div className="products-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Stores in this category */}
      {categoryStores.length > 0 && (
        <section className="section" style={{ paddingBottom: 0 }}>
          <div className="section-header">
            <div className="section-heading-wrap">
              <span className="section-kicker">
                <Store size={14} />
                <span>تسوق مباشرة من المتاجر</span>
              </span>
              <h2 className="section-title">متاجر قسم {category.name_ar}</h2>
            </div>
          </div>
          <div className="stores-grid">
            {categoryStores.map((store) => (
              <StoreCard key={store.id} store={store} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
