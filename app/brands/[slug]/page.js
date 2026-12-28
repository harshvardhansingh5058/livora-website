import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { imageUrl } from '@/lib/image';
import {
  fetchBrandDetails,
  fetchScopedProductsAndFilters,
} from '@/lib/catalogApi';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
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
    record.description || `Browse furniture by ${record.name} at Livora.`;
  const ogImage = record.image ? imageUrl(baseUrl, record.image) : '';

  return {
    title: record.name,
    description,
    alternates: {
      canonical: `/brands/${slug}`,
    },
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
    <section className="livora-outer py-8 md:py-12">
      <Container className="space-y-8">
        <Breadcrumb
          items={[
            { label: 'Brands', href: '/brands' },
            { label: brand.name },
          ]}
        />

        <CollectionBanner
          eyebrow="Brand"
          title={brand.name}
          description={brand.description}
          image={brand.image}
          baseUrl={baseUrl}
          totalCount={productBundle.initialPaginate?.total_records}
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
            emptyDescription="Browse other brands or all products in the catalogue."
          />
        </Suspense>
      </Container>
    </section>
  );
}
