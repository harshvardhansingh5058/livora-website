import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { imageUrl } from '@/lib/image';
import {
  fetchCategoryDetails,
  fetchScopedProductsAndFilters,
  fetchSubCategoryDetails,
  fetchSubSubCategoryDetails,
  verifyHierarchy,
} from '@/lib/catalogApi';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import CollectionBanner from '@/components/catalog/CollectionBanner';
import ProductsClient from '@/components/products/ProductsClient';
import ProductsPageSkeleton from '@/components/products/ProductsPageSkeleton';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const {
    category: categorySlug,
    subcategory: subCategorySlug,
    subsubcategory: subSubCategorySlug,
  } = await params;

  const [
    { record: category },
    { record: subCategory },
    { record: subSubCategory, baseUrl },
  ] = await Promise.all([
    fetchCategoryDetails(categorySlug),
    fetchSubCategoryDetails(subCategorySlug),
    fetchSubSubCategoryDetails(subSubCategorySlug),
  ]);

  if (!verifyHierarchy({ category, subCategory, subSubCategory })) {
    return {
      title: 'Category Not Found',
      description: 'The requested furniture type could not be found.',
    };
  }

  const description = `Browse ${subSubCategory.name} in ${subCategory.name} (${category.name}) at Livora.`;
  const ogImage = subSubCategory.image
    ? imageUrl(baseUrl, subSubCategory.image)
    : '';

  return {
    title: `${subSubCategory.name} — ${subCategory.name}`,
    description,
    alternates: {
      canonical: `/categories/${categorySlug}/${subCategorySlug}/${subSubCategorySlug}`,
    },
    openGraph: {
      title: subSubCategory.name,
      description,
      images: ogImage ? [{ url: ogImage, alt: subSubCategory.name }] : [],
    },
  };
}

export default async function SubSubCategoryPage({ params, searchParams }) {
  const {
    category: categorySlug,
    subcategory: subCategorySlug,
    subsubcategory: subSubCategorySlug,
  } = await params;
  const resolvedSearch = await searchParams;

  const [
    { record: category, baseUrl: catBaseUrl },
    { record: subCategory, baseUrl: subBaseUrl },
    { record: subSubCategory, baseUrl: subSubBaseUrl },
  ] = await Promise.all([
    fetchCategoryDetails(categorySlug),
    fetchSubCategoryDetails(subCategorySlug),
    fetchSubSubCategoryDetails(subSubCategorySlug),
  ]);

  if (!verifyHierarchy({ category, subCategory, subSubCategory })) {
    notFound();
  }

  const lockedScope = {
    category_slug: category.slug,
    sub_category_slug: subCategory.slug,
    sub_sub_category_slug: subSubCategory.slug,
  };

  const productBundle = await fetchScopedProductsAndFilters(
    lockedScope,
    resolvedSearch
  );

  const bannerImage =
    subSubCategory.image || subCategory.image || category.image;
  const bannerBaseUrl = subSubCategory.image
    ? subSubBaseUrl
    : subCategory.image
      ? subBaseUrl
      : catBaseUrl;

  return (
    <section className="livora-outer py-8 md:py-12">
      <Container className="space-y-8">
        <Breadcrumb
          items={[
            { label: 'Categories', href: '/categories' },
            { label: category.name, href: `/categories/${category.slug}` },
            {
              label: subCategory.name,
              href: `/categories/${category.slug}/${subCategory.slug}`,
            },
            { label: subSubCategory.name },
          ]}
        />

        <CollectionBanner
          eyebrow={`${category.name} / ${subCategory.name}`}
          title={subSubCategory.name}
          image={bannerImage}
          baseUrl={bannerBaseUrl}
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
            basePath={`/categories/${category.slug}/${subCategory.slug}/${subSubCategory.slug}`}
            hideChrome
            manageDocumentTitle={false}
            emptyTitle="No products in this category yet"
            emptyDescription="View other collections or browse all furniture."
          />
        </Suspense>
      </Container>
    </section>
  );
}
