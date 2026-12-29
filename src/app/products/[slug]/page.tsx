import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetailView } from '../../../components/pages/ProductDetailView';
import { getProducts } from '../../../lib/cms';
import {
  createPageMetadata,
  getBreadcrumbJsonLd,
  getSoftwareAppJsonLd,
  safeJsonLd,
} from '../../../lib/seo';

export function generateStaticParams() {
  return getProducts().map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProducts().find((item) => item.slug === slug);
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
  const allProducts = getProducts();
  const product = allProducts.find((item) => item.slug === slug);
  if (!product) notFound();
  const otherProducts = allProducts.filter((item) => item.slug !== product.slug);
  const appJsonLd = getSoftwareAppJsonLd(product);
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: product.name, path: `/products/${product.slug}` },
  ]);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(appJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <ProductDetailView product={product} otherProducts={otherProducts} />
    </>
  );
}
