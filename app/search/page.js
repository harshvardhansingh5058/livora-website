import { redirect } from 'next/navigation';

export default async function SearchRedirectPage({ searchParams }) {
  const resolved = await searchParams;
  const rawQ = resolved?.q;
  const q = (Array.isArray(rawQ) ? rawQ[0] : rawQ || '').trim();

  if (q) {
    redirect(`/products?q=${encodeURIComponent(q)}`);
  }

  redirect('/products');
}
