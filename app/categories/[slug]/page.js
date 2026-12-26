import CategoryPageClient from "@/components/CategoryPageClient";
import { DEMO_CATEGORIES } from "@/lib/demo-catalog";

export function generateStaticParams() {
  return DEMO_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const cat = DEMO_CATEGORIES.find((c) => c.slug === slug);
  if (!cat) return { title: "أقسام سوق البرمبل" };
  return {
    title: `${cat.name_ar} | سوق البرمبل`,
    description: cat.description_ar,
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  return <CategoryPageClient slug={slug} />;
}
