import ProductDetailClient from "@/components/ProductDetailClient";

export const metadata = {
  title: "تفاصيل المنتج | سوق البرمبل",
};

export default async function ProductDetailPage({ params }) {
  const { id } = await params;
  return <ProductDetailClient id={id} />;
}
