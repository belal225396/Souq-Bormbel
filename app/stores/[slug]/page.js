import StoreDetailClient from "@/components/StoreDetailClient";

export const metadata = {
  title: "صفحة المتجر | سوق البرمبل",
};

export default async function StoreDetailPage({ params }) {
  const { slug } = await params;
  return <StoreDetailClient slug={slug} />;
}
