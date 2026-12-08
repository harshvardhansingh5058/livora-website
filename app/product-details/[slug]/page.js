import { notFound } from 'next/navigation';
import { imageUrl } from '@/lib/image';
import {
  fetchProductBySlug,
  fetchProductExtras,
} from '@/lib/productDetailApi';
import ProductDetailClient from '@/components/product/ProductDetailClient';
import ErrorState from '@/components/ui/ErrorState';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { product, baseUrl } = await fetchProductBySlug(slug);

  if (!product) {
    return {
      title: 'Product Not Found',
      description: 'The requested furniture piece could not be found.',
    };
  }

  const description =
    product.short_description ||
    product.description ||
    `Explore ${product.name} in Livora's handcrafted furniture catalogue.`;

  const ogImage = product.image ? imageUrl(baseUrl, product.image) : '';

  return {
    title: product.name,
    description,
    openGraph: {
      title: product.name,
      description,
      images: ogImage
        ? [
            {
              url: ogImage,
              alt: product.name,
            },
          ]
        : [],
    },
  };
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const { product, baseUrl, notFound: isMissing, error } =
    await fetchProductBySlug(slug);

  if (isMissing) {
    notFound();
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <ErrorState
          title="Unable to Load Product"
          message={
            error ||
            'Could not connect to the Livora catalogue server. Please try again shortly.'
          }
        />
      </div>
    );
  }

  const { siteConfig, whatsappUrl, relatedProducts, relatedBaseUrl } =
    await fetchProductExtras(product);

  return (
    <ProductDetailClient
      product={product}
      baseUrl={baseUrl}
      siteConfig={siteConfig}
      whatsappUrl={whatsappUrl}
      relatedProducts={relatedProducts}
      relatedBaseUrl={relatedBaseUrl}
    />
  );
}
