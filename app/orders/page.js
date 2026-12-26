"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Check,
  ChevronLeft,
  MessageCircle,
  Package,
  Search,
} from "lucide-react";
import { useStore } from "@/lib/store-context";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  ORDER_STATUS_MAP,
  ORDER_STEPPER_KEYS,
  formatEGP,
} from "@/lib/constants";
import { getWhatsAppOrderUrl } from "@/lib/whatsapp";

function OrderCard({ order }) {
  const statusInfo =
    ORDER_STATUS_MAP[order.status] || ORDER_STATUS_MAP.pending;
  const currentStep = statusInfo.step;

  return (
    <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          borderBottom: "1px solid #e1e9e4",
          paddingBottom: 12,
        }}
      >
        <div>
          <strong style={{ fontSize: 16, direction: "ltr", display: "inline-block" }}>
            {order.order_number}
          </strong>
          <div style={{ fontSize: 12.5, color: "#687d73" }}>
            {order.created_at
              ? new Date(order.created_at).toLocaleString("ar-EG")
              : ""}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            className="badge"
            style={{
              background: statusInfo.bg,
              color: statusInfo.color,
              fontSize: 13,
              padding: "5px 13px",
            }}
          >
            {statusInfo.label}
          </span>
          <strong style={{ color: "#0a6842", fontSize: 17 }}>
            {formatEGP(order.total)}
          </strong>
        </div>
      </div>

      {currentStep >= 0 ? (
        <div className="order-stepper">
          {ORDER_STEPPER_KEYS.map((key, idx) => {
            const meta = ORDER_STATUS_MAP[key];
            const isDone = idx < currentStep;
            const isCurrent = idx === currentStep;
            return (
              <div
                key={key}
                className={`step-item ${isDone ? "done" : ""} ${
                  isCurrent ? "current" : ""
                }`}
              >
                <span className="step-circle">
                  {isDone ? <Check size={15} /> : idx + 1}
                </span>
                <span>{meta.label}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="alert alert-danger">{statusInfo.desc}</div>
      )}

      <div style={{ fontSize: 13.5, color: "#3f544a" }}>
        <strong>{order.customer_name}</strong> •{" "}
        <span dir="ltr">{order.customer_phone}</span> • {order.delivery_area} —{" "}
        {order.customer_address}
      </div>

      {Array.isArray(order.items) && order.items.length > 0 && (
        <div
          style={{
            background: "#f8faf9",
            borderRadius: 12,
            padding: 12,
            display: "flex",
            flexDirection: "column",
            gap: 6,
          }}
        >
          {order.items.map((it, idx) => (
            <div
              key={it.id || idx}
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 13.5,
              }}
            >
              <span>
                {it.quantity} × {it.product_name || it.name}
              </span>
              <strong>{formatEGP(it.line_total || it.unit_price * it.quantity)}</strong>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <a
          href={getWhatsAppOrderUrl(order)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-whatsapp btn-sm"
        >
          <MessageCircle size={15} />
          <span>إعادة إرسال / استفسار واتساب</span>
        </a>
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const { user, localOrders } = useStore();
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [trackError, setTrackError] = useState("");
  const [searching, setSearching] = useState(false);

  const [dbOrders, setDbOrders] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    if (!user || !isSupabaseConfigured || !supabase) return;
    setLoadingHistory(true);
    supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) {
          setDbOrders(
            data.map((o) => ({ ...o, items: o.order_items || [] }))
          );
        }
        setLoadingHistory(false);
      });
  }, [user]);

  const handleTrack = async (e) => {
    e.preventDefault();
    setTrackError("");
    setTrackedOrder(null);
    const num = orderNumber.trim().toUpperCase();
    const cleanPhone = phone.replace(/\D/g, "");
    if (!num || cleanPhone.length < 8) {
      setTrackError("يرجى إدخال رقم الطلب ورقم الهاتف المسجل بالطلب.");
      return;
    }

    setSearching(true);
    // Try Supabase RPC first
    if (isSupabaseConfigured && supabase) {
      try {
        const { data } = await supabase.rpc("lookup_order_status", {
          p_order_number: num,
          p_phone: phone.trim(),
        });
        if (data) {
          setTrackedOrder(data);
          setSearching(false);
          return;
        }
      } catch {
        // Fallback to local receipts below
      }
    }

    const foundLocal = localOrders.find(
      (o) =>
        o.order_number?.toUpperCase() === num &&
        o.customer_phone?.replace(/\D/g, "") === cleanPhone
    );
    if (foundLocal) {
      setTrackedOrder(foundLocal);
    } else {
      setTrackError(
        "لم يتم العثور على طلب بهذه البيانات. تأكد من رقم الطلب ورقم الهاتف."
      );
    }
    setSearching(false);
  };

  // Merge unique DB orders and local receipts
  const combinedHistory = [
    ...dbOrders,
    ...localOrders.filter(
      (lo) => !dbOrders.some((db) => db.order_number === lo.order_number)
    ),
  ];

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <div className="breadcrumb dark">
        <Link href="/">الرئيسية</Link>
        <ChevronLeft size={14} />
        <span>تتبع الطلبات وسجل المشتريات</span>
      </div>

      <h1 className="section-title" style={{ marginBottom: 18 }}>
        متابعة حالة الطلب وسجل الطلبات
      </h1>

      <div className="panel" style={{ marginBottom: 24 }}>
        <h2 className="panel-title">
          <Search size={19} color="#0a6842" />
          <span>تتبع طلبك برقم الطلب</span>
        </h2>
        <form onSubmit={handleTrack} className="form-grid">
          <div className="form-group">
            <label htmlFor="track-num" className="form-label">
              رقم الطلب
            </label>
            <input
              id="track-num"
              type="text"
              className="input"
              dir="ltr"
              placeholder="SB-261226-1234"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="track-phone" className="form-label">
              رقم الهاتف المستخدم في الطلب
            </label>
            <input
              id="track-phone"
              type="tel"
              className="input"
              dir="ltr"
              placeholder="01XXXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="form-group full">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={searching}
            >
              {searching ? "جارٍ البحث..." : "عرض حالة الطلب"}
            </button>
          </div>
        </form>

        {trackError && (
          <div className="alert alert-danger" style={{ marginTop: 14 }}>
            {trackError}
          </div>
        )}
      </div>

      {trackedOrder && (
        <div style={{ marginBottom: 28 }}>
          <h2 className="section-title" style={{ fontSize: 20, marginBottom: 12 }}>
            نتيجة البحث
          </h2>
          <OrderCard order={trackedOrder} />
        </div>
      )}

      <div className="section-header">
        <h2 className="section-title" style={{ fontSize: 21 }}>
          سجل طلباتك السابقة ({combinedHistory.length})
        </h2>
      </div>

      {loadingHistory ? (
        <div className="panel">جارٍ تحميل سجل الطلبات...</div>
      ) : combinedHistory.length === 0 ? (
        <div className="empty-state">
          <Package size={44} color="#94a3b8" />
          <h3>لا توجد طلبات مسجلة حتى الآن</h3>
          <p>
            عند إتمام أي طلب من سوق البرمبل سيظهر هنا لتتمكن من متابعة حالته خطوة
            بخطوة.
          </p>
          <Link href="/" className="btn btn-primary">
            تصفح المنتجات
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {combinedHistory.map((order) => (
            <OrderCard key={order.order_number} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
