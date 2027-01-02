'use client';

import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import CartDrawer, { isCartPanelHiddenRoute } from '@/components/cart/CartDrawer';

export default function DockedCartShell({ children }) {
  const pathname = usePathname() || '/';
  const { items, hydrated, drawerOpen } = useCart();

  const panelActive =
    hydrated &&
    items.length > 0 &&
    !isCartPanelHiddenRoute(pathname) &&
    drawerOpen;

  return (
    <div
      className={`flex w-full flex-1 flex-col transition-[padding] duration-[350ms] ease-in-out motion-reduce:transition-none ${
        panelActive ? 'lg:pr-[340px]' : 'lg:pr-0'
      }`}
    >
      {children}
      <CartDrawer />
    </div>
  );
}
