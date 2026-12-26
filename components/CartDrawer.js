"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingCart, Trash2, X, ArrowLeft } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { FREE_DELIVERY_THRESHOLD, formatEGP } from "@/lib/constants";

export default function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    estimatedDeliveryFee,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
  } = useStore();

  if (!cartOpen) return null;

  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / FREE_DELIVERY_THRESHOLD) * 100);

  return (
    <>
      <div
        className="drawer-backdrop"
        onClick={() => setCartOpen(false)}
        aria-hidden="true"
      />
      <aside className="cart-drawer" aria-label="سلة المشتريات">
        <div className="drawer-head">
          <h3>
            <ShoppingCart size={20} color="#0a6842" />
            <span>سلة المشتريات ({cartCount})</span>
          </h3>
          <button
            type="button"
            className="drawer-close"
            onClick={() => setCartOpen(false)}
            aria-label="إغلاق السلة"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {cart.length > 0 && (
            <div className="free-ship-box">
              {remaining > 0 ? (
                <span>
                  أضف {formatEGP(remaining)} للحصول على توصيل مجاني داخل البرمبل!
                </span>
              ) : (
                <span>مبروك! حصلت على توصيل مجاني لطلبك داخل البرمبل</span>
              )}
              <div className="free-ship-bar">
                <div
                  className="free-ship-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {cart.length === 0 ? (
            <div className="empty-state" style={{ padding: "36px 16px" }}>
              <ShoppingCart size={40} color="#94a3b8" />
              <h3>سلتك فارغة حالياً</h3>
              <p>تصفح أقسام سوق البرمبل وأضف المنتجات التي تحتاجها.</p>
              <Link
                href="/categories/offers"
                className="btn btn-primary btn-sm"
                onClick={() => setCartOpen(false)}
              >
                تصفح العروض
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div className="cart-item-row" key={item.id}>
                <img
                  src={item.image_url || "/images/cat-grocery.jpg"}
                  alt={item.name}
                  className="cart-item-img"
                />
                <div className="cart-item-info">
                  <div className="cart-item-name">{item.name}</div>
                  <div className="cart-item-store">{item.store_name}</div>
                  <div className="cart-item-controls">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateCartQty(item.id, item.quantity - 1)}
                        aria-label="تقليل الكمية"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="qty-val">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateCartQty(item.id, item.quantity + 1)}
                        aria-label="زيادة الكمية"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <strong style={{ color: "#0a6842", fontSize: 14 }}>
                      {formatEGP(item.price * item.quantity)}
                    </strong>

                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ padding: 5, color: "#dc2626", border: 0 }}
                      onClick={() => removeFromCart(item.id)}
                      aria-label="حذف المنتج"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="drawer-foot">
            <div className="summary-row">
              <span>إجمالي المنتجات</span>
              <strong>{formatEGP(cartSubtotal)}</strong>
            </div>
            <div className="summary-row">
              <span>التوصيل داخل البرمبل</span>
              <strong>
                {estimatedDeliveryFee === 0
                  ? "مجاني"
                  : formatEGP(estimatedDeliveryFee)}
              </strong>
            </div>
            <div className="summary-row total">
              <span>الإجمالي التقديري</span>
              <span>{formatEGP(cartSubtotal + estimatedDeliveryFee)}</span>
            </div>

            <Link
              href="/checkout"
              className="btn btn-orange btn-block btn-lg"
              onClick={() => setCartOpen(false)}
            >
              <span>إتمام الطلب وتأكيد واتساب</span>
              <ArrowLeft size={18} />
            </Link>

            <div style={{ display: "flex", gap: 8 }}>
              <Link
                href="/cart"
                className="btn btn-outline btn-sm"
                style={{ flex: 1 }}
                onClick={() => setCartOpen(false)}
              >
                عرض السلة الكاملة
              </Link>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={clearCart}
              >
                تفريغ
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
