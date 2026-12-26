import { WHATSAPP_NUMBER, formatEGP } from "./constants";

export function buildOrderWhatsAppMessage(order) {
  const items = Array.isArray(order.items) ? order.items : [];
  const lines = [
    `السلام عليكم، أرغب في تأكيد طلب جديد من *سوق البرمبل*`,
    `━━━━━━━━━━━━━━━━`,
    `رقم الطلب: *${order.order_number}*`,
    `العميل: ${order.customer_name}`,
    `رقم الهاتف: ${order.customer_phone}`,
    `طريقة الاستلام: ${
      order.delivery_method === "pickup"
        ? "استلام من المحل"
        : "توصيل حتى باب المنزل"
    }`,
    order.delivery_method === "delivery"
      ? `المنطقة: ${order.delivery_area || "البرمبل"}`
      : null,
    `العنوان بالتفصيل: ${order.customer_address}`,
    `━━━━━━━━━━━━━━━━`,
    `*تفاصيل المنتجات:*`,
    ...items.map((item, idx) => {
      const unitPrice = Number(item.unit_price ?? item.price ?? 0);
      const qty = Number(item.quantity ?? 1);
      const lineTotal = unitPrice * qty;
      return `${idx + 1}. ${item.product_name || item.name}${
        item.store_name ? ` (${item.store_name})` : ""
      }\n   الكمية: ${qty} × ${formatEGP(unitPrice)} = ${formatEGP(lineTotal)}`;
    }),
    `━━━━━━━━━━━━━━━━`,
    `إجمالي المنتجات: ${formatEGP(order.subtotal)}`,
    order.discount > 0 ? `الخصم: -${formatEGP(order.discount)}` : null,
    `رسوم التوصيل: ${
      order.delivery_method === "pickup" || Number(order.delivery_fee) === 0
        ? "مجاني"
        : formatEGP(order.delivery_fee)
    }`,
    `*الإجمالي النهائي: ${formatEGP(order.total)}*`,
    order.notes ? `ملاحظات: ${order.notes}` : null,
    `━━━━━━━━━━━━━━━━`,
    `شكراً لاستخدامكم سوق البرمبل - قرية البرمبل، أطفيح`,
  ].filter(Boolean);

  return lines.join("\n");
}

export function getWhatsAppOrderUrl(order, customPhone = WHATSAPP_NUMBER) {
  const cleanPhone = String(customPhone || WHATSAPP_NUMBER).replace(/\D/g, "");
  const international = cleanPhone.startsWith("0")
    ? `2${cleanPhone}`
    : cleanPhone;
  const text = encodeURIComponent(buildOrderWhatsAppMessage(order));
  return `https://wa.me/${international}?text=${text}`;
}

export function getWhatsAppDirectProductUrl(product, storeName = "") {
  const msg = encodeURIComponent(
    `السلام عليكم، أستفسر عن منتج من *سوق البرمبل*:\n- المنتج: ${
      product.name
    }\n- المتجر: ${storeName || product.store_name || "سوق البرمبل"}\n- السعر: ${formatEGP(
      product.price
    )}\nهل المنتج متاح للطلب الآن؟`
  );
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
}

export function getWhatsAppSupportUrl(message = "") {
  const text = encodeURIComponent(
    message || "السلام عليكم، أحتاج مساعدة بخصوص سوق البرمبل"
  );
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}
