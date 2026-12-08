import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { imageUrl } from '@/lib/image';
import {
  fetchCategoryDetails,
  fetchScopedProductsAndFilters,
  fetchSubCategoriesForCategory,
} from '@/lib/catalogApi';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import CollectionBanner from '@/components/catalog/CollectionBanner';
import ProductsClient from '@/components/products/ProductsClient';
import ProductsPageSkeleton from '@/components/products/ProductsPageSkeleton';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { category: categorySlug } = await params;
  const { record, baseUrl } = await fetchCategoryDetails(categorySlug);

  if (!record) {
    return {
      title: 'Category Not Found',
      description: 'The requested furniture category could not be found.',
    };
  }

  const description =
    record.description || `Explore ${record.name} furniture at Livora.`;
  const ogImage = record.image ? imageUrl(baseUrl, record.image) : '';

  return {
    title: record.name,
    description,
    alternates: {
      canonical: `/categories/${categorySlug}`,
    },
    openGraph: {
      title: record.name,
      description,
      images: ogImage ? [{ url: ogImage, alt: record.name }] : [],
    },
  };
}

export default async function CategoryPage({ params, searchParams }) {
  const { category: categorySlug } = await params;
  const resolvedSearch = await searchParams;

  const { record: category, baseUrl, notFound: isMissing } =
    await fetchCategoryDetails(categorySlug);

  if (isMissing || !category) {
    notFound();
  }

  const lockedScope = { category_slug: category.slug };

  const [{ items: subCategories }, productBundle] = await Promise.all([
    fetchSubCategoriesForCategory(category.slug),
    fetchScopedProductsAndFilters(lockedScope, resolvedSearch),
  ]);

  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-8">
        <Breadcrumb
          items={[
            { label: 'Categories', href: '/categories' },
            { label: category.name },
          ]}
        />

        <CollectionBanner
          eyebrow="Category"
          title={category.name}
          description={category.description}
          image={category.image}
          baseUrl={baseUrl}
        />

        {subCategories.length > 0 && (
          <section aria-label="Subcategories" className="space-y-3 text-left">
            <h2 className="font-serif text-[16px] font-bold text-navy">
              {category.name}
            </h2>
            <div className="flex flex-wrap gap-2">
              {subCategories.map((sub) => (
                <Link
                  key={sub._id}
                  href={`/categories/${category.slug}/${sub.slug}`}
                  className="inline-flex items-center rounded-[2px] border border-navy bg-white px-4 py-2 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        <Suspense fallback={<ProductsPageSkeleton />}>
          <ProductsClient
            initialProducts={productBundle.initialProducts}
            initialBaseUrl={productBundle.initialBaseUrl}
            initialPaginate={productBundle.initialPaginate}
            initialError={productBundle.initialError}
            initialFilterData={productBundle.initialFilterData}
            lockedScope={lockedScope}
            basePath={`/categories/${category.slug}`}
            hideChrome
            manageDocumentTitle={false}
            emptyTitle="No products in this category yet"
            emptyDescription="View other furniture categories in our catalogue."
          />
        </Suspense>
      </Container>
    </section>
  );
}
