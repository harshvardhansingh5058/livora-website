import { notFound } from 'next/navigation';
import { imageUrl } from '@/lib/image';
import {
  fetchProductBySlug,
  fetchProductExtras,
} from '@/lib/productDetailApi';
import ProductDetailClient from '@/components/product/ProductDetailClient';
import Container from '@/components/ui/Container';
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
    alternates: {
      canonical: `/product-details/${slug}`,
    },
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
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description,
      images: ogImage ? [ogImage] : [],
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
      <section className="livora-outer py-10 md:py-16">
        <Container>
          <ErrorState
            title="Unable to Load Product"
            message={
              error ||
              'Could not connect to the Livora catalogue server. Please try again shortly.'
            }
          />
        </Container>
      </section>
    );
  }

  const {
    siteConfig,
    whatsappUrl,
    relatedProducts,
    relatedBaseUrl,
    upsellProducts,
    upsellBaseUrl,
  } = await fetchProductExtras(product);

  return (
    <ProductDetailClient
      product={product}
      baseUrl={baseUrl}
      siteConfig={siteConfig}
      whatsappUrl={whatsappUrl}
      relatedProducts={relatedProducts}
      relatedBaseUrl={relatedBaseUrl}
      upsellProducts={upsellProducts}
      upsellBaseUrl={upsellBaseUrl}
    />
  );
}
