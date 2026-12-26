"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronLeft,
  MessageCircle,
  Package,
  Store,
  Tag,
  Truck,
  ShoppingBag,
} from "lucide-react";
import { useStore } from "@/lib/store-context";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { validateCoupon } from "@/lib/data";
import {
  DEFAULT_DELIVERY_FEE,
  DELIVERY_AREAS,
  FREE_DELIVERY_THRESHOLD,
  WHATSAPP_DISPLAY,
  formatEGP,
  generateOrderNumber,
} from "@/lib/constants";
import { getWhatsAppOrderUrl } from "@/lib/whatsapp";

export default function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    clearCart,
    user,
    profile,
    saveLocalOrderReceipt,
    notify,
  } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryArea, setDeliveryArea] = useState(DELIVERY_AREAS[0]);
  const [customerAddress, setCustomerAddress] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState("delivery");
  const [notes, setNotes] = useState("");

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (profile) {
      if (profile.full_name && !customerName) setCustomerName(profile.full_name);
      if (profile.phone && !customerPhone) setCustomerPhone(profile.phone);
      if (profile.address && !customerAddress)
        setCustomerAddress(profile.address);
    }
  }, [profile]);

  const deliveryFee =
    deliveryMethod === "pickup" || cart.length === 0
      ? 0
      : cartSubtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : DEFAULT_DELIVERY_FEE;

  const total = Math.max(0, cartSubtotal - discount + deliveryFee);

  const handleApplyCoupon = async () => {
    setCouponMsg("");
    const res = await validateCoupon(couponCode, cartSubtotal);
    if (res.valid) {
      setAppliedCoupon(res.coupon.code);
      setDiscount(res.discount);
      setCouponMsg(res.message);
      notify("تم تطبيق كود الخصم بنجاح", "success");
    } else {
      setAppliedCoupon(null);
      setDiscount(0);
      setCouponMsg(res.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (cart.length === 0) {
      setErrorMsg("سلة المشتريات فارغة.");
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setErrorMsg("يرجى إدخال الاسم ورقم الهاتف والعنوان بالتفصيل.");
      return;
    }

    const cleanPhone = customerPhone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      setErrorMsg("يرجى إدخال رقم هاتف مصري صحيح.");
      return;
    }

    setSubmitting(true);
    const orderNumber = generateOrderNumber();

    const orderPayload = {
      order_number: orderNumber,
      user_id: user?.id || null,
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim(),
      customer_address: customerAddress.trim(),
      delivery_area: deliveryMethod === "pickup" ? "استلام من المحل" : deliveryArea,
      delivery_method: deliveryMethod,
      delivery_fee: deliveryFee,
      coupon_code: appliedCoupon,
      discount,
      subtotal: cartSubtotal,
      total,
      notes: notes.trim(),
      status: "pending",
      whatsapp_sent: true,
      created_at: new Date().toISOString(),
    };

    const itemsPayload = cart.map((item) => ({
      product_id: item.id?.length === 36 ? item.id : null,
      store_id: item.store_id?.length === 36 ? item.store_id : null,
      product_name: item.name,
      product_image: item.image_url || "",
      store_name: item.store_name || "",
      unit_price: Number(item.price),
      quantity: Number(item.quantity),
      line_total: Number(item.price) * Number(item.quantity),
      item_status: "pending",
    }));

    let savedToDb = false;
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: insertedOrder, error: orderErr } = await supabase
          .from("orders")
          .insert(orderPayload)
          .select()
          .single();

        if (!orderErr && insertedOrder?.id) {
          const rows = itemsPayload.map((it) => ({
            ...it,
            order_id: insertedOrder.id,
          }));
          await supabase.from("order_items").insert(rows);
          savedToDb = true;
        }
      } catch {
        // Still allow WhatsApp confirmation + local tracking receipt
      }
    }

    const fullOrder = {
      ...orderPayload,
      items: itemsPayload,
      saved_to_db: savedToDb,
    };

    saveLocalOrderReceipt(fullOrder);
    setConfirmedOrder(fullOrder);
    clearCart();
    setSubmitting(false);

    // Open WhatsApp automatically in new tab with full formatted order
    const waUrl = getWhatsAppOrderUrl(fullOrder);
    if (typeof window !== "undefined") {
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }
    notify("تم تسجيل الطلب وتجهيز رسالة واتساب للتأكيد", "success");
  };

  if (confirmedOrder) {
    const waUrl = getWhatsAppOrderUrl(confirmedOrder);
    return (
      <div className="container" style={{ padding: "40px 0 60px" }}>
        <div
          className="panel"
          style={{
            maxWidth: 680,
            marginInline: "auto",
            textAlign: "center",
            padding: "36px 28px",
          }}
        >
          <CheckCircle2
            size={62}
            color="#059669"
            style={{ marginInline: "auto", marginBottom: 12 }}
          />
          <h1 style={{ margin: "0 0 8px", fontSize: 28, fontWeight: 900 }}>
            تم استلام طلبك بنجاح!
          </h1>
          <p style={{ margin: "0 0 18px", color: "#3f544a", fontSize: 15 }}>
            رقم الطلب الخاص بك:{" "}
            <strong
              style={{
                background: "#e5f4ec",
                color: "#06442b",
                padding: "3px 12px",
                borderRadius: 99,
                direction: "ltr",
                display: "inline-block",
              }}
            >
              {confirmedOrder.order_number}
            </strong>
          </p>

          <div
            className={`alert ${
              confirmedOrder.saved_to_db ? "alert-success" : "alert-warning"
            }`}
            style={{ textAlign: "right", marginBottom: 18 }}
          >
            <span>
              {confirmedOrder.saved_to_db
                ? "تم حفظ طلبك في قاعدة بيانات سوق البرمبل بنجاح، ويمكنك متابعة حالته في أي وقت من صفحة تتبع الطلبات."
                : "تم حفظ نسخة من الطلب على جهازك وتجهيز رسالة واتساب لإرسالها مباشرة إلى إدارة سوق البرمبل (" +
                  WHATSAPP_DISPLAY +
                  "). لحفظ الطلبات مركزياً في Supabase، تأكد من إضافة مفتاح Publishable Key وتنفيذ ملف schema.sql."}
            </span>
          </div>

          <div
            style={{
              textAlign: "right",
              background: "#f8faf9",
              border: "1px solid #e1e9e4",
              borderRadius: 14,
              padding: 16,
              marginBottom: 20,
            }}
          >
            <div className="summary-row">
              <span>العميل:</span>
              <strong>{confirmedOrder.customer_name}</strong>
            </div>
            <div className="summary-row">
              <span>الهاتف:</span>
              <strong dir="ltr">{confirmedOrder.customer_phone}</strong>
            </div>
            <div className="summary-row">
              <span>العنوان:</span>
              <strong>
                {confirmedOrder.delivery_area} — {confirmedOrder.customer_address}
              </strong>
            </div>
            <div className="summary-row total">
              <span>الإجمالي النهائي:</span>
              <span>{formatEGP(confirmedOrder.total)}</span>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-lg"
            >
              <MessageCircle size={19} />
              <span>إرسال تأكيد الطلب عبر واتساب ({WHATSAPP_DISPLAY})</span>
            </a>
            <Link href="/orders" className="btn btn-primary btn-lg">
              <Package size={18} />
              <span>تتبع حالة الطلب</span>
            </Link>
            <Link href="/" className="btn btn-outline btn-lg">
              العودة للرئيسية
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <div className="breadcrumb dark">
        <Link href="/">الرئيسية</Link>
        <ChevronLeft size={14} />
        <Link href="/cart">سلة المشتريات</Link>
        <ChevronLeft size={14} />
        <span>إتمام الطلب</span>
      </div>

      <h1 className="section-title" style={{ marginBottom: 18 }}>
        إتمام الطلب والتأكيد عبر واتساب
      </h1>

      {cart.length === 0 ? (
        <div className="empty-state">
          <ShoppingBag size={44} color="#94a3b8" />
          <h3>لا توجد منتجات في السلة حالياً</h3>
          <p>أضف المنتجات التي ترغب في شرائها أولاً ثم عد إلى صفحة إتمام الطلب.</p>
          <Link href="/" className="btn btn-primary">
            تصفح سوق البرمبل
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="split-layout">
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {errorMsg && <div className="alert alert-danger">{errorMsg}</div>}

            <div className="panel">
              <h2 className="panel-title">1. بيانات العميل والتوصيل</h2>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="checkout-name" className="form-label">
                    الاسم الكامل *
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    className="input"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="مثال: أحمد محمد علي"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="checkout-phone" className="form-label">
                    رقم الهاتف / واتساب *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    dir="ltr"
                    className="input"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                  />
                </div>

                <div className="form-group full">
                  <label className="form-label">طريقة الاستلام *</label>
                  <div className="form-grid">
                    <label
                      className={`delivery-option ${
                        deliveryMethod === "delivery" ? "active" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="deliveryMethod"
                        checked={deliveryMethod === "delivery"}
                        onChange={() => setDeliveryMethod("delivery")}
                      />
                      <Truck size={20} color="#0a6842" />
                      <div>
                        <strong style={{ display: "block", fontSize: 14 }}>
                          توصيل حتى باب المنزل
                        </strong>
                        <span style={{ fontSize: 12, color: "#687d73" }}>
                          {cartSubtotal >= FREE_DELIVERY_THRESHOLD
                            ? "مجاني لهذا الطلب"
                            : `${formatEGP(DEFAULT_DELIVERY_FEE)} داخل البرمبل`}
                        </span>
                      </div>
                    </label>

                    <label
                      className={`delivery-option ${
                        deliveryMethod === "pickup" ? "active" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="deliveryMethod"
                        checked={deliveryMethod === "pickup"}
                        onChange={() => setDeliveryMethod("pickup")}
                      />
                      <Store size={20} color="#f97316" />
                      <div>
                        <strong style={{ display: "block", fontSize: 14 }}>
                          استلام مباشر من المحل
                        </strong>
                        <span style={{ fontSize: 12, color: "#687d73" }}>
                          مجاني بدون رسوم توصيل
                        </span>
                      </div>
                    </label>
                  </div>
                </div>

                {deliveryMethod === "delivery" && (
                  <div className="form-group full">
                    <label htmlFor="checkout-area" className="form-label">
                      المنطقة داخل قرية البرمبل
                    </label>
                    <select
                      id="checkout-area"
                      className="select"
                      value={deliveryArea}
                      onChange={(e) => setDeliveryArea(e.target.value)}
                    >
                      {DELIVERY_AREAS.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="form-group full">
                  <label htmlFor="checkout-address" className="form-label">
                    العنوان بالتفصيل / أقرب معلم مميز *
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    required
                    className="input"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="مثال: بجوار المسجد الكبير، منزل رقم 12، الدور الثاني"
                  />
                </div>

                <div className="form-group full">
                  <label htmlFor="checkout-notes" className="form-label">
                    ملاحظات إضافية (اختياري)
                  </label>
                  <textarea
                    id="checkout-notes"
                    className="textarea"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="أي طلبات خاصة مثل درجة التسوية، المقاس، أو وقت التوصيل المفضل..."
                  />
                </div>
              </div>
            </div>

            <div className="panel">
              <h2 className="panel-title">
                <Tag size={18} color="#f97316" />
                <span>2. كود الخصم (اختياري)</span>
              </h2>
              <div style={{ display: "flex", gap: 10 }}>
                <input
                  type="text"
                  className="input"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="مثال: BERMBEL10"
                  dir="ltr"
                />
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleApplyCoupon}
                >
                  تطبيق
                </button>
              </div>
              {couponMsg && (
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 13,
                    fontWeight: 700,
                    color: appliedCoupon ? "#059669" : "#dc2626",
                  }}
                >
                  {couponMsg}
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="panel" style={{ position: "sticky", top: 150 }}>
            <h2 className="panel-title">ملخص طلبك ({cart.length})</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
              {cart.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    paddingBottom: 10,
                    borderBottom: "1px solid #edf2ef",
                  }}
                >
                  <img
                    src={item.image_url}
                    alt={item.name}
                    style={{ width: 48, height: 48, borderRadius: 10, objectFit: "cover" }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: 12, color: "#687d73" }}>
                      {item.quantity} × {formatEGP(item.price)}
                    </div>
                  </div>
                  <strong style={{ fontSize: 13.5, color: "#0a6842" }}>
                    {formatEGP(item.price * item.quantity)}
                  </strong>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div className="summary-row">
                <span>إجمالي المنتجات</span>
                <strong>{formatEGP(cartSubtotal)}</strong>
              </div>
              {discount > 0 && (
                <div className="summary-row" style={{ color: "#059669" }}>
                  <span>الخصم ({appliedCoupon})</span>
                  <strong>-{formatEGP(discount)}</strong>
                </div>
              )}
              <div className="summary-row">
                <span>رسوم التوصيل</span>
                <strong>
                  {deliveryFee === 0 ? "مجاني" : formatEGP(deliveryFee)}
                </strong>
              </div>
              <div className="summary-row total">
                <span>الإجمالي النهائي</span>
                <span>{formatEGP(total)}</span>
              </div>
            </div>

            <div className="alert alert-success" style={{ marginTop: 14, fontSize: 12.5 }}>
              <span>
                الدفع نقداً عند الاستلام. عند تأكيد الطلب سيتم فتح واتساب برقم{" "}
                <strong dir="ltr">{WHATSAPP_DISPLAY}</strong> محمّلاً بجميع تفاصيل
                طلبك تلقائياً.
              </span>
            </div>

            <button
              type="submit"
              className="btn btn-whatsapp btn-lg btn-block"
              disabled={submitting}
              style={{ marginTop: 16 }}
            >
              <MessageCircle size={19} />
              <span>
                {submitting
                  ? "جارٍ تأكيد الطلب..."
                  : "تأكيد الطلب وإرساله لواتساب"}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
