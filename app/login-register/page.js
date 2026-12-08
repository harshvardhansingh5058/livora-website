import { Suspense } from 'react';
import LoginRegisterClient from '@/components/auth/LoginRegisterClient';
import { Skeleton } from '@/components/ui/Skeleton';

export const metadata = {
  title: 'Login & Register',
  description: 'Sign in or create your Livora customer account.',
};

function AuthFallback() {
  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 space-y-6">
      <Skeleton className="h-6 w-44" />
      <Skeleton className="h-[460px] w-full rounded-2xl" />
    </div>
  );
}

export default function LoginRegisterPage() {
  return (
    <Suspense fallback={<AuthFallback />}>
      <LoginRegisterClient />
    </Suspense>
  );
}
