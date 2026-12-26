"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  Package,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Upload,
  AlertTriangle,
  XCircle,
  Edit3,
} from "lucide-react";
import { useStore } from "@/lib/store-context";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { DEMO_CATEGORIES } from "@/lib/demo-catalog";
import { ORDER_STATUS_MAP, formatEGP } from "@/lib/constants";

export default function MerchantDashboardPage() {
  const { user, profile, authLoading, notify } = useStore();
  const [tab, setTab] = useState("overview");
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Store registration / edit form
  const [storeForm, setStoreForm] = useState({
    name: "",
    description: "",
    category_slug: "grocery",
    store_type: "shop",
    phone: "",
    whatsapp: "",
    address: "قرية البرمبل، أطفيح، الجيزة",
    delivery_time: "25 - 40 دقيقة",
    delivery_fee: 15,
    opening_hours: "يومياً من 9 صباحاً حتى 12 منتصف الليل",
  });

  // Product form
  const emptyProduct = {
    id: null,
    name: "",
    category_slug: "grocery",
    subcategory: "",
    description: "",
    price: "",
    old_price: "",
    stock: 20,
    unit: "قطعة",
    image_url: "",
    is_available: true,
    is_deal: false,
  };
  const [prodForm, setProdForm] = useState(emptyProduct);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadMerchantData = useCallback(async () => {
    if (!user || !isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data: myStore } = await supabase
        .from("stores")
        .select("*")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (myStore) {
        setStore(myStore);
        setStoreForm({
          name: myStore.name || "",
          description: myStore.description || "",
          category_slug: myStore.category_slug || "grocery",
          store_type: myStore.store_type || "shop",
          phone: myStore.phone || "",
          whatsapp: myStore.whatsapp || "",
          address: myStore.address || "",
          delivery_time: myStore.delivery_time || "25 - 40 دقيقة",
          delivery_fee: myStore.delivery_fee ?? 15,
          opening_hours: myStore.opening_hours || "",
        });

        const [{ data: myProds }, { data: myOrderItems }] = await Promise.all([
          supabase
            .from("products")
            .select("*")
            .eq("store_id", myStore.id)
            .order("created_at", { ascending: false }),
          supabase
            .from("order_items")
            .select("*, orders(*)")
            .eq("store_id", myStore.id)
            .order("id", { ascending: false }),
        ]);
        setProducts(myProds || []);
        setOrderItems(myOrderItems || []);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadMerchantData();
  }, [loadMerchantData]);

  const handleSaveStore = async (e) => {
    e.preventDefault();
    if (!user || !supabase) return;
    setSaving(true);
    const slug =
      store?.slug ||
      `store-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`;
    const payload = {
      ...storeForm,
      slug,
      owner_id: user.id,
      delivery_fee: Number(storeForm.delivery_fee) || 0,
      logo_url: store?.logo_url || "/images/cat-grocery.jpg",
      cover_url: store?.cover_url || "/images/cat-grocery.jpg",
    };

    const query = store
      ? supabase.from("stores").update(payload).eq("id", store.id).select().single()
      : supabase.from("stores").insert(payload).select().single();

    const { data, error } = await query;
    setSaving(false);
    if (error) {
      notify(error.message || "تعذر حفظ بيانات المتجر", "error");
      return;
    }
    setStore(data);
    notify(
      store
        ? "تم تحديث بيانات المتجر بنجاح"
        : "تم تسجيل متجرك بنجاح! في انتظار موافقة مدير السوق للظهور للعامة.",
      "success"
    );
  };

  const handleImageUpload = async (file) => {
    if (!file || !supabase || !user) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `products/${user.id}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from("marketplace")
        .upload(path, file, { upsert: true });
      if (error) {
        notify("تعذر رفع الصورة: تأكد من إنشاء bucket باسم marketplace", "error");
        return;
      }
      const { data } = supabase.storage.from("marketplace").getPublicUrl(path);
      if (data?.publicUrl) {
        setProdForm((prev) => ({ ...prev, image_url: data.publicUrl }));
        notify("تم رفع صورة المنتج بنجاح", "success");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!store || !supabase) return;
    setSaving(true);
    const payload = {
      store_id: store.id,
      name: prodForm.name.trim(),
      slug: `p-${Date.now().toString(36)}`,
      category_slug: prodForm.category_slug,
      subcategory: prodForm.subcategory.trim(),
      description: prodForm.description.trim(),
      price: Number(prodForm.price),
      old_price: prodForm.old_price ? Number(prodForm.old_price) : null,
      stock: Number(prodForm.stock) || 0,
      unit: prodForm.unit.trim() || "قطعة",
      image_url: prodForm.image_url.trim() || "/images/cat-grocery.jpg",
      is_available: Boolean(prodForm.is_available),
      is_deal: Boolean(prodForm.is_deal),
      is_demo: false,
    };

    const query = prodForm.id
      ? supabase.from("products").update(payload).eq("id", prodForm.id)
      : supabase.from("products").insert(payload);

    const { error } = await query;
    setSaving(false);
    if (error) {
      notify(error.message || "تعذر حفظ المنتج", "error");
      return;
    }
    notify(prodForm.id ? "تم تعديل المنتج بنجاح" : "تمت إضافة المنتج بنجاح", "success");
    setProdForm(emptyProduct);
    loadMerchantData();
  };

  const handleDeleteProduct = async (id) => {
    if (!supabase || !confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (!error) {
      notify("تم حذف المنتج");
      loadMerchantData();
    }
  };

  const handleOrderStatus = async (itemId, orderId, status) => {
    if (!supabase) return;
    await supabase
      .from("order_items")
      .update({ item_status: status })
      .eq("id", itemId);
    if (orderId) {
      await supabase.from("orders").update({ status }).eq("id", orderId);
    }
    notify(`تم تحديث حالة الطلب إلى: ${ORDER_STATUS_MAP[status]?.label || status}`);
    loadMerchantData();
  };

  if (authLoading || loading) {
    return (
      <div className="container" style={{ padding: "50px 0" }}>
        <div className="panel">جارٍ تحميل لوحة التاجر...</div>
      </div>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="container" style={{ padding: "50px 0" }}>
        <div className="empty-state">
          <AlertTriangle size={46} color="#ea580c" />
          <h1>لوحة التاجر جاهزة وتنتظر ربط Supabase</h1>
          <p>
            بمجرد إضافة مفتاح <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> في
            إعدادات Vercel وتشغيل ملف <code>supabase/schema.sql</code>، ستتمكن من
            تسجيل متجرك وإضافة منتجاتك ورفع الصور ومتابعة الطلبات والمبيعات
            الحقيقية مباشرة.
          </p>
          <Link href="/" className="btn btn-primary">
            العودة للرئيسية
          </Link>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container" style={{ padding: "50px 0" }}>
        <div className="empty-state">
          <Store size={48} color="#0a6842" />
          <h1>سجّل دخولك للوصول إلى لوحة التاجر</h1>
          <p>
            قم بإنشاء حساب تاجر أو تسجيل الدخول لإدارة متجرك، إضافة المنتجات
            ورفع الصور، ومتابعة طلبات أهالي قرية البرمبل.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/auth/login" className="btn btn-primary">
              تسجيل الدخول
            </Link>
            <Link href="/auth/register" className="btn btn-orange">
              إنشاء حساب تاجر جديد
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Real computed sales strictly from actual DB order_items (never fake data!)
  const validOrderItems = orderItems.filter(
    (oi) => oi.item_status !== "rejected" && oi.item_status !== "cancelled"
  );
  const realSales = validOrderItems.reduce(
    (sum, oi) => sum + Number(oi.line_total || 0),
    0
  );
  const pendingCount = orderItems.filter(
    (oi) => oi.item_status === "pending"
  ).length;

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <div className="dash-header">
        <div>
          <span className="hero-badge" style={{ marginBottom: 8 }}>
            <Store size={14} />
            <span>لوحة تحكم التاجر</span>
          </span>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 900 }}>
            {store ? store.name : `أهلاً ${profile?.full_name || "بك"}`}
          </h1>
          <p style={{ margin: "4px 0 0", opacity: 0.85, fontSize: 13.5 }}>
            {store
              ? store.is_approved
                ? "متجرك معتمد وظاهر للعملاء في سوق البرمبل"
                : "متجرك مسجل وفي انتظار مراجعة وموافقة مدير السوق"
              : "ابدأ بتسجيل بيانات متجرك لعرض منتجاتك في سوق البرمبل"}
          </p>
        </div>
        {store?.slug && (
          <Link href={`/stores/${store.slug}`} className="btn btn-orange">
            معاينة صفحة متجري
          </Link>
        )}
      </div>

      {/* Real Stats */}
      <div className="dash-stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <BarChart3 size={22} />
          </div>
          <div>
            <div className="stat-val">{formatEGP(realSales)}</div>
            <div className="stat-label">إجمالي المبيعات الحقيقية</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">
            <ShoppingBag size={22} />
          </div>
          <div>
            <div className="stat-val">{orderItems.length}</div>
            <div className="stat-label">إجمالي الطلبات الواردة</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">
            <AlertTriangle size={22} />
          </div>
          <div>
            <div className="stat-val">{pendingCount}</div>
            <div className="stat-label">طلبات بانتظار القرار</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <Package size={22} />
          </div>
          <div>
            <div className="stat-val">{products.length}</div>
            <div className="stat-label">المنتجات المسجلة</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="dash-tabs">
        {[
          { key: "overview", label: "بيانات المتجر", icon: Store },
          { key: "products", label: `المنتجات (${products.length})`, icon: Package },
          { key: "orders", label: `الطلبات (${orderItems.length})`, icon: ShoppingBag },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              className={`dash-tab ${tab === t.key ? "active" : ""}`}
              onClick={() => setTab(t.key)}
            >
              <Icon size={16} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* STORE REGISTRATION / SETTINGS */}
      {tab === "overview" && (
        <div className="panel">
          <h2 className="panel-title">
            {store ? "تعديل بيانات متجرك" : "تسجيل متجر جديد في سوق البرمبل"}
          </h2>
          {profile?.role === "customer" && !store && (
            <div className="alert alert-warning" style={{ marginBottom: 14 }}>
              حسابك مسجل حالياً كـ "عميل". لتسجيل متجر جديد يرجى إنشاء حساب تاجر
              أو التواصل مع مدير السوق لترقية صلاحية حسابك إلى تاجر.
            </div>
          )}
          <form onSubmit={handleSaveStore} className="form-grid">
            <div className="form-group">
              <label className="form-label">اسم المتجر / المطعم *</label>
              <input
                required
                className="input"
                value={storeForm.name}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, name: e.target.value })
                }
                placeholder="مثال: سوبر ماركت النور"
              />
            </div>
            <div className="form-group">
              <label className="form-label">القسم الرئيسي</label>
              <select
                className="select"
                value={storeForm.category_slug}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, category_slug: e.target.value })
                }
              >
                {DEMO_CATEGORIES.filter((c) => c.slug !== "offers").map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name_ar}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">نوع النشاط</label>
              <select
                className="select"
                value={storeForm.store_type}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, store_type: e.target.value })
                }
              >
                <option value="shop">محل / متجر</option>
                <option value="restaurant">مطعم / مخبز / حلواني</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">رقم الهاتف</label>
              <input
                dir="ltr"
                className="input"
                value={storeForm.phone}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, phone: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">رقم الواتساب</label>
              <input
                dir="ltr"
                className="input"
                value={storeForm.whatsapp}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, whatsapp: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">رسوم التوصيل (ج.م)</label>
              <input
                type="number"
                min="0"
                className="input"
                value={storeForm.delivery_fee}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, delivery_fee: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">مدة التوصيل التقديرية</label>
              <input
                className="input"
                value={storeForm.delivery_time}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, delivery_time: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">مواعيد العمل</label>
              <input
                className="input"
                value={storeForm.opening_hours}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, opening_hours: e.target.value })
                }
              />
            </div>
            <div className="form-group full">
              <label className="form-label">العنوان داخل قرية البرمبل</label>
              <input
                className="input"
                value={storeForm.address}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, address: e.target.value })
                }
              />
            </div>
            <div className="form-group full">
              <label className="form-label">وصف المتجر</label>
              <textarea
                className="textarea"
                value={storeForm.description}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, description: e.target.value })
                }
              />
            </div>
            <div className="form-group full">
              <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
                {saving
                  ? "جارٍ الحفظ..."
                  : store
                  ? "حفظ التعديلات"
                  : "تسجيل المتجر الآن"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PRODUCTS MANAGEMENT */}
      {tab === "products" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {!store ? (
            <div className="alert alert-warning">
              يرجى تسجيل بيانات متجرك أولاً من تبويب "بيانات المتجر" قبل إضافة
              المنتجات.
            </div>
          ) : (
            <>
              <div className="panel">
                <h2 className="panel-title">
                  <Plus size={18} color="#0a6842" />
                  <span>
                    {prodForm.id ? "تعديل منتج" : "إضافة منتج جديد"}
                  </span>
                </h2>
                <form onSubmit={handleSaveProduct} className="form-grid">
                  <div className="form-group">
                    <label className="form-label">اسم المنتج *</label>
                    <input
                      required
                      className="input"
                      value={prodForm.name}
                      onChange={(e) =>
                        setProdForm({ ...prodForm, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">القسم</label>
                    <select
                      className="select"
                      value={prodForm.category_slug}
                      onChange={(e) =>
                        setProdForm({
                          ...prodForm,
                          category_slug: e.target.value,
                        })
                      }
                    >
                      {DEMO_CATEGORIES.filter((c) => c.slug !== "offers").map(
                        (c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name_ar}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">السعر (ج.م) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      className="input"
                      value={prodForm.price}
                      onChange={(e) =>
                        setProdForm({ ...prodForm, price: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">السعر قبل الخصم (اختياري)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      className="input"
                      value={prodForm.old_price}
                      onChange={(e) =>
                        setProdForm({ ...prodForm, old_price: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">المخزون (الكمية)</label>
                    <input
                      type="number"
                      min="0"
                      className="input"
                      value={prodForm.stock}
                      onChange={(e) =>
                        setProdForm({ ...prodForm, stock: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">الوحدة (كيلو / قطعة / وجبة)</label>
                    <input
                      className="input"
                      value={prodForm.unit}
                      onChange={(e) =>
                        setProdForm({ ...prodForm, unit: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group full">
                    <label className="form-label">رفع صورة المنتج أو رابط الصورة</label>
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                      <input
                        className="input"
                        style={{ flex: 1 }}
                        dir="ltr"
                        placeholder="https://... أو ارفع صورة من جهازك"
                        value={prodForm.image_url}
                        onChange={(e) =>
                          setProdForm({ ...prodForm, image_url: e.target.value })
                        }
                      />
                      <label className="btn btn-outline btn-sm" style={{ cursor: "pointer" }}>
                        <Upload size={15} />
                        <span>{uploading ? "جارٍ الرفع..." : "رفع صورة"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={(e) =>
                            handleImageUpload(e.target.files?.[0])
                          }
                        />
                      </label>
                    </div>
                  </div>
                  <div className="form-group full">
                    <label className="form-label">وصف المنتج</label>
                    <textarea
                      className="textarea"
                      value={prodForm.description}
                      onChange={(e) =>
                        setProdForm({
                          ...prodForm,
                          description: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-group full" style={{ flexDirection: "row", gap: 18, alignItems: "center" }}>
                    <label style={{ display: "inline-flex", gap: 6, alignItems: "center", fontWeight: 700 }}>
                      <input
                        type="checkbox"
                        checked={prodForm.is_available}
                        onChange={(e) =>
                          setProdForm({
                            ...prodForm,
                            is_available: e.target.checked,
                          })
                        }
                      />
                      متاح للطلب
                    </label>
                    <label style={{ display: "inline-flex", gap: 6, alignItems: "center", fontWeight: 700 }}>
                      <input
                        type="checkbox"
                        checked={prodForm.is_deal}
                        onChange={(e) =>
                          setProdForm({
                            ...prodForm,
                            is_deal: e.target.checked,
                          })
                        }
                      />
                      عرض خاص في عروض اليوم
                    </label>
                  </div>
                  <div className="form-group full" style={{ flexDirection: "row", gap: 10 }}>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving
                        ? "جارٍ الحفظ..."
                        : prodForm.id
                        ? "تحديث المنتج"
                        : "إضافة المنتج"}
                    </button>
                    {prodForm.id && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => setProdForm(emptyProduct)}
                      >
                        إلغاء التعديل
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="panel">
                <h2 className="panel-title">منتجات متجرك ({products.length})</h2>
                {products.length === 0 ? (
                  <p style={{ color: "#687d73" }}>لا توجد منتجات مضافة حتى الآن.</p>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>المنتج</th>
                          <th>السعر</th>
                          <th>المخزون</th>
                          <th>الحالة</th>
                          <th>إجراءات</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map((p) => (
                          <tr key={p.id}>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <img
                                  src={p.image_url || "/images/cat-grocery.jpg"}
                                  alt={p.name}
                                  style={{ width: 44, height: 44, borderRadius: 8, objectFit: "cover" }}
                                />
                                <strong>{p.name}</strong>
                              </div>
                            </td>
                            <td>
                              <strong>{formatEGP(p.price)}</strong>
                            </td>
                            <td>{p.stock}</td>
                            <td>
                              <span
                                className={`badge ${
                                  p.is_available ? "badge-available" : "badge-out"
                                }`}
                              >
                                {p.is_available ? "متوفر" : "غير متوفر"}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: "flex", gap: 6 }}>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() =>
                                    setProdForm({
                                      id: p.id,
                                      name: p.name,
                                      category_slug: p.category_slug || "grocery",
                                      subcategory: p.subcategory || "",
                                      description: p.description || "",
                                      price: p.price,
                                      old_price: p.old_price || "",
                                      stock: p.stock ?? 0,
                                      unit: p.unit || "قطعة",
                                      image_url: p.image_url || "",
                                      is_available: p.is_available,
                                      is_deal: p.is_deal,
                                    })
                                  }
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  onClick={() => handleDeleteProduct(p.id)}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* ORDERS */}
      {tab === "orders" && (
        <div className="panel">
          <h2 className="panel-title">الطلبات الواردة لمتجرك</h2>
          {orderItems.length === 0 ? (
            <div className="empty-state">
              <ShoppingBag size={40} color="#94a3b8" />
              <h3>لا توجد طلبات حقيقية بعد</h3>
              <p>عند قيام العملاء بالطلب من متجرك ستظهر تفاصيل الطلب هنا للقبول أو الرفض.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>رقم الطلب</th>
                    <th>العميل</th>
                    <th>المنتج والكمية</th>
                    <th>الإجمالي</th>
                    <th>الحالة</th>
                    <th>القرار</th>
                  </tr>
                </thead>
                <tbody>
                  {orderItems.map((oi) => {
                    const st =
                      ORDER_STATUS_MAP[oi.item_status] || ORDER_STATUS_MAP.pending;
                    return (
                      <tr key={oi.id}>
                        <td dir="ltr">{oi.orders?.order_number || "-"}</td>
                        <td>
                          <strong>{oi.orders?.customer_name}</strong>
                          <div style={{ fontSize: 12, color: "#687d73" }} dir="ltr">
                            {oi.orders?.customer_phone}
                          </div>
                        </td>
                        <td>
                          {oi.quantity} × {oi.product_name}
                        </td>
                        <td>
                          <strong>{formatEGP(oi.line_total)}</strong>
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{ background: st.bg, color: st.color }}
                          >
                            {st.label}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() =>
                                handleOrderStatus(oi.id, oi.order_id, "confirmed")
                              }
                            >
                              <CheckCircle2 size={14} />
                              <span>قبول</span>
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() =>
                                handleOrderStatus(oi.id, oi.order_id, "rejected")
                              }
                            >
                              <XCircle size={14} />
                              <span>رفض</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
