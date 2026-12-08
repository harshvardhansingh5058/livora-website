import { redirect } from 'next/navigation';

export default async function RegisterRedirectPage({ searchParams }) {
  const resolved = await searchParams;
  const rawRedirect = resolved?.redirect;
  const redirectTarget = Array.isArray(rawRedirect)
    ? rawRedirect[0]
    : rawRedirect;

  if (redirectTarget) {
    redirect(
      `/login-register?tab=register&redirect=${encodeURIComponent(redirectTarget)}`
    );
  }

  redirect('/login-register?tab=register');
}
