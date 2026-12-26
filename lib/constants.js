export const SITE_NAME = "سوق البرمبل";
export const SITE_NAME_EN = "Souq El Bermbel";
export const SITE_LOCATION = "قرية البرمبل، مركز أطفيح، محافظة الجيزة";
export const WHATSAPP_DISPLAY = "01017213181";
export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "201017213181";

export const DEFAULT_DELIVERY_FEE = 15;
export const FREE_DELIVERY_THRESHOLD = 500;

export const DELIVERY_AREAS = [
  "البرمبل - وسط البلد",
  "البرمبل - شارع السوق الرئيسي",
  "البرمبل - منطقة المسجد الكبير",
  "البرمبل - منطقة المدارس",
  "البرمبل - أول طريق أطفيح",
  "البرمبل - عزبة بحري",
  "البرمبل - عزبة قبلي",
  "مناطق قريبة بمركز أطفيح",
];

export const ORDER_STATUS_MAP = {
  pending: {
    label: "قيد المراجعة",
    step: 0,
    color: "#ea580c",
    bg: "#fff7ed",
    desc: "تم استلام طلبك وجارٍ مراجعته مع التاجر.",
  },
  confirmed: {
    label: "تم التأكيد",
    step: 1,
    color: "#0b6b43",
    bg: "#e8f5ee",
    desc: "وافق التاجر على طلبك وجارٍ بدء التجهيز.",
  },
  preparing: {
    label: "جارٍ التجهيز",
    step: 2,
    color: "#0369a1",
    bg: "#e0f2fe",
    desc: "يتم الآن تحضير وتغليف منتجات طلبك بعناية.",
  },
  out_for_delivery: {
    label: "في الطريق إليك",
    step: 3,
    color: "#b45309",
    bg: "#fef3c7",
    desc: "مندوب التوصيل في طريقه إلى عنوانك الآن.",
  },
  delivered: {
    label: "تم التوصيل",
    step: 4,
    color: "#047857",
    bg: "#d1fae5",
    desc: "تم تسليم طلبك بنجاح. نتمنى لك تجربة رائعة!",
  },
  rejected: {
    label: "مرفوض",
    step: -1,
    color: "#b91c1c",
    bg: "#fee2e2",
    desc: "تم رفض الطلب من المتجر. تواصل معنا لأي استفسار.",
  },
  cancelled: {
    label: "ملغي",
    step: -1,
    color: "#6b7280",
    bg: "#f3f4f6",
    desc: "تم إلغاء الطلب.",
  },
};

export const ORDER_STEPPER_KEYS = [
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
];

export function formatEGP(amount) {
  const num = Number(amount) || 0;
  return `${num.toLocaleString("ar-EG", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })} ج.م`;
}

export function calcDiscountPercent(price, oldPrice) {
  const p = Number(price);
  const o = Number(oldPrice);
  if (!o || o <= p || p < 0) return 0;
  return Math.round(((o - p) / o) * 100);
}

export function generateOrderNumber() {
  const now = new Date();
  const part = `${String(now.getFullYear()).slice(-2)}${String(
    now.getMonth() + 1
  ).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SB-${part}-${rand}`;
}
