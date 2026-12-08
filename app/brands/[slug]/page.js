import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { imageUrl } from '@/lib/image';
import {
  fetchBrandDetails,
  fetchScopedProductsAndFilters,
} from '@/lib/catalogApi';
import Breadcrumb from '@/components/ui/Breadcrumb';
import CollectionBanner from '@/components/catalog/CollectionBanner';
import ProductsClient from '@/components/products/ProductsClient';
import ProductsPageSkeleton from '@/components/products/ProductsPageSkeleton';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { record, baseUrl } = await fetchBrandDetails(slug);

  if (!record) {
    return {
      title: 'Brand Not Found',
      description: 'The requested furniture brand could not be found.',
    };
  }

  const description =
    record.description ||
    `Browse handcrafted furniture pieces by ${record.name} on Livora.`;
  const ogImage = record.image ? imageUrl(baseUrl, record.image) : '';

  return {
    title: record.name,
    description,
    openGraph: {
      title: record.name,
      description,
      images: ogImage ? [{ url: ogImage, alt: record.name }] : [],
    },
  };
}

export default async function BrandDetailPage({ params, searchParams }) {
  const { slug } = await params;
  const resolvedSearch = await searchParams;

  const { record: brand, baseUrl, notFound: isMissing } =
    await fetchBrandDetails(slug);

  if (isMissing || !brand) {
    notFound();
  }

  const lockedScope = { brand_slug: brand.slug };

  const productBundle = await fetchScopedProductsAndFilters(
    lockedScope,
    resolvedSearch,
    { includeCategoryTree: true }
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumb
        items={[
          { label: 'Brands', href: '/brands' },
          { label: brand.name },
        ]}
      />

      <CollectionBanner
        eyebrow="Brand Showcase"
        title={brand.name}
        description={brand.description}
        image={brand.image}
        baseUrl={baseUrl}
        imageFit="contain"
      />

      <Suspense fallback={<ProductsPageSkeleton />}>
        <ProductsClient
          initialProducts={productBundle.initialProducts}
          initialBaseUrl={productBundle.initialBaseUrl}
          initialPaginate={productBundle.initialPaginate}
          initialError={productBundle.initialError}
          initialFilterData={productBundle.initialFilterData}
          lockedScope={lockedScope}
          basePath={`/brands/${brand.slug}`}
          hideChrome
          manageDocumentTitle={false}
          emptyTitle="No products for this brand yet"
          emptyDescription="Explore other makers or view the full Livora furniture catalogue."
        />
      </Suspense>
    </div>
  );
}
