"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Search,
  ShoppingCart,
  User,
  MapPin,
  Phone,
  Store,
  ShieldCheck,
  Package,
  LogOut,
  Heart,
  Home,
  LayoutGrid,
  ChevronDown,
} from "lucide-react";
import BrandLogo from "./BrandLogo";
import CategoryIcon from "./CategoryIcon";
import { useStore } from "@/lib/store-context";
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from "@/lib/demo-catalog";
import { fetchProducts } from "@/lib/data";
import {
  SITE_LOCATION,
  WHATSAPP_DISPLAY,
  formatEGP,
} from "@/lib/constants";
import { getWhatsAppSupportUrl } from "@/lib/whatsapp";

export default function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const {
    cartCount,
    setCartOpen,
    wishlist,
    user,
    profile,
    signOut,
  } = useStore();

  const [query, setQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchableProducts, setSearchableProducts] = useState(DEMO_PRODUCTS);
  const searchWrapRef = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => {
    fetchProducts().then((res) => {
      if (res?.data?.length) setSearchableProducts(res.data);
    });
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const instantMatches =
    query.trim().length >= 1
      ? searchableProducts
          .filter((p) => {
            const q = query.trim().toLowerCase();
            return (
              p.name?.toLowerCase().includes(q) ||
              p.store_name?.toLowerCase().includes(q) ||
              p.subcategory?.toLowerCase().includes(q) ||
              p.category_slug?.toLowerCase().includes(q)
            );
          })
          .slice(0, 6)
      : [];

  const submitSearch = (e) => {
    e.preventDefault();
    const clean = query.trim();
    setDropdownOpen(false);
    if (!clean) {
      router.push("/search");
      return;
    }
    router.push(`/search?q=${encodeURIComponent(clean)}`);
  };

  const roleLabel =
    profile?.role === "admin"
      ? "مدير النظام"
      : profile?.role === "merchant"
      ? "حساب تاجر"
      : "عميل";

  const renderSearchBar = (idPrefix) => (
    <form className="search-form" onSubmit={submitSearch} role="search">
      <span className="search-icon-wrap" aria-hidden="true">
        <Search size={19} />
      </span>
      <input
        id={`${idPrefix}-search-input`}
        type="search"
        className="search-input"
        value={query}
        onFocus={() => setDropdownOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value);
          setDropdownOpen(true);
        }}
        placeholder="ابحث عن منتج، مطعم، سوبر ماركت أو قسم في البرمبل..."
      />
      <button type="submit" className="search-submit-btn">
        بحث
      </button>
    </form>
  );

  return (
    <>
      <div className="top-bar">
        <div className="container top-bar-inner">
          <div className="top-bar-group">
            <span className="top-bar-item">
              <MapPin size={14} color="#fb923c" />
              <span>{SITE_LOCATION}</span>
            </span>
            <span className="top-bar-pill">توصيل سريع داخل القرية</span>
          </div>

          <div className="top-bar-group hide-mobile">
            <Link href="/merchant" className="top-bar-item">
              <Store size={14} />
              <span>سجّل متجرك كتاجر</span>
            </Link>
            <Link href="/orders" className="top-bar-item">
              <Package size={14} />
              <span>تتبع طلبك</span>
            </Link>
            <a
              href={getWhatsAppSupportUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="top-bar-item"
              dir="ltr"
            >
              <Phone size={14} color="#4ade80" />
              <span>{WHATSAPP_DISPLAY}</span>
            </a>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="container">
          <div className="header-main">
            <Link href="/" aria-label="سوق البرمبل - الصفحة الرئيسية">
              <BrandLogo size={42} />
            </Link>

            <div className="search-shell desktop-search" ref={searchWrapRef}>
              {renderSearchBar("desktop")}
              {dropdownOpen && query.trim().length >= 1 && (
                <div className="search-dropdown">
                  {instantMatches.length === 0 ? (
                    <div
                      style={{
                        padding: 16,
                        textAlign: "center",
                        color: "#687d73",
                        fontSize: 13.5,
                      }}
                    >
                      لا توجد نتائج مطابقة لـ "{query}"
                    </div>
                  ) : (
                    <>
                      {instantMatches.map((p) => (
                        <Link
                          key={p.id}
                          href={`/products/${p.id}`}
                          className="search-drop-item"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <img
                            src={p.image_url || "/images/cat-grocery.jpg"}
                            alt={p.name}
                            className="search-drop-thumb"
                          />
                          <div className="search-drop-meta">
                            <div className="search-drop-name">{p.name}</div>
                            <div className="search-drop-sub">{p.store_name}</div>
                          </div>
                          <span className="search-drop-price">
                            {formatEGP(p.price)}
                          </span>
                        </Link>
                      ))}
                      <button
                        type="button"
                        className="btn btn-ghost btn-block btn-sm"
                        style={{ marginTop: 6 }}
                        onClick={submitSearch}
                      >
                        عرض جميع نتائج البحث عن "{query}"
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="header-actions">
              <Link
                href="/search?filter=wishlist"
                className="action-btn action-label-hide-sm"
                aria-label="المفضلة"
                title="المفضلة"
              >
                <Heart size={18} />
                {wishlist.length > 0 && (
                  <span className="wish-badge">{wishlist.length}</span>
                )}
              </Link>

              <div className="account-menu-wrap" ref={accountRef}>
                {user ? (
                  <>
                    <button
                      type="button"
                      className="action-btn"
                      onClick={() => setAccountOpen((v) => !v)}
                    >
                      <User size={18} color="#0a6842" />
                      <span className="action-label-hide-sm">
                        {profile?.full_name?.split(" ")[0] || "حسابي"}
                      </span>
                      <ChevronDown size={15} className="action-label-hide-sm" />
                    </button>
                    {accountOpen && (
                      <div className="account-dropdown">
                        <div className="account-dropdown-head">
                          <div className="account-dropdown-name">
                            {profile?.full_name || user.email}
                          </div>
                          <div className="account-dropdown-role">{roleLabel}</div>
                        </div>
                        <Link
                          href="/orders"
                          className="dropdown-link"
                          onClick={() => setAccountOpen(false)}
                        >
                          <Package size={16} />
                          <span>طلباتي وسجل الطلبات</span>
                        </Link>
                        <Link
                          href="/merchant"
                          className="dropdown-link"
                          onClick={() => setAccountOpen(false)}
                        >
                          <Store size={16} />
                          <span>لوحة التاجر</span>
                        </Link>
                        {profile?.role === "admin" && (
                          <Link
                            href="/admin"
                            className="dropdown-link"
                            onClick={() => setAccountOpen(false)}
                          >
                            <ShieldCheck size={16} />
                            <span>لوحة المدير (Admin)</span>
                          </Link>
                        )}
                        <button
                          type="button"
                          className="dropdown-link danger"
                          onClick={() => {
                            setAccountOpen(false);
                            signOut();
                          }}
                        >
                          <LogOut size={16} />
                          <span>تسجيل الخروج</span>
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <Link href="/auth/login" className="action-btn">
                    <User size={18} />
                    <span className="action-label-hide-sm">دخول</span>
                  </Link>
                )}
              </div>

              <button
                type="button"
                id="header-cart-button"
                className="action-btn action-btn-cart"
                onClick={() => setCartOpen(true)}
                aria-label="فتح سلة المشتريات"
              >
                <ShoppingCart size={18} />
                <span className="action-label-hide-sm">السلة</span>
                <span className="cart-badge">{cartCount}</span>
              </button>
            </div>
          </div>

          <div className="mobile-search-row">{renderSearchBar("mobile")}</div>
        </div>

        <nav className="category-nav" aria-label="أقسام السوق">
          <div className="container category-nav-inner">
            <Link
              href="/"
              className={`cat-nav-link ${pathname === "/" ? "active" : ""}`}
            >
              <Home size={14} />
              <span>الرئيسية</span>
            </Link>
            {DEMO_CATEGORIES.map((cat) => {
              const isOffers = cat.slug === "offers";
              const active = pathname === `/categories/${cat.slug}`;
              return (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  className={`cat-nav-link ${isOffers ? "offers" : ""} ${
                    active ? "active" : ""
                  }`}
                >
                  <CategoryIcon name={cat.icon_name} size={14} />
                  <span>{cat.name_ar}</span>
                </Link>
              );
            })}
            <Link
              href="/stores"
              className={`cat-nav-link ${pathname === "/stores" ? "active" : ""}`}
            >
              <Store size={14} />
              <span>كل المحلات</span>
            </Link>
          </div>
        </nav>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav" aria-label="التنقل السريع">
        <Link
          href="/"
          className={`mob-nav-item ${pathname === "/" ? "active" : ""}`}
        >
          <Home size={20} />
          <span>الرئيسية</span>
        </Link>
        <Link
          href="/categories"
          className={`mob-nav-item ${
            pathname.startsWith("/categories") ? "active" : ""
          }`}
        >
          <LayoutGrid size={20} />
          <span>الأقسام</span>
        </Link>
        <Link
          href="/search"
          className={`mob-nav-item ${pathname === "/search" ? "active" : ""}`}
        >
          <Search size={20} />
          <span>بحث</span>
        </Link>
        <button
          type="button"
          className="mob-nav-item"
          onClick={() => setCartOpen(true)}
        >
          <ShoppingCart size={20} />
          {cartCount > 0 && <span className="mob-cart-count">{cartCount}</span>}
          <span>السلة</span>
        </button>
        <Link
          href={user ? "/orders" : "/auth/login"}
          className={`mob-nav-item ${
            pathname.startsWith("/auth") || pathname === "/orders" ? "active" : ""
          }`}
        >
          <User size={20} />
          <span>حسابي</span>
        </Link>
      </nav>
    </>
  );
}
