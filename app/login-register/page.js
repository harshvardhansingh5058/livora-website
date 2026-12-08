import { Suspense } from 'react';
import LoginRegisterClient from '@/components/auth/LoginRegisterClient';
import Container from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';

export const metadata = {
  title: 'Login & Register',
  description: 'Sign in or create your Livora customer account.',
};

function AuthFallback() {
  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-6">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="mx-auto h-[420px] max-w-[460px] w-full" />
      </Container>
    </section>
  );
}

export default function LoginRegisterPage() {
  return (
    <Suspense fallback={<AuthFallback />}>
      <LoginRegisterClient />
    </Suspense>
  );
}
