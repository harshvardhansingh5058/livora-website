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

  const [{ items: subSubCategories }, productBundle] = await Promise.all([
    fetchSubSubCategoriesForSubCategory(category.slug, subCategory.slug),
    fetchScopedProductsAndFilters(lockedScope, resolvedSearch),
  ]);

  const bannerImage = subCategory.image || category.image;
  const bannerBaseUrl = subCategory.image ? subBaseUrl : catBaseUrl;

  return (
    <section className="livora-outer py-10 md:py-16">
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
        />

        {subSubCategories.length > 0 && (
          <section aria-label="Sub-subcategories" className="space-y-3 text-left">
            <h2 className="font-serif text-[16px] font-bold text-navy">
              {subCategory.name}
            </h2>
            <div className="flex flex-wrap gap-2">
              {subSubCategories.map((subSub) => (
                <Link
                  key={subSub._id}
                  href={`/categories/${category.slug}/${subCategory.slug}/${subSub.slug}`}
                  className="inline-flex items-center rounded-[2px] border border-navy bg-white px-4 py-2 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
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
            emptyDescription="View other subcategories or browse all products."
          />
        </Suspense>
      </Container>
    </section>
  );
}
