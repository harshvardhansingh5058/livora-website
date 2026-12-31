'use client';

import CartDrawer from '@/components/cart/CartDrawer';

export default function DockedCartShell({ children }) {
  return (
    <div className="flex w-full flex-1 items-start">
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      <CartDrawer />
    </div>
  );
}
