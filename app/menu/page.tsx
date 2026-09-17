"use client";

/**
 * Amaan's Kitchen — /menu
 * -------------------------------------------------------------------------
 * Frontend-only, database-ready menu page. Search, category filtering,
 * sorting, wishlist, and a local cart all run on React state — nothing
 * here talks to Prisma/PostgreSQL yet.
 *
 * Swapping in real data later:
 * - Replace the `foodItems` array with a fetch/query result shaped like
 *   `FoodItem[]` (e.g. from a Server Component higher up, or a route
 *   handler backed by Prisma's `Product` model). Nothing below depends on
 *   the values being hard-coded.
 * - `cart` and `wishlist` are local component state, kept intentionally
 *   separate from `foodItems`, so they can be swapped for real
 *   order/wishlist records (or persisted client state) without touching
 *   the rest of the UI.
 * - Images use plain <img> tags pointing at Unsplash placeholders so this
 *   drops in with zero next.config changes. Swap to next/image later and
 *   allow-list the relevant domains.
 */
import { useCart } from "@/context/CartContext";


import {
  Suspense,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useSearchParams } from "next/navigation";


import { Fraunces, Inter } from "next/font/google";
import Link from "next/link";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

/* -------------------------------------------------------------------------
 * Types
 * ---------------------------------------------------------------------- */

type CategoryId = string;

type FoodItem = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  servingSize: string | null;
  image: string;
  rating: number;
  isVeg: boolean;
  
  tag?: string;
};


type SortOption = "recommended" | "price-asc" | "price-desc" | "rating";

/* -------------------------------------------------------------------------
 * Sample data — swap for Prisma/PostgreSQL data later.
 * ---------------------------------------------------------------------- */

const categoryIcons: Record<string, IconName> = {
  Pizza: "pizza",
  Burgers: "burger",
  Biryani: "bowl",
  Chinese: "noodles",
  Drinks: "cup",
  Desserts: "cake",
};


  

/* -------------------------------------------------------------------------
 * Icons
 * ---------------------------------------------------------------------- */

type IconName =
  | "search"
  | "cart"
  | "menu"
  | "close"
  | "star"
  | "heart"
  | "heart-filled"
  | "user"
  | "chevron-down"
  | "minus"
  | "plus"
  | "trash"
  | "sparkle"
  | "pizza"
  | "burger"
  | "bowl"
  | "noodles"
  | "cup"
  | "cake"
  | "instagram"
  | "facebook"
  | "twitter"
  | "phone"
  | "mail"
  | "pin"
  | "arrow";

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: IconName;
  className?: string;
}) {
  const common = {
    className,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    viewBox: "0 0 24 24",
  };

  switch (name) {
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      );
    case "cart":
      return (
        <svg {...common}>
          <circle cx="9" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
          <path d="M2.5 3h2l2.6 12.4a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 2-1.6L21 8H6" />
        </svg>
      );
    case "menu":
      return (
        <svg {...common}>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      );
    case "close":
      return (
        <svg {...common}>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      );
    case "star":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" stroke="none">
          <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.6l-5.9 3-1.3-6.6-4.9-4.6 6.6-.8L12 2.5z" />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path d="M12 20s-7-4.6-9.5-9C.7 7.4 2.3 4 5.7 4c1.9 0 3.4 1 4.3 2.4C11 5 12.4 4 14.3 4c3.4 0 5 3.4 3.2 7-2.5 4.4-9.5 9-9.5 9z" />
        </svg>
      );
    case "heart-filled":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" stroke="none">
          <path d="M12 20s-7-4.6-9.5-9C.7 7.4 2.3 4 5.7 4c1.9 0 3.4 1 4.3 2.4C11 5 12.4 4 14.3 4c3.4 0 5 3.4 3.2 7-2.5 4.4-9.5 9-9.5 9z" />
        </svg>
      );
    case "user":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M4.5 20c1.4-3.7 4.4-5.5 7.5-5.5s6.1 1.8 7.5 5.5" />
        </svg>
      );
    case "chevron-down":
      return (
        <svg {...common}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
    case "minus":
      return (
        <svg {...common}>
          <path d="M5 12h14" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case "trash":
      return (
        <svg {...common}>
          <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-9 0 1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
        </svg>
      );
    case "sparkle":
      return (
        <svg {...common}>
          <path d="M12 3v4M12 17v4M4 12h4M16 12h4M6.5 6.5l2 2M15.5 15.5l2 2M17.5 6.5l-2 2M8.5 15.5l-2 2" />
        </svg>
      );
    case "pizza":
      return (
        <svg {...common}>
          <path d="M4 5h16L12 20.5 4 5z" />
          <circle cx="12" cy="10" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="9.5" cy="13" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="13" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    case "burger":
      return (
        <svg {...common}>
          <path d="M4 10h16" />
          <path d="M3.5 10a8.5 4 0 0 1 17 0z" />
          <path d="M4 14h16" />
          <path d="M4.5 17.5h15a1 1 0 0 1 1 1v.2a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-.2a1 1 0 0 1 1-1z" />
        </svg>
      );
    case "bowl":
      return (
        <svg {...common}>
          <path d="M3.5 11h17a8.5 6 0 0 1-17 0z" />
          <path d="M8 11c0-2.5 1-4.5 2-6M14 11c0-2.5 1-4.5 2-6" />
        </svg>
      );
    case "noodles":
      return (
        <svg {...common}>
          <path d="M4 11h16l-1.5 8h-13z" />
          <path d="M8 11c0-2.5.5-4.5 1.5-6.5M12 11c0-2.5.3-4.5.8-6.5M16 11c0-2.5-.3-4.5-1-6.5" />
        </svg>
      );
    case "cup":
      return (
        <svg {...common}>
          <path d="M7 8h10l-1 11a2 2 0 0 1-2 1.8H10A2 2 0 0 1 8 19z" />
          <path d="M9.5 8 10 3h4l.5 5" />
        </svg>
      );
    case "cake":
      return (
        <svg {...common}>
          <path d="M4 20h16v-6a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3z" />
          <path d="M4 20v-2h16v2M9 11V8m6 3V8M12 11V6" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
          <circle cx="12" cy="12" r="3.8" />
          <circle cx="16.6" cy="7.4" r="0.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case "facebook":
      return (
        <svg {...common}>
          <path d="M14.5 8.5h2V5.2c-.4 0-1.6-.2-2.9-.2-2.9 0-4.6 1.7-4.6 4.8v2.3H6v3.6h3v8.3h3.7v-8.3h3l.5-3.6h-3.5V10c0-1 .3-1.5 1.8-1.5z" />
        </svg>
      );
    case "twitter":
      return (
        <svg {...common}>
          <path d="M21 5.5c-.7.4-1.5.6-2.3.8a3.6 3.6 0 0 0-6.2 3.3A10.2 10.2 0 0 1 5 5.8a3.6 3.6 0 0 0 1.1 4.8c-.6 0-1.2-.2-1.7-.5v.1c0 1.8 1.2 3.2 2.9 3.6a3.6 3.6 0 0 1-1.6.1 3.6 3.6 0 0 0 3.4 2.5A7.3 7.3 0 0 1 3 17.9a10.3 10.3 0 0 0 5.5 1.6c6.6 0 10.2-5.5 10.2-10.2v-.5c.7-.5 1.3-1.1 1.8-1.8-.6.3-1.3.5-2 .6.7-.5 1.3-1.2 1.5-2.1z" />
        </svg>
      );
    case "phone":
      return (
        <svg {...common}>
          <path d="M4.5 3.5h4l1.5 4.5-2.3 1.7a12 12 0 0 0 5.6 5.6l1.7-2.3 4.5 1.5v4a1.5 1.5 0 0 1-1.6 1.5A17 17 0 0 1 3 5.1a1.5 1.5 0 0 1 1.5-1.6z" />
        </svg>
      );
    case "mail":
      return (
        <svg {...common}>
          <rect x="2.5" y="5" width="19" height="14" rx="2" />
          <path d="m3 6.5 9 6.5 9-6.5" />
        </svg>
      );
    case "pin":
      return (
        <svg {...common}>
          <path d="M12 21s7-6.4 7-11.5A7 7 0 0 0 5 9.5C5 14.6 12 21 12 21z" />
          <circle cx="12" cy="9.5" r="2.3" />
        </svg>
      );
    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );
    default:
      return null;
  }
}

/* -------------------------------------------------------------------------
 * Small shared bits
 * ---------------------------------------------------------------------- */

function TicketPrice({
  price,
  servingSize,
}: {
  price: number;
  servingSize: string | null;
}) {
  return (
    <div
      className="relative flex items-center justify-center bg-[#A6402A] px-3 pt-1.5 pb-3 text-sm font-semibold text-[#FBF6EC]"
      style={{
        clipPath:
          "polygon(0% 0%, 100% 0%, 100% 78%, 91% 100%, 82% 78%, 73% 100%, 64% 78%, 55% 100%, 46% 78%, 37% 100%, 28% 78%, 19% 100%, 10% 78%, 0% 100%)",
      }}
    >
      ₹{price}
      {servingSize && ` · ${servingSize}`}
    </div>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A6402A]">
      {children}
    </span>
  );
}

function VegIndicator({ isVeg }: { isVeg: boolean }) {
  return (
    <span
      aria-label={isVeg ? "Vegetarian" : "Non-vegetarian"}
      className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-sm border ${
        isVeg ? "border-[#5C6B4C]" : "border-[#A6402A]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${isVeg ? "bg-[#5C6B4C]" : "bg-[#A6402A]"}`}
      />
    </span>
  );
}

/* -------------------------------------------------------------------------
 * Header
 * ---------------------------------------------------------------------- */

function Header({
  cartCount,
  wishlistCount,
  onCartClick,
  mobileMenuOpen,
  onToggleMobileMenu,
  user,
  authLoading,
  onLogout,
}: {
  cartCount: number;
  wishlistCount: number;
  onCartClick: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string;
  } | null;
  authLoading: boolean;
  onLogout: () => void;
}) {
  const links = [
    { label: "Home", href: "/" },
    { label: "Menu", href: "/menu" },
    { label: "Offers", href: "/#promo" },
    { label: "About", href: "/#why-us" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#201A16]/5 bg-[#FBF6EC]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#201A16] font-[family-name:var(--font-display)] text-base italic text-[#FBF6EC]">
            A
          </span>
          <span className="font-[family-name:var(--font-display)] text-lg font-medium tracking-tight text-[#201A16] sm:text-xl">
            {/* Amaan&apos;s Kitchen changee */ } Al Barka Food
          </span>
        </Link>

        <nav className="hidden items-center gap-9 md:flex">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-[#4A4038] transition-colors hover:text-[#A6402A]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          

          {/* <button
            aria-label={`Wishlist, ${wishlistCount} items`}
            className="relative hidden h-10 w-10 items-center justify-center rounded-full text-[#201A16] transition-colors hover:bg-[#201A16]/5 sm:flex"
          >
            <Icon name="heart" />
            {wishlistCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#5C6B4C] px-1 text-[10px] font-semibold text-[#FBF6EC]">
                {wishlistCount}
              </span>
            )}
          </button> */}

          <button
            aria-label={`Cart, ${cartCount} items`}
            onClick={onCartClick}
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#201A16] transition-colors hover:bg-[#201A16]/5"
          >
            <Icon name="cart" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#A6402A] px-1 text-[10px] font-semibold text-[#FBF6EC]">
                {cartCount}
              </span>
            )}
          </button>

          {!authLoading && (
  <>
    {user ? (
      <div className="hidden items-center gap-2 sm:flex">

        <Link
          href={
            user.role === "ADMIN"
              ? "/admin"
              : user.role === "RIDER"
              ? "/rider"
              : "/profile"
          }
          className="flex items-center gap-2 rounded-full border border-[#201A16]/10 bg-white px-4 py-2 text-sm font-medium text-[#201A16] transition-colors hover:border-[#A6402A]/30"
        >
          <Icon
            name="user"
            className="h-4 w-4"
          />

          <span>
            Hi, {user.name.split(" ")[0]}
          </span>
        </Link>

        <button
          onClick={onLogout}
          className="rounded-full bg-[#201A16] px-4 py-2 text-sm font-medium text-[#FBF6EC] transition-colors hover:bg-[#A6402A]"
        >
          Logout
        </button>

      </div>
    ) : (
      <Link
        href="/login"
        className="hidden items-center gap-2 rounded-full bg-[#201A16] px-4 py-2 text-sm font-medium text-[#FBF6EC] transition-colors hover:bg-[#A6402A] sm:flex"
      >
        <Icon
          name="user"
          className="h-4 w-4"
        />
        Login
      </Link>
    )}
  </>
)}

          <button
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            onClick={onToggleMobileMenu}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#201A16] transition-colors hover:bg-[#201A16]/5 md:hidden"
          >
            <Icon name={mobileMenuOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>

      <div
        className={`overflow-hidden border-t border-[#201A16]/5 bg-[#FBF6EC] transition-[max-height] duration-300 ease-in-out md:hidden ${
          mobileMenuOpen ? "max-h-80" : "max-h-0 border-t-0"
        }`}
      >
        <nav className="flex flex-col gap-1 px-5 pb-6 pt-2">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="rounded-lg px-2 py-2.5 text-[15px] font-medium text-[#201A16] transition-colors hover:bg-[#201A16]/5"
            >
              {link.label}
            </a>
          ))}
          {!authLoading && (
  <>
    {user ? (
      <div className="mt-3 flex flex-col gap-2 border-t border-[#201A16]/8 pt-4">

        <Link
          href={
            user.role === "ADMIN"
              ? "/admin"
              : user.role === "RIDER"
              ? "/rider"
              : "/profile"
          }
          onClick={onToggleMobileMenu}
          className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#201A16]/10 bg-white px-4 py-2.5 text-sm font-medium text-[#201A16] transition-colors hover:border-[#A6402A]/30"
        >
          <Icon
            name="user"
            className="h-4 w-4"
          />

          <span>
            Hi, {user.name.split(" ")[0]}
          </span>
        </Link>

        <button
          onClick={onLogout}
          className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#201A16] px-4 py-2.5 text-sm font-medium text-[#FBF6EC] transition-colors hover:bg-[#A6402A]"
        >
          Logout
        </button>

      </div>
    ) : (
      <Link
        href="/login"
        onClick={onToggleMobileMenu}
        className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#201A16] px-4 py-2.5 text-sm font-medium text-[#FBF6EC] transition-colors hover:bg-[#A6402A]"
      >
        <Icon
          name="user"
          className="h-4 w-4"
        />

        Login
      </Link>
    )}
  </>
)}
        </nav>
      </div>
    </header>
    
    
  );
}

/* -------------------------------------------------------------------------
 * Menu hero
 * ---------------------------------------------------------------------- */

function MenuHero() {
  return (
    <section className="bg-[#FBF6EC]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
        <div>
          <SectionLabel>Our Menu</SectionLabel>
          <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl font-medium leading-[1.05] tracking-tight text-[#201A16] sm:text-5xl">
            Made fresh.
            <br />
            <span className="italic text-[#A6402A]">Served with love.</span>
          </h1>
          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[#4A4038] sm:text-base">
            Explore our selection of freshly prepared dishes, crafted with
            quality ingredients and delivered straight to your doorstep.
          </p>
        </div>

        <div className="relative mx-auto hidden aspect-[16/10] w-full max-w-md overflow-hidden rounded-[1.75rem] shadow-[0_25px_50px_-25px_rgba(32,26,22,0.35)] lg:block">
          <img
            src="https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1000&auto=format&fit=crop"
            alt="A spread of freshly prepared dishes from Al Barka Food "
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
 * Search + sort toolbar
 * ---------------------------------------------------------------------- */

function SearchBar({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative w-full">
      <Icon
        name="search"
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A4038]"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search dishes..."
        aria-label="Search dishes"
        className="w-full rounded-full border border-[#201A16]/10 bg-white py-3 pl-11 pr-4 text-sm text-[#201A16] placeholder:text-[#4A4038]/60 transition-colors focus:border-[#A6402A]/40 focus:outline-none focus:ring-2 focus:ring-[#A6402A]/15"
      />
    </div>
  );
}

const sortLabels: Record<SortOption, string> = {
  recommended: "Recommended",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  rating: "Rating",
};

function SortDropdown({
  value,
  onChange,
}: {
  value: SortOption;
  onChange: (value: SortOption) => void;
}) {
  return (
    <div className="relative w-full sm:w-56">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortOption)}
        aria-label="Sort dishes"
        className="w-full appearance-none rounded-full border border-[#201A16]/10 bg-white py-3 pl-4 pr-10 text-sm font-medium text-[#201A16] transition-colors focus:border-[#A6402A]/40 focus:outline-none focus:ring-2 focus:ring-[#A6402A]/15"
      >
        {(Object.keys(sortLabels) as SortOption[]).map((key) => (
          <option key={key} value={key}>
            {sortLabels[key]}
          </option>
        ))}
      </select>
      <Icon
        name="chevron-down"
        className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A4038]"
      />
    </div>
  );
}

/* -------------------------------------------------------------------------
 * Category navigation
 * ---------------------------------------------------------------------- */

function CategoryNav({
  categories,
  selected,
  onSelect,
}: {
  categories: { id: CategoryId; icon: IconName }[];
  selected: CategoryId;
  onSelect: (category: CategoryId) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
      {categories.map((category) => {
        const isActive = category.id === selected;
        return (
          <button
            key={category.id}
            onClick={() => onSelect(category.id)}
            aria-pressed={isActive}
            className={`flex flex-shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "border-[#201A16] bg-[#201A16] text-[#FBF6EC]"
                : "border-[#201A16]/10 bg-white text-[#4A4038] hover:border-[#A6402A]/30 hover:text-[#201A16]"
            }`}
          >
            <Icon
              name={category.icon}
              className={`h-4 w-4 ${isActive ? "text-[#D8A13A]" : "text-[#A6402A]"}`}
            />
            {category.id}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------
 * Food card
 * ---------------------------------------------------------------------- */

function FoodCard({
  item,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  restaurantOpen,
}: {
  item: FoodItem;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (item: FoodItem) => void;
  restaurantOpen: boolean;
}) {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    if (!restaurantOpen) return;

    onAddToCart(item);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-3xl border border-[#201A16]/8 bg-white transition-shadow ${
        restaurantOpen
          ? "hover:shadow-[0_25px_50px_-30px_rgba(32,26,22,0.45)]"
          : "opacity-60 grayscale-[20%]"
      }`}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {item.tag && (
          <span className="absolute left-3 top-3 rounded-full bg-[#FBF6EC]/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#A6402A]">
            {item.tag}
          </span>
        )}

        <button
          disabled={!restaurantOpen}
          aria-label={
            isWishlisted
              ? `Remove ${item.name} from wishlist`
              : `Add ${item.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          onClick={() => onToggleWishlist(item.id)}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#FBF6EC]/95 text-[#201A16] transition-transform hover:scale-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Icon
            name={isWishlisted ? "heart-filled" : "heart"}
            className={`h-4 w-4 transition-colors ${
              isWishlisted ? "text-[#A6402A]" : ""
            }`}
          />
        </button>

        <div className="absolute bottom-0 right-4 translate-y-1/3">
          <TicketPrice
            price={item.price}
            servingSize={item.servingSize}
          />
        </div>

        {!restaurantOpen && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/45">
            <span className="rounded-full bg-[#201A16]/90 px-4 py-2 text-xs font-semibold text-white shadow-lg">
              Currently Closed
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5 pt-4">
        <div className="flex items-center gap-2">
          <VegIndicator isVeg={item.isVeg} />

          <h3 className="font-[family-name:var(--font-display)] text-lg font-medium text-[#201A16]">
            {item.name}
          </h3>
        </div>

        <p className="text-sm leading-relaxed text-[#4A4038]">
          {item.description}
        </p>

        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="inline-flex items-center gap-1 text-[#D8A13A]">
            <Icon name="star" className="h-3.5 w-3.5" />
            <span className="text-sm font-semibold text-[#201A16]">
              {item.rating}
            </span>
          </span>

          <button
            onClick={handleAdd}
            disabled={!restaurantOpen}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              !restaurantOpen
                ? "cursor-not-allowed bg-gray-200 text-gray-400"
                : justAdded
                  ? "bg-[#5C6B4C] text-[#FBF6EC]"
                  : "bg-[#201A16] text-[#FBF6EC] hover:bg-[#A6402A]"
            }`}
          >
            {!restaurantOpen
              ? "Closed"
              : justAdded
                ? "Added ✓"
                : "+ Add"}
          </button>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------
 * Empty state
 * ---------------------------------------------------------------------- */

function EmptyState({ onClearFilters }: { onClearFilters: () => void }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#201A16]/15 bg-white/60 px-6 py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FBF6EC] text-[#A6402A]">
        <Icon name="search" className="h-6 w-6" />
      </span>
      <h3 className="mt-5 font-[family-name:var(--font-display)] text-2xl font-medium text-[#201A16]">
        No dishes found
      </h3>
      <p className="mt-2 max-w-xs text-sm text-[#4A4038]">
        Try another search or browse a different category.
      </p>
      <button
        onClick={onClearFilters}
        className="mt-6 rounded-full bg-[#201A16] px-6 py-3 text-sm font-semibold text-[#FBF6EC] transition-colors hover:bg-[#3A312A]"
      >
        Clear Filters
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------
 * Promotional banner
 * ---------------------------------------------------------------------- */

function PromoBanner() {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 sm:pt-28">
      <div className="relative overflow-hidden rounded-[2rem] bg-[#201A16] sm:rounded-[2.5rem]">
        <div className="relative z-10 grid grid-cols-1 items-center gap-8 px-6 py-14 sm:px-12 sm:py-16 lg:grid-cols-2 lg:px-16">
          <div className="max-w-md">
            <SectionLabel>
              <span className="text-[#D8A13A]">Offers</span>
            </SectionLabel>
            <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-medium leading-tight text-[#FBF6EC] sm:text-4xl">
              Good food deserves good company.
            </h2>
            <p className="mt-4 text-[#FBF6EC]/70">
              Order your favourites and enjoy delicious food at your
              doorstep.
            </p>
            <a
              href="/#promo"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#FBF6EC] px-7 py-3.5 text-sm font-semibold text-[#201A16] transition-transform hover:-translate-y-0.5"
            >
              Explore Offers
              <Icon name="arrow" className="h-4 w-4" />
            </a>
          </div>

          <div className="relative mx-auto aspect-[16/11] w-full max-w-md overflow-hidden rounded-2xl lg:max-w-none">
            <img
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1000&auto=format&fit=crop"
              alt="A plated signature dish, ready to be served"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
 * Footer
 * ---------------------------------------------------------------------- */

function Footer() {
  const linkColumns = [
    { title: "Quick Links", links: ["Home", "Menu", "Offers", "About", "Contact"] },
    { title: "Customer", links: ["My Orders", "Wishlist", "Cart", "Login"] },
  ];

  return (
    <footer className="mt-24 border-t border-[#201A16]/8 bg-[#201A16] text-[#FBF6EC] sm:mt-32">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <span className="font-[family-name:var(--font-display)] text-xl font-medium italic">
              {/* Amaan&apos;s Kitchen changee*/} Al Barka Food
            </span>
            <p className="mt-3 max-w-xs text-sm text-[#FBF6EC]/60">
              Fresh food. Great taste. Delivered with care.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {(["instagram", "facebook", "twitter"] as const).map((icon) => (
                <a
                  key={icon}
                  href="#"
                  aria-label={icon}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FBF6EC]/15 transition-colors hover:border-[#D8A13A] hover:text-[#D8A13A]"
                >
                  <Icon name={icon} className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {linkColumns.map((column) => (
            <div key={column.title}>
              <h4 className="text-sm font-semibold uppercase tracking-wide text-[#FBF6EC]/50">
                {column.title}
              </h4>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-[#FBF6EC]/75 transition-colors hover:text-[#D8A13A]"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wide text-[#FBF6EC]/50">
              Contact
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-[#FBF6EC]/75">
              <li className="flex items-center gap-2.5">
                <Icon name="phone" className="h-4 w-4 text-[#D8A13A]" />
                +91 90441 04667
              </li>
              <li className="flex items-center gap-2.5">
                <Icon name="mail" className="h-4 w-4 text-[#D8A13A]" />
                beyondinfinity177@gmail.com
              </li>
              <li className="flex items-start gap-2.5">
                <Icon name="pin" className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#D8A13A]" />
                Purasofi Mubarakpur Azamgarh
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-[#FBF6EC]/10 pt-6 text-xs text-[#FBF6EC]/50 sm:flex-row">
          <span>© 2026 Al Barka Food. All rights reserved.</span>
          <span>Made and managed by Mohammad Amaan.</span>
        </div>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------------------
 * Cart drawer
 * ---------------------------------------------------------------------- */

function CartDrawer({
  open,
  onClose,
  cart,
  onIncrement,
  onDecrement,
  onRemove,
  subtotal,
}: {
  open: boolean;
  onClose: () => void;
  cart: {
    id: string;
    name: string;
    price: number;
    image: string | null;
    quantity: number;
    preparationTime: number;
  }[];
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRemove: (id: string) => void;
  subtotal: number;
}) {
  return (
    <>
      <div
        onClick={onClose}
        aria-hidden
        className={`fixed inset-0 z-[60] bg-[#201A16]/40 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        role="dialog"
        aria-label="Shopping cart"
        aria-hidden={!open}
        className={`fixed right-0 top-0 z-[70] flex h-full w-full max-w-sm flex-col bg-[#FBF6EC] shadow-2xl transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#201A16]/8 px-6 py-5">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-medium text-[#201A16]">
            Your Cart
          </h2>

          <button
            aria-label="Close cart"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#201A16] transition-colors hover:bg-[#201A16]/5"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#A6402A]">
                <Icon name="cart" className="h-6 w-6" />
              </span>

              <p className="mt-5 text-sm font-medium text-[#201A16]">
                Your cart is empty
              </p>

              <p className="mt-1 text-xs text-[#4A4038]">
                Add a dish from the menu to get started.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-5">
              {cart.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-white text-xs text-[#4A4038]">
                        No image
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-[#201A16]">
                        {item.name}
                      </p>

                      <button
                        aria-label={`Remove ${item.name} from cart`}
                        onClick={() => onRemove(item.id)}
                        className="text-[#4A4038] transition-colors hover:text-[#A6402A]"
                      >
                        <Icon
                          name="trash"
                          className="h-3.5 w-3.5"
                        />
                      </button>
                    </div>

                    <p className="mt-0.5 text-sm text-[#4A4038]">
  ₹{item.price}
</p>

                    <div className="mt-2 flex w-fit items-center gap-3 rounded-full border border-[#201A16]/10 px-1 py-1">
                      <button
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() =>
                          onDecrement(item.id)
                        }
                        className="flex h-6 w-6 items-center justify-center rounded-full text-[#201A16] transition-colors hover:bg-[#201A16]/5"
                      >
                        <Icon
                          name="minus"
                          className="h-3 w-3"
                        />
                      </button>

                      <span className="w-4 text-center text-xs font-semibold text-[#201A16]">
                        {item.quantity}
                      </span>

                      <button
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() =>
                          onIncrement(item.id)
                        }
                        className="flex h-6 w-6 items-center justify-center rounded-full text-[#201A16] transition-colors hover:bg-[#201A16]/5"
                      >
                        <Icon
                          name="plus"
                          className="h-3 w-3"
                        />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-[#201A16]/8 px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#4A4038]">
                Subtotal
              </span>

              <span className="font-[family-name:var(--font-display)] text-lg font-medium text-[#201A16]">
                ₹{subtotal.toFixed(0)}
              </span>
            </div>

            <Link
              href="/cart"
              onClick={onClose}
              className="mt-4 flex w-full items-center justify-center rounded-full bg-[#201A16] px-6 py-3.5 text-sm font-semibold text-[#FBF6EC] transition-colors hover:bg-[#3A312A]"
            >
              View Cart
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}

/* -------------------------------------------------------------------------
 * Page
 * ---------------------------------------------------------------------- */

function MenuPageContent() {
  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });
  
      setUser(null);
      setMobileMenuOpen(false);
  
      window.location.reload();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }
  const [categories, setCategories] = useState<
  { id: CategoryId; icon: IconName }[]
  >([
  { id: "All", icon: "sparkle" },
  ]);
  const [user, setUser] = useState<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string;
  } | null>(null);
  
  const [authLoading, setAuthLoading] = useState(true);
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [restaurantOpen, setRestaurantOpen] = useState(true);
const [restaurantLoading, setRestaurantLoading] = useState(true);
  const searchParams = useSearchParams();
const categoryFromUrl = searchParams.get("category");
  useEffect(() => {
    async function fetchMenu() {
      try {
        const [productsResponse, categoriesResponse] =
          await Promise.all([
            fetch("/api/products"),
            fetch("/api/categories"),
          ]);
  
        if (!productsResponse.ok || !categoriesResponse.ok) {
          throw new Error("Failed to fetch menu");
        }
  
        const productsData = await productsResponse.json();
        const categoriesData = await categoriesResponse.json();
  
        const formattedProducts: FoodItem[] =
          productsData.products.map((product: any) => ({
            id: product.id,
            name: product.name,
            category: product.category.name,
            description: product.description ?? "",
            price: product.price,
            servingSize: product.servingSize,
            image: product.image ?? "",
            rating: 4.8,
            isVeg: false,
          }));
  
        setFoodItems(formattedProducts);
  
        const databaseCategories = categoriesData.categories.map(
          (category: { name: string }) => {
            const categoryId = category.name;

return {
  id: categoryId,
  icon: categoryIcons[categoryId] || "sparkle",
};
          }
        );
  
        setCategories([
          { id: "All", icon: "sparkle" },
          ...databaseCategories,
        ]);
      } catch (err) {
        console.error(err);
        setError("Unable to load the menu.");
      } finally {
        setLoading(false);
      }
    }
  
    fetchMenu();
  }, []);
  useEffect(() => {
    async function fetchCurrentUser() {
      try {
        const response = await fetch("/api/auth/me");
  
        if (!response.ok) {
          return;
        }
  
        const data = await response.json();
  
        if (data.success && data.user) {
          setUser(data.user);
        }
      } catch (error) {
        console.error(
          "Failed to fetch current user:",
          error
        );
      } finally {
        setAuthLoading(false);
      }
    }
  
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    if (!categoryFromUrl) return;
  
    const matchingCategory = categories.find(
      (category) =>
        category.id.toLowerCase() === categoryFromUrl.toLowerCase()
    );
  
    if (matchingCategory) {
      setSelectedCategory(matchingCategory.id);
    }
  }, [categoryFromUrl, categories]);
  useEffect(() => {
    async function loadRestaurantStatus() {
      try {
        const response = await fetch("/api/restaurant", {
          cache: "no-store",
        });
  
        const data = await response.json();
  
        if (response.ok) {
          setRestaurantOpen(data.isOpen);
        }
      } catch (error) {
        console.error("Failed to load restaurant status:", error);
      } finally {
        setRestaurantLoading(false);
      }
    }
  
    loadRestaurantStatus();
  }, []);
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("recommended");
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());
  const {
    items: cart,
    itemCount: cartCount,
    subtotal,
    addToCart: addCartItem,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  
  const [cartOpen, setCartOpen] = useState(false);
  
  const addToCart = (item: FoodItem) => {
    if (!restaurantOpen) {
      return;
    }
    addCartItem({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      servingSize: item.servingSize,
      preparationTime: 15,
    });
  };
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const results = foodItems.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesSearch =
        query.length === 0 ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });

    const sorted = [...results];
    switch (sortOption) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }
    return sorted;
  }, [foodItems, selectedCategory, searchQuery, sortOption]);

  

  const toggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  

  
  

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF6EC]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#201A16]/20 border-t-[#A6402A]" />
          <p className="mt-4 text-sm text-[#4A4038]">
            Loading our menu...
          </p>
        </div>
      </main>
    );
  }
  
  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF6EC]">
        <div className="text-center">
          <p className="text-lg font-semibold">{error}</p>
  
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-full bg-[#201A16] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main
      className={`${display.variable} ${body.variable} min-h-screen bg-[#FBF6EC] font-[family-name:var(--font-body)] text-[#201A16]`}
    >
      <Header
  cartCount={cartCount}
  wishlistCount={wishlist.size}
  onCartClick={() => setCartOpen(true)}
  mobileMenuOpen={mobileMenuOpen}
  onToggleMobileMenu={() =>
    setMobileMenuOpen((value) => !value)
  }
  user={user}
  authLoading={authLoading}
  onLogout={handleLogout}
  />
  
        {!restaurantLoading && !restaurantOpen && (
          <div className="mx-auto max-w-7xl px-5 pt-6 sm:px-8">
            <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-gray-100 px-5 py-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-500">
                ×
              </div>
  
              <div>
                <p className="font-semibold text-gray-600">
                  Restaurant is currently closed
                </p>
  
                <p className="mt-0.5 text-sm text-gray-500">
                  We are not accepting orders right now. Please check back later.
                </p>
              </div>
            </div>
          </div>
        )}
  
        <MenuHero />

      <section className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-md">
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
          </div>
          <SortDropdown value={sortOption} onChange={setSortOption} />
        </div>

        <div className="mt-6">
        <CategoryNav
  categories={categories}
  selected={selectedCategory}
  onSelect={setSelectedCategory}
/>
        </div>

        <p className="mt-6 text-sm text-[#4A4038]">
          {filteredItems.length} {filteredItems.length === 1 ? "dish" : "dishes"} available
        </p>

        <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-10 pb-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.length === 0 ? (
            <EmptyState onClearFilters={clearFilters} />
          ) : (
            filteredItems.map((item) => (
              <FoodCard
                key={item.id}
                item={item}
                isWishlisted={wishlist.has(item.id)}
                onToggleWishlist={toggleWishlist}
                onAddToCart={addToCart}
                restaurantOpen={restaurantOpen}
              />
            ))
          )}
        </div>
      </section>

      <PromoBanner />
      <Footer />

      <CartDrawer
  open={cartOpen}
  onClose={() => setCartOpen(false)}
  cart={cart}
  onIncrement={(id) =>
    updateQuantity(
      id,
      cart.find((item) => item.id === id)!.quantity + 1
    )
  }
  onDecrement={(id) => {
    const item = cart.find(
      (item) => item.id === id
    );

    if (item) {
      updateQuantity(id, item.quantity - 1);
    }
  }}
  onRemove={removeFromCart}
  subtotal={subtotal}
/>
    </main>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#FBF6EC]">
          <div className="text-sm text-[#4A4038]">
            Loading menu...
          </div>
        </main>
      }
    >
      <MenuPageContent />
    </Suspense>
  );
}