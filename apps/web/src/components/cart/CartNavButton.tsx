import { useEffect, useState } from 'react';
import { CART_UPDATED_EVENT, getCartCount } from '../../lib/cart';

export default function CartNavButton() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const sync = () => setCount(getCartCount());
    sync();
    window.addEventListener(CART_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    document.addEventListener('astro:page-load', sync);
    return () => {
      window.removeEventListener(CART_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
      document.removeEventListener('astro:page-load', sync);
    };
  }, []);

  return (
    <a
      href="/cart/"
      data-testid="header-cart-link"
      aria-label={`Shopping cart (${count} items)`}
      className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] px-3.5 py-2 rounded-full border border-current/25 hover:border-orange hover:text-orange transition-colors whitespace-nowrap inline-flex items-center gap-1.5"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      </svg>
      <span>Cart</span>
      {count > 0 && (
        <span
          data-testid="header-cart-count"
          className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF5A36] text-white text-[10px] leading-none"
        >
          {count}
        </span>
      )}
    </a>
  );
}
