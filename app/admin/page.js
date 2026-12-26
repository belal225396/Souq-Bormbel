"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  BarChart3,
  Image as ImageIcon,
  Layers,
  Lock,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  Users,
  AlertTriangle,
} from "lucide-react";
import { useStore } from "@/lib/store-context";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { ORDER_STATUS_MAP, formatEGP } from "@/lib/constants";

export default function AdminDashboardPage() {
  const { user, profile, authLoading, notify } = useStore();
  const [tab, setTab] = useState("overview");
  const [loading, setLoading] = useState(true);

  const [stores, setStores] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [banners, setBanners] = useState([]);

  const [newBanner, setNewBanner] = useState({
    title: "",
    subtitle: "",
    badge_text: "",
    cta_text: "تسوق الآن",
    cta_link: "/categories/offers",
    image_url: "/images/hero-main.jpg",
    theme: "emerald",
  });

  const [newCoupon, setNewCoupon] = useState({
    code: "",
    title: "",
    discount_type: "percent",
    discount_value: 10,
    min_order: 150,
  });

  const isAdmin = Boolean(user && profile?.role === "admin");

  const loadAll = useCallback(async () => {
    if (!isAdmin || !supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [sRes, uRes, pRes, cRes, oRes, cpRes, bRes] = await Promise.all([
        supabase.from("stores").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase
          .from("products")
          .select("*, stores(name)")
          .order("created_at", { ascending: false }),
        supabase.from("categories").select("*").order("sort_order", { ascending: true }),
        supabase.from("orders").select("*").order("created_at", { ascending: false }),
        supabase.from("coupons").select("*").order("created_at", { ascending: false }),
        supabase.from("banners").select("*").order("sort_order", { ascending: true }),
      ]);
      setStores(sRes.data || []);
      setProfiles(uRes.data || []);
      setProducts(pRes.data || []);
      setCategories(cRes.data || []);
      setOrders(oRes.data || []);
      setCoupons(cpRes.data || []);
      setBanners(bRes.data || []);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authLoading) loadAll();
  }, [authLoading, loadAll]);

  const toggleStoreField = async (id, field, value) => {
    if (!supabase) return;
    await supabase.from("stores").update({ [field]: value }).eq("id", id);
    notify("تم تحديث حالة المتجر", "success");
    loadAll();
  };

  const updateUserRole = async (id, role) => {
    if (!supabase) return;
    await supabase.from("profiles").update({ role }).eq("id", id);
    notify("تم تحديث صلاحية المستخدم", "success");
    loadAll();
  };

  const updateOrderStatus = async (id, status) => {
    if (!supabase) return;
    await supabase.from("orders").update({ status }).eq("id", id);
    notify("تم تحديث حالة الطلب", "success");
    loadAll();
  };

  const deleteProduct = async (id) => {
    if (!supabase || !confirm("حذف هذا المنتج نهائياً؟")) return;
    await supabase.from("products").delete().eq("id", id);
    notify("تم حذف المنتج");
    loadAll();
  };

  const addBanner = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    const { error } = await supabase.from("banners").insert({
      ...newBanner,
      sort_order: banners.length + 1,
      is_active: true,
    });
    if (error) {
      notify(error.message, "error");
      return;
    }
    notify("تمت إضافة البنر الإعلاني", "success");
    setNewBanner({
      title: "",
      subtitle: "",
      badge_text: "",
      cta_text: "تسوق الآن",
      cta_link: "/categories/offers",
      image_url: "/images/hero-main.jpg",
      theme: "emerald",
    });
    loadAll();
  };

  const deleteBanner = async (id) => {
    if (!supabase) return;
    await supabase.from("banners").delete().eq("id", id);
    notify("تم حذف البنر");
    loadAll();
  };

  const addCoupon = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    const { error } = await supabase.from("coupons").insert({
      code: newCoupon.code.trim().toUpperCase(),
      title: newCoupon.title.trim(),
      discount_type: newCoupon.discount_type,
      discount_value: Number(newCoupon.discount_value),
      min_order: Number(newCoupon.min_order) || 0,
      is_active: true,
    });
    if (error) {
      notify(error.message, "error");
      return;
    }
    notify("تمت إضافة الكوبون بنجاح", "success");
    setNewCoupon({
      code: "",
      title: "",
      discount_type: "percent",
      discount_value: 10,
      min_order: 150,
    });
    loadAll();
  };

  const toggleCoupon = async (id, is_active) => {
    if (!supabase) return;
    await supabase.from("coupons").update({ is_active }).eq("id", id);
    loadAll();
  };

  if (authLoading || loading) {
    return (
      <div className="container" style={{ padding: "50px 0" }}>
        <div className="panel">جارٍ التحقق من صلاحيات المدير...</div>
      </div>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="container" style={{ padding: "50px 0" }}>
        <div className="empty-state">
          <AlertTriangle size={46} color="#ea580c" />
          <h1>لوحة المدير محمية وتنتظر ربط Supabase</h1>
          <p>
            يرجى ضبط مفتاح <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> في
            إعدادات Vercel وتشغيل ملف <code>supabase/schema.sql</code> لتفعيل
            الحماية بصلاحيات RLS الحقيقية.
          </p>
          <Link href="/" className="btn btn-primary">
            العودة للرئيسية
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container" style={{ padding: "50px 0" }}>
        <div className="empty-state" style={{ maxWidth: 620, marginInline: "auto" }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 20,
              background: "#fef2f2",
              color: "#dc2626",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Lock size={34} />
          </div>
          <h1>هذه الصفحة مخصصة لمدير سوق البرمبل فقط</h1>
          <p>
            {user
              ? `حسابك الحالي (${user.email}) لا يملك صلاحية مدير النظام (admin). لحماية بيانات السوق والعملاء، تم منع الوصول.`
              : "يرجى تسجيل الدخول بحساب مدير النظام للوصول إلى لوحة التحكم الإدارية."}
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {!user && (
              <Link href="/auth/login" className="btn btn-primary">
                تسجيل الدخول
              </Link>
            )}
            <Link href="/" className="btn btn-outline">
              العودة للرئيسية
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalRevenue = orders
    .filter((o) => o.status !== "rejected" && o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <div className="dash-header">
        <div>
          <span className="hero-badge" style={{ marginBottom: 8 }}>
            <ShieldCheck size={14} />
            <span>صلاحية مدير النظام (Admin)</span>
          </span>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 900 }}>
            لوحة تحكم إدارة سوق البرمبل
          </h1>
          <p style={{ margin: "4px 0 0", opacity: 0.85, fontSize: 13.5 }}>
            تحكم كامل بالتجار، العملاء، المنتجات، الأقسام، الطلبات، العروض والبنرات
          </p>
        </div>
      </div>

      <div className="dash-stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <BarChart3 size={22} />
          </div>
          <div>
            <div className="stat-val">{formatEGP(totalRevenue)}</div>
            <div className="stat-label">إجمالي المبيعات الحقيقية</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">
            <ShoppingBag size={22} />
          </div>
          <div>
            <div className="stat-val">{orders.length}</div>
            <div className="stat-label">إجمالي الطلبات</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <Store size={22} />
          </div>
          <div>
            <div className="stat-val">{stores.length}</div>
            <div className="stat-label">إجمالي المتاجر</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">
            <Users size={22} />
          </div>
          <div>
            <div className="stat-val">{profiles.length}</div>
            <div className="stat-label">المستخدمين المسجلين</div>
          </div>
        </div>
      </div>

      <div className="dash-tabs">
        {[
          { key: "overview", label: "نظرة عامة", icon: BarChart3 },
          { key: "stores", label: `التجار والمتاجر (${stores.length})`, icon: Store },
          { key: "orders", label: `الطلبات (${orders.length})`, icon: ShoppingBag },
          { key: "products", label: `المنتجات (${products.length})`, icon: Package },
          { key: "users", label: `المستخدمون (${profiles.length})`, icon: Users },
          { key: "categories", label: `الأقسام (${categories.length})`, icon: Layers },
          { key: "coupons", label: `العروض والكوبونات (${coupons.length})`, icon: Tag },
          { key: "banners", label: `البنرات (${banners.length})`, icon: ImageIcon },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              className={`dash-tab ${tab === t.key ? "active" : ""}`}
              onClick={() => setTab(t.key)}
            >
              <Icon size={15} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "overview" && (
        <div className="panel">
          <h2 className="panel-title">ملخص الأداء الحقيقي</h2>
          <p style={{ color: "#3f544a", marginTop: 0 }}>
            جميع الأرقام المعروضة هنا محسوبة مباشرة من قاعدة بيانات Supabase بدون
            أي بيانات وهمية. عدد المنتجات المسجلة: <strong>{products.length}</strong>{" "}
            — عدد الأقسام: <strong>{categories.length}</strong> — المتاجر المعتمدة:{" "}
            <strong>{stores.filter((s) => s.is_approved).length}</strong>.
          </p>
        </div>
      )}

      {tab === "stores" && (
        <div className="panel">
          <h2 className="panel-title">إدارة التجار والمتاجر</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>المتجر</th>
                  <th>القسم</th>
                  <th>الموافقة</th>
                  <th>الظهور</th>
                  <th>مميز</th>
                </tr>
              </thead>
              <tbody>
                {stores.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.name}</strong>
                      <div style={{ fontSize: 12, color: "#687d73" }}>{s.address}</div>
                    </td>
                    <td>{s.category_slug}</td>
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          s.is_approved ? "btn-primary" : "btn-outline"
                        }`}
                        onClick={() =>
                          toggleStoreField(s.id, "is_approved", !s.is_approved)
                        }
                      >
                        {s.is_approved ? "معتمد" : "اعتماد"}
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          s.is_active ? "btn-primary" : "btn-danger"
                        }`}
                        onClick={() =>
                          toggleStoreField(s.id, "is_active", !s.is_active)
                        }
                      >
                        {s.is_active ? "ظاهر" : "مخفي"}
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          s.is_featured ? "btn-orange" : "btn-outline"
                        }`}
                        onClick={() =>
                          toggleStoreField(s.id, "is_featured", !s.is_featured)
                        }
                      >
                        {s.is_featured ? "مميز" : "عادي"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="panel">
          <h2 className="panel-title">إدارة جميع الطلبات</h2>
          {orders.length === 0 ? (
            <p style={{ color: "#687d73" }}>لا توجد طلبات مسجلة بعد.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>رقم الطلب</th>
                    <th>العميل</th>
                    <th>الإجمالي</th>
                    <th>الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td dir="ltr">{o.order_number}</td>
                      <td>
                        <strong>{o.customer_name}</strong>
                        <div style={{ fontSize: 12, color: "#687d73" }} dir="ltr">
                          {o.customer_phone}
                        </div>
                      </td>
                      <td>
                        <strong>{formatEGP(o.total)}</strong>
                      </td>
                      <td>
                        <select
                          className="select"
                          style={{ width: "auto", padding: "6px 10px" }}
                          value={o.status}
                          onChange={(e) =>
                            updateOrderStatus(o.id, e.target.value)
                          }
                        >
                          {Object.entries(ORDER_STATUS_MAP).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "products" && (
        <div className="panel">
          <h2 className="panel-title">إدارة المنتجات</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>المنتج</th>
                  <th>المتجر</th>
                  <th>السعر</th>
                  <th>حذف</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.name}</strong>
                    </td>
                    <td>{p.stores?.name || "-"}</td>
                    <td>{formatEGP(p.price)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => deleteProduct(p.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="panel">
          <h2 className="panel-title">إدارة العملاء وصلاحيات المستخدمين</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>الاسم</th>
                  <th>البريد الإلكتروني</th>
                  <th>الهاتف</th>
                  <th>الصلاحية</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.full_name || "بدون اسم"}</strong>
                    </td>
                    <td dir="ltr">{u.email}</td>
                    <td dir="ltr">{u.phone || "-"}</td>
                    <td>
                      <select
                        className="select"
                        style={{ width: "auto", padding: "6px 10px" }}
                        value={u.role}
                        onChange={(e) => updateUserRole(u.id, e.target.value)}
                      >
                        <option value="customer">عميل (customer)</option>
                        <option value="merchant">تاجر (merchant)</option>
                        <option value="admin">مدير (admin)</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "categories" && (
        <div className="panel">
          <h2 className="panel-title">أقسام السوق</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>الترتيب</th>
                  <th>اسم القسم</th>
                  <th>الرابط</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td>{c.sort_order}</td>
                    <td>
                      <strong>{c.name_ar}</strong>
                    </td>
                    <td dir="ltr">/categories/{c.slug}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "coupons" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="panel">
            <h2 className="panel-title">إضافة عرض / كوبون خصم</h2>
            <form onSubmit={addCoupon} className="form-grid">
              <div className="form-group">
                <label className="form-label">كود الخصم *</label>
                <input
                  required
                  dir="ltr"
                  className="input"
                  value={newCoupon.code}
                  onChange={(e) =>
                    setNewCoupon({ ...newCoupon, code: e.target.value })
                  }
                  placeholder="EID20"
                />
              </div>
              <div className="form-group">
                <label className="form-label">وصف العرض</label>
                <input
                  className="input"
                  value={newCoupon.title}
                  onChange={(e) =>
                    setNewCoupon({ ...newCoupon, title: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">نوع الخصم</label>
                <select
                  className="select"
                  value={newCoupon.discount_type}
                  onChange={(e) =>
                    setNewCoupon({ ...newCoupon, discount_type: e.target.value })
                  }
                >
                  <option value="percent">نسبة مئوية (%)</option>
                  <option value="fixed">مبلغ ثابت (ج.م)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">قيمة الخصم *</label>
                <input
                  type="number"
                  required
                  className="input"
                  value={newCoupon.discount_value}
                  onChange={(e) =>
                    setNewCoupon({
                      ...newCoupon,
                      discount_value: e.target.value,
                    })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">الحد الأدنى للطلب (ج.م)</label>
                <input
                  type="number"
                  className="input"
                  value={newCoupon.min_order}
                  onChange={(e) =>
                    setNewCoupon({ ...newCoupon, min_order: e.target.value })
                  }
                />
              </div>
              <div className="form-group" style={{ justifyContent: "flex-end" }}>
                <button type="submit" className="btn btn-primary">
                  حفظ الكوبون
                </button>
              </div>
            </form>
          </div>
          <div className="panel">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>الكود</th>
                    <th>القيمة</th>
                    <th>الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.map((cp) => (
                    <tr key={cp.id}>
                      <td dir="ltr">
                        <strong>{cp.code}</strong>
                      </td>
                      <td>
                        {cp.discount_type === "percent"
                          ? `${cp.discount_value}%`
                          : formatEGP(cp.discount_value)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            cp.is_active ? "btn-primary" : "btn-outline"
                          }`}
                          onClick={() => toggleCoupon(cp.id, !cp.is_active)}
                        >
                          {cp.is_active ? "مفعل" : "متوقف"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === "banners" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="panel">
            <h2 className="panel-title">إضافة بنر إعلاني جديد</h2>
            <form onSubmit={addBanner} className="form-grid">
              <div className="form-group">
                <label className="form-label">العنوان *</label>
                <input
                  required
                  className="input"
                  value={newBanner.title}
                  onChange={(e) =>
                    setNewBanner({ ...newBanner, title: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">الشارة (Badge)</label>
                <input
                  className="input"
                  value={newBanner.badge_text}
                  onChange={(e) =>
                    setNewBanner({ ...newBanner, badge_text: e.target.value })
                  }
                />
              </div>
              <div className="form-group full">
                <label className="form-label">الوصف</label>
                <input
                  className="input"
                  value={newBanner.subtitle}
                  onChange={(e) =>
                    setNewBanner({ ...newBanner, subtitle: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">رابط الزر</label>
                <input
                  dir="ltr"
                  className="input"
                  value={newBanner.cta_link}
                  onChange={(e) =>
                    setNewBanner({ ...newBanner, cta_link: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">رابط الصورة</label>
                <input
                  dir="ltr"
                  className="input"
                  value={newBanner.image_url}
                  onChange={(e) =>
                    setNewBanner({ ...newBanner, image_url: e.target.value })
                  }
                />
              </div>
              <div className="form-group full">
                <button type="submit" className="btn btn-primary">
                  إضافة البنر
                </button>
              </div>
            </form>
          </div>
          <div className="panel">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>العنوان</th>
                    <th>الرابط</th>
                    <th>حذف</th>
                  </tr>
                </thead>
                <tbody>
                  {banners.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <strong>{b.title}</strong>
                      </td>
                      <td dir="ltr">{b.cta_link}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => deleteBanner(b.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
