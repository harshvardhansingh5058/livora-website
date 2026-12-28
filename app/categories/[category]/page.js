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

  const [{ items: subCategories, baseUrl: subBaseUrl }, productBundle] =
    await Promise.all([
      fetchSubCategoriesForCategory(category.slug),
      fetchScopedProductsAndFilters(lockedScope, resolvedSearch),
    ]);

  return (
    <section className="livora-outer py-8 md:py-12">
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
          totalCount={productBundle.initialPaginate?.total_records}
        />

        {subCategories.length > 0 && (
          <section
            aria-label="Subcategories"
            className="flex flex-col gap-3 border-b border-border pb-6 text-left sm:flex-row sm:items-center sm:gap-5"
          >
            <span className="shrink-0 text-[11px] font-bold uppercase tracking-[1px] text-muted">
              Browse in {category.name}
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              {subCategories.map((sub) => (
                <Link
                  key={sub._id}
                  href={`/categories/${category.slug}/${sub.slug}`}
                  className="group inline-flex items-center gap-2.5 border border-border bg-white px-3 py-1.5 text-[13px] font-medium text-navy hover:border-navy hover:bg-surface transition-colors duration-150"
                >
                  {sub.image && (
                    <img
                      src={imageUrl(subBaseUrl, sub.image)}
                      alt=""
                      aria-hidden="true"
                      className="h-7 w-7 shrink-0 border border-border bg-surface object-cover"
                    />
                  )}
                  <span>{sub.name}</span>
                  <span
                    aria-hidden="true"
                    className="text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-navy"
                  >
                    &rarr;
                  </span>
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
