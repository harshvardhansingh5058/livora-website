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

  const description = `Explore ${subCategory.name} under ${category.name} in Livora's furniture catalogue.`;
  const ogImage = subCategory.image ? imageUrl(baseUrl, subCategory.image) : '';

  return {
    title: `${subCategory.name} — ${category.name}`,
    description,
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

  const [{ items: subSubCategories }, productBundle] = await Promise.all([
    fetchSubSubCategoriesForSubCategory(category.slug, subCategory.slug),
    fetchScopedProductsAndFilters(lockedScope, resolvedSearch),
  ]);

  const bannerImage = subCategory.image || category.image;
  const bannerBaseUrl = subCategory.image ? subBaseUrl : catBaseUrl;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6 lg:px-8 space-y-8">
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
      />

      {subSubCategories.length > 0 && (
        <section aria-label="Sub-subcategories" className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-navy">
            Browse {subCategory.name} Types
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {subSubCategories.map((subSub) => (
              <Link
                key={subSub._id}
                href={`/categories/${category.slug}/${subCategory.slug}/${subSub.slug}`}
                className="inline-flex items-center rounded-full border border-sage bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-navy hover:border-brown hover:bg-cream-soft hover:text-brown transition-colors"
              >
                {subSub.name}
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
          emptyDescription="Explore other sub-categories or view the full Livora collection."
        />
      </Suspense>
    </div>
  );
}
