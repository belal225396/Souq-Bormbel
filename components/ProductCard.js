"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingCart, Zap } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { calcDiscountPercent, formatEGP } from "@/lib/constants";

export default function ProductCard({ product }) {
  const router = useRouter();
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const discount = calcDiscountPercent(product.price, product.old_price);
  const wished = wishlist.includes(product.id);
  const available =
    product.is_available !== false &&
    (product.stock === undefined || product.stock === null || Number(product.stock) > 0);

  const handleBuyNow = () => {
    if (!available) return;
    addToCart(product, 1, false);
    router.push("/checkout");
  };

  return (
    <article className="product-card" data-product-id={product.id}>
      <div className="product-media">
        <Link href={`/products/${product.id}`} aria-label={product.name}>
          <img
            src={product.image_url || "/images/cat-grocery.jpg"}
            alt={product.name}
            className="product-img"
            loading="lazy"
          />
        </Link>

        <div className="product-badges">
          {discount > 0 && (
            <span className="badge badge-discount">خصم {discount}%</span>
          )}
          {!available && <span className="badge badge-out">نفذت الكمية</span>}
        </div>

        <button
          type="button"
          className={`wish-btn ${wished ? "active" : ""}`}
          onClick={() => toggleWishlist(product.id)}
          aria-label={wished ? "إزالة من المفضلة" : "أضف للمفضلة"}
        >
          <Heart size={17} fill={wished ? "#e11d48" : "none"} />
        </button>
      </div>

      <div className="product-body">
        <div className="product-store-row">
          <span className="product-store-name">
            {product.store_name || "متجر سوق البرمبل"}
          </span>
          {available ? (
            <span className="badge badge-available">متوفر</span>
          ) : (
            <span className="badge badge-out">غير متوفر</span>
          )}
        </div>

        <Link href={`/products/${product.id}`} className="product-title">
          {product.name}
        </Link>

        <div className="product-price-row">
          <span className="product-price">{formatEGP(product.price)}</span>
          {discount > 0 && (
            <span className="product-old-price">
              {formatEGP(product.old_price)}
            </span>
          )}
          {product.unit && <span className="product-unit">/ {product.unit}</span>}
        </div>

        <div className="product-actions">
          <button
            type="button"
            className="add-cart-btn"
            disabled={!available}
            onClick={() => addToCart(product, 1, false)}
          >
            <ShoppingCart size={15} />
            <span>أضف للسلة</span>
          </button>
          <button
            type="button"
            className="buy-now-btn"
            disabled={!available}
            onClick={handleBuyNow}
            title="الشراء الآن"
          >
            <Zap size={14} />
            <span>اشتري</span>
          </button>
        </div>
      </div>
    </article>
  );
}
