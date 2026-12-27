import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetailView } from '../../../components/pages/ProductDetailView';
import { SHOWCASE_PRODUCTS } from '../../../data/productsData';
import { createPageMetadata } from '../../../lib/seo';

export function generateStaticParams() {
  return SHOWCASE_PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = SHOWCASE_PRODUCTS.find((item) => item.slug === slug);
  if (!product) {
    return { title: 'Product Not Found' };
  }
  return createPageMetadata({
    title: product.name,
    description: product.summary,
    path: `/products/${product.slug}`,
    image: product.heroImageSrc,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = SHOWCASE_PRODUCTS.find((item) => item.slug === slug);
  if (!product) notFound();
  const otherProducts = SHOWCASE_PRODUCTS.filter((item) => item.slug !== product.slug);
  return <ProductDetailView product={product} otherProducts={otherProducts} />;
}
