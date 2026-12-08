import { redirect } from 'next/navigation';

export default async function FaqRedirectPage({ searchParams }) {
  const resolved = await searchParams;
  const rawCat = resolved?.category;
  const category = (Array.isArray(rawCat) ? rawCat[0] : rawCat || '').trim();

  if (category) {
    redirect(`/frequently-questions?category=${encodeURIComponent(category)}`);
  }

  redirect('/frequently-questions');
}
