"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, AlertTriangle } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { useStore } from "@/lib/store-context";

export default function LoginPage() {
  const router = useRouter();
  const { notify } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    if (!isSupabaseConfigured || !supabase) {
      setError(
        "لم يتم ضبط مفتاح Supabase (Publishable Key) في متغيرات البيئة بعد. يرجى إضافته في إعدادات Vercel."
      );
      return;
    }
    setLoading(true);
    const { data, error: authErr } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (authErr) {
      setError("بيانات الدخول غير صحيحة أو لم يتم تفعيل الحساب بعد.");
      setLoading(false);
      return;
    }

    // Redirect based on role
    let target = "/";
    if (data?.user) {
      const { data: prof } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();
      if (prof?.role === "admin") target = "/admin";
      else if (prof?.role === "merchant") target = "/merchant";
    }
    notify("أهلاً بك في سوق البرمبل!", "success");
    router.push(target);
  };

  return (
    <div className="container auth-wrap">
      <div className="auth-card">
        <div style={{ textAlign: "center", marginBottom: 22 }}>
          <BrandLogo size={46} />
          <h1 style={{ margin: "14px 0 4px", fontSize: 22, fontWeight: 900 }}>
            تسجيل الدخول
          </h1>
          <p style={{ margin: 0, fontSize: 13.5, color: "#687d73" }}>
            ادخل لحسابك كعميل أو تاجر أو مدير في سوق البرمبل
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="alert alert-warning" style={{ marginBottom: 14, fontSize: 12.5 }}>
            <AlertTriangle size={18} style={{ flexShrink: 0 }} />
            <span>
              تسجيل الدخول يتطلب ضبط متغير البيئة{" "}
              <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> (أو{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>) في Vercel.
            </span>
          </div>
        )}

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              البريد الإلكتروني
            </label>
            <input
              id="login-email"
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
            <label htmlFor="login-password" className="form-label">
              كلمة المرور
            </label>
            <input
              id="login-password"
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
            <LogIn size={18} />
            <span>{loading ? "جارٍ الدخول..." : "دخول"}</span>
          </button>
        </form>

        <div
          style={{
            marginTop: 18,
            textAlign: "center",
            fontSize: 13.5,
            color: "#3f544a",
          }}
        >
          ليس لديك حساب؟{" "}
          <Link
            href="/auth/register"
            style={{ color: "#0a6842", fontWeight: 800 }}
          >
            إنشاء حساب جديد
          </Link>
        </div>
      </div>
    </div>
  );
}
