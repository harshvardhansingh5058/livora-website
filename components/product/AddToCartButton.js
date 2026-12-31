'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faCartShopping,
  faCheck,
} from '@fortawesome/free-solid-svg-icons';
import { useCart } from '@/context/CartContext';

export default function AddToCartButton({
  product,
  baseUrl = '',
  quantity = 1,
  colour = '',
  size = '',
  className = '',
  iconClassName = 'h-3.5 w-3.5',
  outOfStockLabel = 'Out of Stock',
  stopPropagation = false,
}) {
  const router = useRouter();
  const { hydrated, isInCart, addToCart, openDrawer } = useCart();
  const [phase, setPhase] = useState('idle'); // 'idle' | 'sliding' | 'added'
  const slideTimerRef = useRef(null);
  const doneTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (slideTimerRef.current) clearTimeout(slideTimerRef.current);
      if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
    };
  }, []);

  if (!product) return null;

  const isOutOfStock =
    product.in_stock === false ||
    (typeof product.stock === 'number' && product.stock <= 0);

  const inCart = hydrated && isInCart(product);
  const isAnimating = phase !== 'idle';

  const handleClick = (e) => {
    if (stopPropagation) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (isAnimating) return;

    if (inCart) {
      if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
        openDrawer();
      } else {
        router.push('/cart');
      }
      return;
    }

    if (isOutOfStock) return;

    addToCart(product, { quantity, baseUrl, colour, size });
    setPhase('sliding');

    if (slideTimerRef.current) clearTimeout(slideTimerRef.current);
    if (doneTimerRef.current) clearTimeout(doneTimerRef.current);

    slideTimerRef.current = setTimeout(() => {
      setPhase('added');
    }, 440);

    doneTimerRef.current = setTimeout(() => {
      setPhase('idle');
      if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
        openDrawer();
      }
    }, 1050);
  };

  const disabled = isAnimating || (!inCart && isOutOfStock);

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      className={`relative overflow-hidden transition-all duration-150 active:scale-[0.97] ${
        isAnimating ? 'scale-[0.97] cursor-wait' : ''
      } ${className}`}
    >
      {phase === 'sliding' && (
        <span className="inline-flex items-center justify-center animate-cart-slide">
          <FontAwesomeIcon icon={faCartShopping} className={iconClassName} />
        </span>
      )}

      {phase === 'added' && (
        <span className="inline-flex items-center justify-center gap-1.5 animate-cart-check">
          <FontAwesomeIcon icon={faCheck} className={iconClassName} />
          <span>Added</span>
        </span>
      )}

      {phase === 'idle' && inCart && (
        <span className="inline-flex items-center justify-center gap-1.5">
          <span>Move to Cart</span>
          <FontAwesomeIcon icon={faArrowRight} className={iconClassName} />
        </span>
      )}

      {phase === 'idle' && !inCart && (
        <span className="inline-flex items-center justify-center gap-1.5">
          <FontAwesomeIcon icon={faCartShopping} className={iconClassName} />
          <span>{isOutOfStock ? outOfStockLabel : 'Add to Cart'}</span>
        </span>
      )}
    </button>
  );
}
