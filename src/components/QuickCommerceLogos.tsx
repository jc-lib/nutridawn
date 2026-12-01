import type { QuickCommerceProvider } from '../data/config';

interface QuickCommerceLogoProps {
  id: QuickCommerceProvider['id'];
  size?: 'sm' | 'md';
}

/**
 * Crisp inline vector brand marks for Blinkit, Zepto, Swiggy Instamart, and BigBasket
 * so authentic platform logos render sharply offline without fragile external hotlinks.
 */
export function QuickCommerceLogo({ id, size = 'md' }: QuickCommerceLogoProps) {
  const heightClass = size === 'sm' ? 'h-6 w-auto' : 'h-10 w-full';

  if (id === 'blinkit') {
    return (
      <svg
        viewBox="0 0 140 46"
        className={heightClass}
        role="img"
        aria-label="Blinkit"
      >
        <rect width="140" height="46" rx="10" fill="#F8CB46" />
        <text
          x="70"
          y="31"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, Arial Black, sans-serif"
          fontWeight="900"
          fontSize="24"
          letterSpacing="-0.8"
        >
          <tspan fill="#1C1C1C">blink</tspan>
          <tspan fill="#0C831F">it</tspan>
        </text>
      </svg>
    );
  }

  if (id === 'zepto') {
    return (
      <svg
        viewBox="0 0 140 46"
        className={heightClass}
        role="img"
        aria-label="Zepto"
      >
        <defs>
          <linearGradient id="zeptoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B006A" />
            <stop offset="100%" stopColor="#5D0E9C" />
          </linearGradient>
        </defs>
        <rect width="140" height="46" rx="10" fill="url(#zeptoGrad)" />
        <text
          x="70"
          y="31"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, Arial Black, sans-serif"
          fontWeight="900"
          fontSize="24"
          letterSpacing="-0.6"
          fill="#FF3269"
        >
          zepto
        </text>
      </svg>
    );
  }

  if (id === 'instamart') {
    return (
      <svg
        viewBox="0 0 140 46"
        className={heightClass}
        role="img"
        aria-label="Swiggy Instamart"
      >
        <rect width="140" height="46" rx="10" fill="#FC8019" />
        {/* Swiggy-inspired pin/bag emblem */}
        <path
          d="M22 12c-5 0-9 4-9 9 0 6.5 9 14 9 14s9-7.5 9-14c0-5-4-9-9-9zm0 12.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4z"
          fill="#FFFFFF"
        />
        <text
          x="82"
          y="29"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, Arial, sans-serif"
          fontWeight="800"
          fontSize="16.5"
          letterSpacing="-0.3"
          fill="#FFFFFF"
        >
          instamart
        </text>
      </svg>
    );
  }

  // BigBasket
  return (
    <svg
      viewBox="0 0 140 46"
      className={heightClass}
      role="img"
      aria-label="BigBasket"
    >
      <rect width="140" height="46" rx="10" fill="#84C225" />
      <rect x="9" y="9" width="28" height="28" rx="6" fill="#FFFFFF" />
      <text
        x="23"
        y="28"
        textAnchor="middle"
        fontFamily="Plus Jakarta Sans, Arial Black, sans-serif"
        fontWeight="900"
        fontSize="15"
        letterSpacing="-0.8"
      >
        <tspan fill="#E51A2E">b</tspan>
        <tspan fill="#1E1E1E">b</tspan>
      </text>
      <text
        x="86"
        y="29"
        textAnchor="middle"
        fontFamily="Plus Jakarta Sans, Arial, sans-serif"
        fontWeight="800"
        fontSize="16"
        letterSpacing="-0.3"
      >
        <tspan fill="#FFFFFF">big</tspan>
        <tspan fill="#1A2611">basket</tspan>
      </text>
    </svg>
  );
}
