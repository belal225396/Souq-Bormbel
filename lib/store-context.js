"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { supabase, isSupabaseConfigured } from "./supabase";
import {
  DEFAULT_DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
} from "./constants";

const StoreContext = createContext(null);

const CART_STORAGE_KEY = "souq_bermbel_cart_v1";
const WISH_STORAGE_KEY = "souq_bermbel_wish_v1";
const LOCAL_ORDERS_KEY = "souq_bermbel_orders_v1";

export function StoreProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [localOrders, setLocalOrders] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  // Supabase Auth State
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const notify = useCallback((message, type = "info") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Load persisted client state safely after mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWish = localStorage.getItem(WISH_STORAGE_KEY);
      if (savedWish) setWishlist(JSON.parse(savedWish));
      const savedOrders = localStorage.getItem(LOCAL_ORDERS_KEY);
      if (savedOrders) setLocalOrders(JSON.parse(savedOrders));
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISH_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(localOrders));
    } catch {
      // Ignore
    }
  }, [localOrders, hydrated]);

  // Fetch user profile from Supabase
  const loadProfile = useCallback(async (authUser) => {
    if (!authUser || !supabase) {
      setProfile(null);
      return null;
    }
    try {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .maybeSingle();
      if (data) {
        setProfile(data);
        return data;
      }
      // Safe fallback from auth metadata if trigger hasn't populated yet
      const fallback = {
        id: authUser.id,
        email: authUser.email,
        full_name: authUser.user_metadata?.full_name || "",
        phone: authUser.user_metadata?.phone || "",
        address: authUser.user_metadata?.address || "",
        role:
          authUser.user_metadata?.role === "merchant" ? "merchant" : "customer",
      };
      setProfile(fallback);
      return fallback;
    } catch {
      setProfile(null);
      return null;
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }
    let mounted = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const currentUser = data?.session?.user || null;
      setUser(currentUser);
      if (currentUser) await loadProfile(currentUser);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const nextUser = session?.user || null;
        setUser(nextUser);
        if (nextUser) {
          await loadProfile(nextUser);
        } else {
          setProfile(null);
        }
        setAuthLoading(false);
      }
    );

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [loadProfile]);

  const addToCart = useCallback(
    (product, quantity = 1, openDrawer = false) => {
      if (!product || product.is_available === false) {
        notify("هذا المنتج غير متوفر حالياً", "error");
        return;
      }
      setCart((prev) => {
        const existing = prev.find((i) => i.id === product.id);
        if (existing) {
          return prev.map((i) =>
            i.id === product.id
              ? { ...i, quantity: Math.min(i.quantity + quantity, 99) }
              : i
          );
        }
        return [
          ...prev,
          {
            id: product.id,
            store_id: product.store_id || null,
            store_name: product.store_name || "متجر سوق البرمبل",
            name: product.name,
            price: Number(product.price),
            old_price: product.old_price ? Number(product.old_price) : null,
            image_url: product.image_url || "/images/cat-grocery.jpg",
            unit: product.unit || "قطعة",
            quantity,
          },
        ];
      });
      notify(`تمت إضافة "${product.name}" إلى السلة`, "success");
      if (openDrawer) setCartOpen(true);
    },
    [notify]
  );

  const updateCartQty = useCallback((productId, quantity) => {
    const qty = Number(quantity);
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.id === productId ? { ...i, quantity: Math.min(qty, 99) } : i
      )
    );
  }, []);

  const removeFromCart = useCallback(
    (productId) => {
      setCart((prev) => prev.filter((i) => i.id !== productId));
      notify("تم حذف المنتج من السلة");
    },
    [notify]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        notify(
          exists ? "تمت إزالة المنتج من المفضلة" : "تم حفظ المنتج في المفضلة"
        );
        return exists
          ? prev.filter((id) => id !== productId)
          : [...prev, productId];
      });
    },
    [notify]
  );

  const saveLocalOrderReceipt = useCallback((order) => {
    setLocalOrders((prev) => [
      order,
      ...prev.filter((o) => o.order_number !== order.order_number),
    ].slice(0, 30));
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setProfile(null);
    notify("تم تسجيل الخروج بنجاح");
  }, [notify]);

  const cartCount = useMemo(
    () => cart.reduce((sum, i) => sum + Number(i.quantity || 0), 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce(
        (sum, i) => sum + Number(i.price || 0) * Number(i.quantity || 0),
        0
      ),
    [cart]
  );

  const estimatedDeliveryFee = useMemo(() => {
    if (cart.length === 0) return 0;
    return cartSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DEFAULT_DELIVERY_FEE;
  }, [cart.length, cartSubtotal]);

  const value = {
    cart,
    cartCount,
    cartSubtotal,
    estimatedDeliveryFee,
    cartOpen,
    setCartOpen,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    wishlist,
    toggleWishlist,
    localOrders,
    saveLocalOrderReceipt,
    user,
    profile,
    authLoading,
    refreshProfile: () => loadProfile(user),
    signOut,
    notify,
    isSupabaseConfigured,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toasts.length > 0 && (
        <div className="toast-container" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className="toast">
              <span>{t.message}</span>
            </div>
          ))}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
