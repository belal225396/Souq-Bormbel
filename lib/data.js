import { supabase, isSupabaseConfigured } from "./supabase";
import {
  DEMO_CATEGORIES,
  DEMO_BANNERS,
  DEMO_STORES,
  DEMO_PRODUCTS,
  DEMO_COUPONS,
} from "./demo-catalog";

export async function fetchCategories() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: DEMO_CATEGORIES, source: "demo" };
  }
  try {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) {
      return { data: DEMO_CATEGORIES, source: "demo" };
    }
    return { data, source: "supabase" };
  } catch {
    return { data: DEMO_CATEGORIES, source: "demo" };
  }
}

export async function fetchBanners() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: DEMO_BANNERS, source: "demo" };
  }
  try {
    const { data, error } = await supabase
      .from("banners")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) {
      return { data: DEMO_BANNERS, source: "demo" };
    }
    return { data, source: "supabase" };
  } catch {
    return { data: DEMO_BANNERS, source: "demo" };
  }
}

export async function fetchStores() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: DEMO_STORES, source: "demo" };
  }
  try {
    const { data, error } = await supabase
      .from("stores")
      .select("*")
      .eq("is_approved", true)
      .eq("is_active", true)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });
    if (error || !data || data.length === 0) {
      return { data: DEMO_STORES, source: "demo" };
    }
    return { data, source: "supabase" };
  } catch {
    return { data: DEMO_STORES, source: "demo" };
  }
}

export async function fetchProducts() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: DEMO_PRODUCTS, source: "demo" };
  }
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*, stores(id, name, slug, delivery_fee, delivery_time, phone, whatsapp)")
      .order("created_at", { ascending: false });
    if (error || !data || data.length === 0) {
      return { data: DEMO_PRODUCTS, source: "demo" };
    }
    const normalized = data.map((p) => ({
      ...p,
      store_name: p.stores?.name || "متجر سوق البرمبل",
      store_slug: p.stores?.slug || "",
    }));
    return { data: normalized, source: "supabase" };
  } catch {
    return { data: DEMO_PRODUCTS, source: "demo" };
  }
}

export async function fetchMarketplaceBundle() {
  const [categoriesRes, bannersRes, storesRes, productsRes] = await Promise.all([
    fetchCategories(),
    fetchBanners(),
    fetchStores(),
    fetchProducts(),
  ]);

  return {
    categories: categoriesRes.data,
    banners: bannersRes.data,
    stores: storesRes.data,
    products: productsRes.data,
    usingDemoCatalog:
      productsRes.source === "demo" || !isSupabaseConfigured,
  };
}

export async function validateCoupon(code, subtotal) {
  const normalized = String(code || "").trim().toUpperCase();
  if (!normalized) return { valid: false, message: "يرجى إدخال كود الخصم." };

  let coupon = null;
  if (isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase
        .from("coupons")
        .select("*")
        .eq("code", normalized)
        .eq("is_active", true)
        .maybeSingle();
      if (data) coupon = data;
    } catch {
      // Fallback below
    }
  }

  if (!coupon) {
    coupon = DEMO_COUPONS.find(
      (c) => c.code.toUpperCase() === normalized && c.is_active
    );
  }

  if (!coupon) {
    return { valid: false, message: "كود الخصم غير صحيح أو منتهي الصلاحية." };
  }

  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
    return { valid: false, message: "انتهت صلاحية كود الخصم." };
  }

  const minOrder = Number(coupon.min_order || 0);
  if (subtotal < minOrder) {
    return {
      valid: false,
      message: `الحد الأدنى لتطبيق الكوبون هو ${minOrder} ج.م.`,
    };
  }

  const discount =
    coupon.discount_type === "percent"
      ? Math.round((subtotal * Number(coupon.discount_value)) / 100)
      : Math.min(Number(coupon.discount_value), subtotal);

  return {
    valid: true,
    coupon,
    discount,
    message: `تم تطبيق الخصم: ${coupon.title || coupon.code}`,
  };
}

export function filterProductsByCategory(products, slug) {
  if (!slug || slug === "all") return products;
  if (slug === "offers") {
    return products.filter(
      (p) => p.is_deal || (p.old_price && Number(p.old_price) > Number(p.price))
    );
  }
  return products.filter((p) => p.category_slug === slug);
}

export function searchMarketplace(query, products, stores, categories) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return { products, stores, categories };

  const matchedProducts = products.filter(
    (p) =>
      p.name?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.store_name?.toLowerCase().includes(q) ||
      p.subcategory?.toLowerCase().includes(q)
  );
  const matchedStores = stores.filter(
    (s) =>
      s.name?.toLowerCase().includes(q) ||
      s.description?.toLowerCase().includes(q) ||
      s.address?.toLowerCase().includes(q)
  );
  const matchedCategories = categories.filter(
    (c) =>
      c.name_ar?.toLowerCase().includes(q) ||
      c.description_ar?.toLowerCase().includes(q)
  );

  return {
    products: matchedProducts,
    stores: matchedStores,
    categories: matchedCategories,
  };
}
