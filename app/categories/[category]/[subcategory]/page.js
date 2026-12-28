import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { imageUrl } from '@/lib/image';
import {
  fetchCategoryDetails,
  fetchScopedProductsAndFilters,
  fetchSubCategoryDetails,
  fetchSubSubCategoriesForSubCategory,
  verifyHierarchy,
} from '@/lib/catalogApi';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import CollectionBanner from '@/components/catalog/CollectionBanner';
import ProductsClient from '@/components/products/ProductsClient';
import ProductsPageSkeleton from '@/components/products/ProductsPageSkeleton';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { category: categorySlug, subcategory: subCategorySlug } = await params;

  const [{ record: category }, { record: subCategory, baseUrl }] =
    await Promise.all([
      fetchCategoryDetails(categorySlug),
      fetchSubCategoryDetails(subCategorySlug),
    ]);

  if (!verifyHierarchy({ category, subCategory })) {
    return {
      title: 'Category Not Found',
      description: 'The requested sub-category could not be found.',
    };
  }

  const description = `Browse ${subCategory.name} under ${category.name} at Livora.`;
  const ogImage = subCategory.image ? imageUrl(baseUrl, subCategory.image) : '';

  return {
    title: `${subCategory.name} — ${category.name}`,
    description,
    alternates: {
      canonical: `/categories/${categorySlug}/${subCategorySlug}`,
    },
    openGraph: {
      title: subCategory.name,
      description,
      images: ogImage ? [{ url: ogImage, alt: subCategory.name }] : [],
    },
  };
}

export default async function SubCategoryPage({ params, searchParams }) {
  const { category: categorySlug, subcategory: subCategorySlug } = await params;
  const resolvedSearch = await searchParams;

  const [
    { record: category, baseUrl: catBaseUrl },
    { record: subCategory, baseUrl: subBaseUrl },
  ] = await Promise.all([
    fetchCategoryDetails(categorySlug),
    fetchSubCategoryDetails(subCategorySlug),
  ]);

  if (!verifyHierarchy({ category, subCategory })) {
    notFound();
  }

  const lockedScope = {
    category_slug: category.slug,
    sub_category_slug: subCategory.slug,
  };

  const [{ items: subSubCategories, baseUrl: subSubBaseUrl }, productBundle] =
    await Promise.all([
      fetchSubSubCategoriesForSubCategory(category.slug, subCategory.slug),
      fetchScopedProductsAndFilters(lockedScope, resolvedSearch),
    ]);

  const bannerImage = subCategory.image || category.image;
  const bannerBaseUrl = subCategory.image ? subBaseUrl : catBaseUrl;

  return (
    <section className="livora-outer py-8 md:py-12">
      <Container className="space-y-8">
        <Breadcrumb
          items={[
            { label: 'Categories', href: '/categories' },
            { label: category.name, href: `/categories/${category.slug}` },
            { label: subCategory.name },
          ]}
        />

        <CollectionBanner
          eyebrow={category.name}
          title={subCategory.name}
          image={bannerImage}
          baseUrl={bannerBaseUrl}
          totalCount={productBundle.initialPaginate?.total_records}
        />

        {subSubCategories.length > 0 && (
          <section
            aria-label="Sub-subcategories"
            className="flex flex-col gap-3 border-b border-border pb-6 text-left sm:flex-row sm:items-center sm:gap-5"
          >
            <span className="shrink-0 text-[11px] font-bold uppercase tracking-[1px] text-muted">
              Browse in {subCategory.name}
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              {subSubCategories.map((subSub) => (
                <Link
                  key={subSub._id}
                  href={`/categories/${category.slug}/${subCategory.slug}/${subSub.slug}`}
                  className="group inline-flex items-center gap-2.5 border border-border bg-white px-3 py-1.5 text-[13px] font-medium text-navy hover:border-navy hover:bg-surface transition-colors duration-150"
                >
                  {subSub.image && (
                    <img
                      src={imageUrl(subSubBaseUrl, subSub.image)}
                      alt=""
                      aria-hidden="true"
                      className="h-7 w-7 shrink-0 border border-border bg-surface object-cover"
                    />
                  )}
                  <span>{subSub.name}</span>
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
            basePath={`/categories/${category.slug}/${subCategory.slug}`}
            hideChrome
            manageDocumentTitle={false}
            emptyTitle="No products in this category yet"
            emptyDescription="View other subcategories or browse all products."
          />
        </Suspense>
      </Container>
    </section>
  );
}
