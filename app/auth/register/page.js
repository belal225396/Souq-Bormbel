"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Store, User, UserPlus, AlertTriangle } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { useStore } from "@/lib/store-context";

export default function RegisterPage() {
  const router = useRouter();
  const { notify } = useStore();
  const [role, setRole] = useState("customer");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!isSupabaseConfigured || !supabase) {
      setError(
        "لم يتم ضبط مفتاح Supabase (Publishable Key) في متغيرات البيئة بعد. يرجى إضافته في إعدادات Vercel."
      );
      return;
    }

    if (password.length < 6) {
      setError("كلمة المرور يجب أن تكون 6 أحرف على الأقل.");
      return;
    }

    setLoading(true);
    const { data, error: authErr } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          role: role === "merchant" ? "merchant" : "customer",
        },
      },
    });

    if (authErr) {
      setError(authErr.message || "حدث خطأ أثناء إنشاء الحساب.");
      setLoading(false);
      return;
    }

    if (data?.session) {
      notify("تم إنشاء حسابك بنجاح!", "success");
      router.push(role === "merchant" ? "/merchant" : "/");
    } else {
      setSuccess(
        "تم إنشاء الحساب بنجاح! يرجى مراجعة بريدك الإلكتروني لتأكيد الحساب ثم تسجيل الدخول."
      );
    }
    setLoading(false);
  };

  return (
    <div className="container auth-wrap">
      <div className="auth-card">
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <BrandLogo size={46} />
          <h1 style={{ margin: "14px 0 4px", fontSize: 22, fontWeight: 900 }}>
            إنشاء حساب جديد
          </h1>
          <p style={{ margin: 0, fontSize: 13.5, color: "#687d73" }}>
            اختر نوع حسابك وابدأ التسوق أو البيع في سوق البرمبل
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="alert alert-warning" style={{ marginBottom: 14, fontSize: 12.5 }}>
            <AlertTriangle size={18} style={{ flexShrink: 0 }} />
            <span>
              إنشاء الحسابات يتطلب ضبط{" "}
              <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> في إعدادات Vercel.
            </span>
          </div>
        )}

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: 14 }}>
            {error}
          </div>
        )}
        {success && (
          <div className="alert alert-success" style={{ marginBottom: 14 }}>
            {success}
          </div>
        )}

        <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: 13 }}>
          <div className="role-toggle">
            <button
              type="button"
              className={`role-btn ${role === "customer" ? "active" : ""}`}
              onClick={() => setRole("customer")}
            >
              <User size={20} />
              <span>حساب عميل</span>
            </button>
            <button
              type="button"
              className={`role-btn ${role === "merchant" ? "active" : ""}`}
              onClick={() => setRole("merchant")}
            >
              <Store size={20} />
              <span>حساب تاجر</span>
            </button>
          </div>

          <div className="form-group">
            <label htmlFor="reg-name" className="form-label">
              الاسم الكامل *
            </label>
            <input
              id="reg-name"
              type="text"
              required
              className="input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="الاسم الثلاثي"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-phone" className="form-label">
              رقم الهاتف / واتساب *
            </label>
            <input
              id="reg-phone"
              type="tel"
              required
              dir="ltr"
              className="input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-address" className="form-label">
              العنوان في قرية البرمبل
            </label>
            <input
              id="reg-address"
              type="text"
              className="input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="الشارع أو أقرب معلم"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-email" className="form-label">
              البريد الإلكتروني *
            </label>
            <input
              id="reg-email"
              type="email"
              required
              dir="ltr"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-password" className="form-label">
              كلمة المرور (6 أحرف على الأقل) *
            </label>
            <input
              id="reg-password"
              type="password"
              required
              dir="ltr"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-block"
            disabled={loading}
          >
            <UserPlus size={18} />
            <span>
              {loading
                ? "جارٍ إنشاء الحساب..."
                : role === "merchant"
                ? "إنشاء حساب تاجر"
                : "إنشاء حساب عميل"}
            </span>
          </button>
        </form>

        <div style={{ marginTop: 18, textAlign: "center", fontSize: 13.5 }}>
          لديك حساب بالفعل؟{" "}
          <Link href="/auth/login" style={{ color: "#0a6842", fontWeight: 800 }}>
            تسجيل الدخول
          </Link>
        </div>
      </div>
    </div>
  );
}
