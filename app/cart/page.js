"use client";

import Link from "next/link";
import { ArrowLeft, ChevronLeft, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { FREE_DELIVERY_THRESHOLD, formatEGP } from "@/lib/constants";

export default function CartPage() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    estimatedDeliveryFee,
    updateCartQty,
    removeFromCart,
    clearCart,
  } = useStore();

  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / FREE_DELIVERY_THRESHOLD) * 100);

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <div className="breadcrumb dark">
        <Link href="/">الرئيسية</Link>
        <ChevronLeft size={14} />
        <span>سلة المشتريات</span>
      </div>

      <div className="section-header">
        <h1 className="section-title">سلة المشتريات ({cartCount} منتج)</h1>
        {cart.length > 0 && (
          <button type="button" className="btn btn-danger btn-sm" onClick={clearCart}>
            <Trash2 size={15} />
            <span>تفريغ السلة</span>
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="empty-state">
          <ShoppingCart size={46} color="#94a3b8" />
          <h3>سلة المشتريات فارغة حالياً</h3>
          <p>تصفح أقسام سوق البرمبل وأضف المنتجات التي تحتاجها للطلب.</p>
          <Link href="/" className="btn btn-primary btn-lg">
            ابدأ التسوق الآن
          </Link>
        </div>
      ) : (
        <div className="split-layout">
          <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="free-ship-box">
              {remaining > 0 ? (
                <span>
                  أضف {formatEGP(remaining)} إضافية للحصول على توصيل مجاني داخل قرية البرمبل!
                </span>
              ) : (
                <span>مبروك! حصلت على توصيل مجاني لطلبك داخل قرية البرمبل</span>
              )}
              <div className="free-ship-bar">
                <div className="free-ship-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>

            {cart.map((item) => (
              <div
                key={item.id}
                className="cart-item-row"
                style={{ alignItems: "center", padding: 14 }}
              >
                <img
                  src={item.image_url || "/images/cat-grocery.jpg"}
                  alt={item.name}
                  className="cart-item-img"
                  style={{ width: 84, height: 84 }}
                />
                <div className="cart-item-info">
                  <Link
                    href={`/products/${item.id}`}
                    style={{ fontSize: 15, fontWeight: 800 }}
                  >
                    {item.name}
                  </Link>
                  <div className="cart-item-store" style={{ marginTop: 3 }}>
                    {item.store_name} • سعر الوحدة: {formatEGP(item.price)}
                  </div>
                  <div className="cart-item-controls">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateCartQty(item.id, item.quantity - 1)}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="qty-val">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateCartQty(item.id, item.quantity + 1)}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <strong style={{ fontSize: 16, color: "#0a6842" }}>
                      {formatEGP(item.price * item.quantity)}
                    </strong>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeFromCart(item.id)}
                    >
                      <Trash2 size={14} />
                      <span>حذف</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="panel" style={{ position: "sticky", top: 150 }}>
            <h2 className="panel-title">ملخص الطلب</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div className="summary-row">
                <span>إجمالي المنتجات ({cartCount})</span>
                <strong>{formatEGP(cartSubtotal)}</strong>
              </div>
              <div className="summary-row">
                <span>رسوم التوصيل داخل البرمبل</span>
                <strong>
                  {estimatedDeliveryFee === 0
                    ? "مجاني"
                    : formatEGP(estimatedDeliveryFee)}
                </strong>
              </div>
              <div className="summary-row total">
                <span>الإجمالي النهائي</span>
                <span>{formatEGP(cartSubtotal + estimatedDeliveryFee)}</span>
              </div>
            </div>
            <Link
              href="/checkout"
              className="btn btn-orange btn-lg btn-block"
              style={{ marginTop: 18 }}
            >
              <span>متابعة إتمام الطلب</span>
              <ArrowLeft size={18} />
            </Link>
            <Link
              href="/"
              className="btn btn-outline btn-block"
              style={{ marginTop: 10 }}
            >
              مواصلة التسوق
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
