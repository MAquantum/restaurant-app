"use client";

/**
 * Amaan's Kitchen — Homepage
 * -------------------------------------------------------------------------
 * Frontend-only, database-ready homepage for a multi-cuisine food ordering
 * site. All content (status, categories, dishes, reviews) lives in typed
 * sample arrays below the imports — swap these for Prisma/PostgreSQL
 * queries later without touching the JSX.
 *
 * Notes for later integration:
 * - Images use plain <img> tags pointing at Unsplash placeholder URLs so
 *   this drops into any Next.js project with zero next.config changes.
 *   When you're ready, swap to next/image and add the relevant domains
 *   (e.g. "images.unsplash.com") to images.remotePatterns.
 * - Cart count, "Open Now" status, and favourites are static placeholders —
 *   wire them to real state/DB values later.
 */
import Link from "next/link";
import { Fraunces, Inter } from "next/font/google";
import { useEffect, useState, type ReactNode } from "react";
import { useCart } from "@/context/CartContext";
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
 * Types & sample data — replace with data fetched from PostgreSQL/Prisma.
 * ---------------------------------------------------------------------- */

type Category = {
  id: string;
  name: string;
  image: string;
};

type FoodItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  servingSize: string | null;
  image: string;
  rating: number;
  isVeg: boolean;
  tag?: string;
};

type Review = {
  id: string;
  name: string;
  quote: string;
  rating: number;
  avatar: string;
};

type FeatureItem = {
  id: string;
  title: string;
  description: string;
  icon: "leaf" | "truck" | "cash" | "shield";
};





const reviews: Review[] = [
  {
    id: "1",
    name: "Mohd Amaan",
    quote:
      "Absolutely loved the food. The burger was fresh and delivery was surprisingly fast.",
    rating: 5,
    avatar: "https://res.cloudinary.com/exg7tsed/image/upload/f_auto,q_auto/WhatsApp_Image_2026-08-30_at_2.40.41_AM",
  },
  {
    id: "2",
    name: "Taimiyah",
    quote:
      "The grilled Chicken tastes Amazing. Everything arrives hot.",
    rating: 5,
    avatar: "https://res.cloudinary.com/exg7tsed/image/upload/f_auto,q_auto/WhatsApp_Image_2026-08-30_at_2.45.04_AM",
  },
  {
    id: "3",
    name: "Sharique",
    quote:
      "My go-to for late-night orders. Consistent quality every single time.",
    rating: 4,
    avatar: "https://res.cloudinary.com/exg7tsed/image/upload/f_auto,q_auto/WhatsApp_Image_2026-08-30_at_2.47.28_AM",
  },
];

const features: FeatureItem[] = [
  {
    id: "1",
    title: "Fresh Ingredients",
    description: "Quality ingredients prepared fresh for every order.",
    icon: "leaf",
  },
  {
    id: "2",
    title: "Fast Delivery",
    description: "Quick and reliable delivery to your doorstep.",
    icon: "truck",
  },
  {
    id: "3",
    title: "Cash on Delivery",
    description: "Order online and pay when your food arrives.",
    icon: "cash",
  },
  {
    id: "4",
    title: "Quality You Can Trust",
    description: "Made with care and served with consistency.",
    icon: "shield",
  },
];

/* -------------------------------------------------------------------------
 * Icons — small inline SVGs so no icon-library dependency is required.
 * ---------------------------------------------------------------------- */

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name:
    | "search"
    | "cart"
    | "menu"
    | "close"
    | "star"
    | "heart"
    | "heart-filled"
    | "leaf"
    | "truck"
    | "cash"
    | "shield"
    | "clock"
    | "phone"
    | "mail"
    | "pin"
    | "user"
    | "instagram"
    | "facebook"
    | "twitter"
    | "arrow";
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
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="none"
        >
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
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="none"
        >
          <path d="M12 20s-7-4.6-9.5-9C.7 7.4 2.3 4 5.7 4c1.9 0 3.4 1 4.3 2.4C11 5 12.4 4 14.3 4c3.4 0 5 3.4 3.2 7-2.5 4.4-9.5 9-9.5 9z" />
        </svg>
      );
    case "leaf":
      return (
        <svg {...common}>
          <path d="M5 21c9 0 14-5 14-14V4h-3C7 4 5 12 5 21z" />
          <path d="M5 21c3-6 6-9 12-12" />
        </svg>
      );
    case "truck":
      return (
        <svg {...common}>
          <path d="M2 7h11v9H2z" />
          <path d="M13 10h4l3 3v3h-7z" />
          <circle cx="6" cy="18" r="1.6" />
          <circle cx="16.5" cy="18" r="1.6" />
        </svg>
      );
    case "cash":
      return (
        <svg {...common}>
          <rect x="2.5" y="6" width="19" height="12" rx="2" />
          <circle cx="12" cy="12" r="2.8" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 3l7 3v6c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6z" />
          <path d="m9.2 12 1.9 1.9L15 10" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 1.8" />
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
    case "user":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M4.5 20c1.4-3.7 4.4-5.5 7.5-5.5s6.1 1.8 7.5 5.5" />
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

/** Signature element: a receipt/ticket-style tag with a torn bottom edge,
 * used for prices — a nod to a kitchen order ticket. */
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

function StarRating({
  rating,
  className = "h-3.5 w-3.5",
}: {
  rating: number;
  className?: string;
}) {
  return (
    <span className="inline-flex items-center gap-1 text-[#D8A13A]">
      <Icon name="star" className={className} />
      <span className="text-sm font-semibold text-[#201A16]">{rating}</span>
    </span>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A6402A]">
      {children}
    </span>
  );
}

/* -------------------------------------------------------------------------
 * Navbar
 * ---------------------------------------------------------------------- */
function Navbar() {
  const { itemCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string;
  } | null>(null);

  const [authLoading, setAuthLoading] = useState(true);

  

  const links = [
    { label: "Home", href: "#home" },
    { label: "Menu", href: "menu" },
    { label: "About", href: "#why-us" },
    { label: "Contact", href: "#footer" },
  ];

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
        console.error("Failed to fetch current user:", error);
      } finally {
        setAuthLoading(false);
      }
    }

    fetchCurrentUser();
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      setUser(null);
      setMobileOpen(false);
      window.location.reload();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#201A16]/5 bg-[#FBF6EC]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">

        {/* Logo */}
        <a href="#home" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#201A16] font-[family-name:var(--font-display)] text-base italic text-[#FBF6EC]">
            A
          </span>

          <span className="font-[family-name:var(--font-display)] text-lg font-medium tracking-tight text-[#201A16] sm:text-xl">
            {/* Amaan&apos;s Kitchen */}Al Barka Food
          </span>
        </a>

        {/* Desktop Navigation */}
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

        {/* Right side */}
        <div className="flex items-center gap-2 sm:gap-3">

          {/* Search */}
          

          {/* Cart */}
          <Link
  href="/cart"
  aria-label="Cart"
  className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#201A16] transition-colors hover:bg-[#201A16]/5"
>
  <Icon name="cart" />

  {itemCount > 0 && (
    <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#A6402A] px-1 text-[10px] font-semibold text-[#FBF6EC]">
      {itemCount}
    </span>
  )}
</Link>

          {/* Desktop Authentication */}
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
                    <Icon name="user" className="h-4 w-4" />

                    <span>
                      Hi, {user.name.split(" ")[0]}
                    </span>
                  </Link>

                  <button
                    onClick={handleLogout}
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
                  <Icon name="user" className="h-4 w-4" />
                  Login
                </Link>
              )}
            </>
          )}

          {/* Mobile menu button */}
          <button
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#201A16] transition-colors hover:bg-[#201A16]/5 md:hidden"
          >
            <Icon name={mobileOpen ? "close" : "menu"} />
          </button>

        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-[#201A16]/5 bg-[#FBF6EC] px-5 pb-6 pt-2 md:hidden">

          <nav className="flex flex-col gap-1">

            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-2 py-2.5 text-[15px] font-medium text-[#201A16] transition-colors hover:bg-[#201A16]/5"
              >
                {link.label}
              </a>
            ))}

            {!authLoading && (
              <>
                {user ? (
                  <>
                    <Link
                      href={
                        user.role === "ADMIN"
                          ? "/admin"
                          : user.role === "RIDER"
                          ? "/rider"
                          : "/profile"
                      }
                      onClick={() => setMobileOpen(false)}
                      className="mt-2 flex items-center justify-center gap-2 rounded-full border border-[#201A16]/10 bg-white px-4 py-2.5 text-sm font-medium text-[#201A16]"
                    >
                      <Icon name="user" className="h-4 w-4" />
                      Hi, {user.name.split(" ")[0]}
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="mt-2 flex items-center justify-center rounded-full bg-[#201A16] px-4 py-2.5 text-sm font-medium text-[#FBF6EC]"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="mt-2 flex items-center justify-center gap-2 rounded-full bg-[#201A16] px-4 py-2.5 text-sm font-medium text-[#FBF6EC]"
                  >
                    <Icon name="user" className="h-4 w-4" />
                    Login
                  </Link>
                )}
              </>
            )}

          </nav>
        </div>
      )}
    </header>
    
    
  );
}

/* -------------------------------------------------------------------------
 * Hero
 * ---------------------------------------------------------------------- */

function Hero() {
  return (
    <section id="home" className="relative overflow-hidden bg-[#FBF6EC]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-8 lg:py-28">
        <div className="max-w-xl">
          <SectionLabel>Fresh • Authentic • Delicious</SectionLabel>

          <h1 className="mt-5 font-[family-name:var(--font-display)] text-[2.75rem] font-medium leading-[1.05] tracking-tight text-[#201A16] sm:text-6xl lg:text-[4rem]">
            Good food.
            <br />
            <span className="italic text-[#A6402A]">Good mood.</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-[#4A4038] sm:text-lg">
            Freshly prepared meals, crafted with quality ingredients and
            delivered straight to your doorstep.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="menu"
              className="rounded-full bg-[#201A16] px-7 py-3.5 text-sm font-semibold text-[#FBF6EC] transition-transform hover:-translate-y-0.5 hover:bg-[#3A312A]"
            >
              Explore Menu
            </a>
            <a
              href="#promo"
              className="inline-flex items-center gap-2 rounded-full border border-[#201A16]/15 px-7 py-3.5 text-sm font-semibold text-[#201A16] transition-colors hover:border-[#201A16]/30 hover:bg-[#201A16]/5"
            >
              View Offers
              <Icon name="arrow" className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div
            aria-hidden
            className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-[#D8A13A]/15 sm:-inset-10"
          />
          <div
            aria-hidden
            className="absolute -right-4 top-8 -z-10 h-24 w-24 rounded-full border border-[#A6402A]/25 sm:h-32 sm:w-32"
          />

          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] shadow-[0_30px_60px_-25px_rgba(32,26,22,0.35)] sm:rounded-[2.5rem]">
            <img
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1000&auto=format&fit=crop"
              alt="Signature dish from Al Barka Food"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="absolute -bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-2xl bg-white px-5 py-3.5 shadow-[0_20px_40px_-20px_rgba(32,26,22,0.4)] sm:-left-6 sm:bottom-8 sm:translate-x-0">
            <div className="flex items-center gap-1 text-[#D8A13A]">
              <Icon name="star" className="h-4 w-4" />
              <span className="text-sm font-semibold text-[#201A16]">
                4.8/5
              </span>
            </div>
            <div className="h-8 w-px bg-[#201A16]/10" />
            <span className="whitespace-nowrap text-xs font-medium text-[#4A4038]">
              500+ happy customers
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
 * Restaurant status strip
 * ---------------------------------------------------------------------- */

function RestaurantStatusBar({
  restaurantStatus,
}: {
  restaurantStatus: {
    isOpen: boolean;
    hours: string;
    deliveryTime: string;
    paymentNote: string;
  };
}) {
  const items = [
    {
      icon: "clock" as const,
      primary: restaurantStatus.isOpen ? "Open Now" : "Closed",
      secondary: restaurantStatus.hours,
      dot: true,
    },
    {
      icon: "truck" as const,
      primary: "Delivery Time",
      secondary: restaurantStatus.deliveryTime,
    },
    {
      icon: "cash" as const,
      primary: "Payment",
      secondary: restaurantStatus.paymentNote,
    },
  ];

  return (
    <section className="mx-auto mt-6 max-w-7xl px-5 sm:px-8 sm:mt-8">
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#201A16]/8 bg-white p-4 shadow-[0_20px_45px_-30px_rgba(32,26,22,0.5)] sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-[#201A16]/8 sm:p-5">
        {items.map((item, i) => (
          <div
            key={item.primary}
            className={`flex items-center gap-3 px-1 ${i > 0 ? "sm:pl-6" : ""}`}
          >
            <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#FBF6EC] text-[#A6402A]">
              <Icon name={item.icon} className="h-[18px] w-[18px]" />
            </span>
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-[#201A16]">
                {item.dot && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#5C6B4C]" />
                )}
                {item.primary}
              </p>
              <p className="text-xs text-[#4A4038]">{item.secondary}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
 * Categories
 * ---------------------------------------------------------------------- */

function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
  href={`/menu?category=${encodeURIComponent(category.name)}`}
  className="group flex flex-shrink-0 flex-col items-center gap-3 rounded-2xl p-3 transition-colors hover:bg-white sm:flex-shrink"
>
      <div className="relative h-20 w-20 overflow-hidden rounded-full ring-1 ring-[#201A16]/8 sm:h-24 sm:w-24">
        <img
          src={category.image}
          alt={category.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </div>
      <span className="text-sm font-medium text-[#201A16]">
        {category.name}
      </span>
    </Link>
  );
}

function Categories({ categories }: { categories: Category[] }) {
  return (
    <section id="menu" className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 sm:pt-28">
      <div className="text-center">
        <SectionLabel>Our Menu</SectionLabel>
        <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-medium text-[#201A16] sm:text-4xl">
          Explore Our Menu
        </h2>
      </div>

      <div className="mt-10 flex gap-2 overflow-x-auto pb-2 sm:mt-12 sm:grid sm:grid-cols-3 sm:gap-2 sm:overflow-visible lg:grid-cols-6">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
 * Popular dishes
 * ---------------------------------------------------------------------- */

function FoodCard({
  item,
  restaurantOpen,
}: {
  item: FoodItem;
  restaurantOpen: boolean;
}) {
  const [favourited, setFavourited] = useState(false);
  const { addToCart } = useCart();
  return (
    <article
  className={`group relative flex flex-col overflow-hidden rounded-3xl border border-[#201A16]/8 bg-white transition-all ${
    restaurantOpen
  ? "hover:shadow-[0_25px_50px_-30px_rgba(32,26,22,0.45)]"
  : "opacity-60"
  }`}
>
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {!restaurantOpen && (
  <div className="absolute inset-0 flex items-center justify-center bg-black/35">
    <span className="rounded-full bg-[#FBF6EC] px-4 py-2 text-sm font-semibold text-[#201A16] shadow-lg">
      Currently Closed
    </span>
  </div>
)}

        {item.tag && (
          <span className="absolute left-3 top-3 rounded-full bg-[#FBF6EC]/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#A6402A]">
            {item.tag}
          </span>
        )}

        <button
          aria-label="Save to favourites"
          onClick={() => setFavourited((v) => !v)}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#FBF6EC]/95 text-[#201A16] transition-colors hover:text-[#A6402A]"
        >
          <Icon
            name={favourited ? "heart-filled" : "heart"}
            className={`h-4 w-4 ${favourited ? "text-[#A6402A]" : ""}`}
          />
        </button>

        <div className="absolute bottom-0 right-4 translate-y-1/3">
        <TicketPrice
  price={item.price}
  servingSize={item.servingSize}
/>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              className={`mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-sm border ${
                item.isVeg
                  ? "border-[#5C6B4C]"
                  : "border-[#A6402A]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  item.isVeg ? "bg-[#5C6B4C]" : "bg-[#A6402A]"
                }`}
              />
            </span>
            <h3 className="font-[family-name:var(--font-display)] text-lg font-medium text-[#201A16]">
              {item.name}
            </h3>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[#4A4038]">
          {item.description}
        </p>

        <div className="mt-auto flex items-center justify-between pt-3">
          <StarRating rating={item.rating} />
          <button
  onClick={() =>
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      servingSize: item.servingSize,
      preparationTime: 15,
    })
  }
  disabled={!restaurantOpen}
  className="rounded-full bg-[#201A16] px-4 py-2 text-xs font-semibold text-[#FBF6EC] transition-colors hover:bg-[#A6402A] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 disabled:hover:bg-gray-300"
>
  {restaurantOpen ? "+ Add" : "Closed"}
</button>
        </div>
      </div>
    </article>
  );
}

function PopularDishes({
  foodItems,
  restaurantOpen,
}: {
  foodItems: FoodItem[];
  restaurantOpen: boolean;
}) {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-24 sm:px-8 sm:pt-32">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <SectionLabel>Fan Favourites</SectionLabel>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-medium text-[#201A16] sm:text-4xl">
            Customer Favourites
          </h2>
          <p className="mt-3 max-w-md text-[#4A4038]">
            Some of the dishes our customers keep coming back for.
          </p>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 sm:mt-12 lg:grid-cols-3">
        {foodItems.map((item) => (
          <FoodCard
          key={item.id}
          item={item}
          restaurantOpen={restaurantOpen}
        />
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
 * Promotional banner
 * ---------------------------------------------------------------------- */

function PromoBanner() {
  return (
    <section id="promo" className="mx-auto max-w-7xl px-5 pt-24 sm:px-8 sm:pt-32">
      <div className="relative overflow-hidden rounded-[2rem] bg-[#201A16] sm:rounded-[2.5rem]">
        <div className="relative z-10 grid grid-cols-1 items-center gap-8 px-6 py-14 sm:px-12 sm:py-16 lg:grid-cols-2 lg:px-16">
          <div className="max-w-md">
            <SectionLabel>
              <span className="text-[#D8A13A]">Limited-Time Offer</span>
            </SectionLabel>
            <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-medium leading-tight text-[#FBF6EC] sm:text-4xl">
              Craving something delicious?
            </h2>
            <p className="mt-4 text-[#FBF6EC]/70">
              Order now and enjoy your favourite meals at your doorstep.
            </p>
            <a
              href="menu"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#FBF6EC] px-7 py-3.5 text-sm font-semibold text-[#201A16] transition-transform hover:-translate-y-0.5"
            >
              Order Now
              <Icon name="arrow" className="h-4 w-4" />
            </a>
          </div>

          <div className="relative mx-auto aspect-[16/11] w-full max-w-md overflow-hidden rounded-2xl lg:max-w-none">
            <img
              src="https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1000&auto=format&fit=crop"
              alt="A spread of freshly prepared dishes"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
 * Why choose us
 * ---------------------------------------------------------------------- */

function FeatureCard({ feature }: { feature: FeatureItem }) {
  return (
    <div className="rounded-2xl border border-[#201A16]/8 bg-white p-6 transition-colors hover:border-[#A6402A]/30">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FBF6EC] text-[#A6402A]">
        <Icon name={feature.icon} className="h-5 w-5" />
      </span>
      <h3 className="mt-5 font-[family-name:var(--font-display)] text-lg font-medium text-[#201A16]">
        {feature.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-[#4A4038]">
        {feature.description}
      </p>
    </div>
  );
}

function WhyChooseUs() {
  return (
    <section id="why-us" className="mx-auto max-w-7xl px-5 pt-24 sm:px-8 sm:pt-32">
      <div className="text-center">
        <SectionLabel>Why Choose Us</SectionLabel>
        <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-medium text-[#201A16] sm:text-4xl">
          Made for people who care about food
        </h2>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <FeatureCard key={feature.id} feature={feature} />
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
 * Testimonials
 * ---------------------------------------------------------------------- */

function ReviewCard({ review }: { review: Review }) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-[#201A16]/8 bg-white p-6">
      <div className="flex items-center gap-1 text-[#D8A13A]">
        {Array.from({ length: 5 }).map((_, i) => (
          <Icon
            key={i}
            name="star"
            className={`h-3.5 w-3.5 ${
              i < review.rating ? "text-[#D8A13A]" : "text-[#201A16]/10"
            }`}
          />
        ))}
      </div>

      <p className="mt-4 flex-1 text-[15px] leading-relaxed text-[#3A312A]">
        &ldquo;{review.quote}&rdquo;
      </p>

      <div className="mt-6 flex items-center gap-3">
        <img
          src={review.avatar}
          alt={review.name}
          className="h-10 w-10 rounded-full object-cover"
        />
        <span className="text-sm font-semibold text-[#201A16]">
          {review.name}
        </span>
      </div>
    </div>
  );
}

function Testimonials() {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-24 sm:px-8 sm:pt-32">
      <div className="text-center">
        <SectionLabel>Testimonials</SectionLabel>
        <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-medium text-[#201A16] sm:text-4xl">
          What our customers say
        </h2>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-3">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
 * Final CTA
 * ---------------------------------------------------------------------- */

function FinalCTA() {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-24 sm:px-8 sm:pt-32">
      <div className="rounded-[2rem] bg-[#FBF6EC] px-6 py-16 text-center ring-1 ring-[#201A16]/8 sm:rounded-[2.5rem] sm:px-12 sm:py-20">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-medium text-[#201A16] sm:text-5xl">
          Ready to order?
        </h2>
        <p className="mx-auto mt-4 max-w-md text-[#4A4038]">
          Your next favourite meal is just a few clicks away.
        </p>
        <a
          href="menu"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#201A16] px-8 py-3.5 text-sm font-semibold text-[#FBF6EC] transition-transform hover:-translate-y-0.5 hover:bg-[#3A312A]"
        >
          Browse Menu
          <Icon name="arrow" className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
 * Footer
 * ---------------------------------------------------------------------- */

function Footer() {
  const linkColumns = [
    {
      title: "Quick Links",
      links: ["Home", "Menu", "About", "Contact"],
    },
    {
      title: "Customer",
      links: ["My Orders", "Cart", "Login"],
    },
  ];

  return (
    <footer id="footer" className="mt-24 border-t border-[#201A16]/8 bg-[#201A16] text-[#FBF6EC] sm:mt-32">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <span className="font-[family-name:var(--font-display)] text-xl font-medium italic">
            Al Barka Food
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
        <div className="mt-10 border-t border-[#FBF6EC]/10 pt-8">
  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#D8A13A]">
    Staff
  </p>

  <div className="mt-4 flex flex-wrap gap-3">
    <Link
      href="/admin/login"
      className="rounded-full border border-[#FBF6EC]/15 px-4 py-2 text-xs font-medium text-[#FBF6EC]/70 transition hover:border-[#D8A13A] hover:text-[#D8A13A]"
    >
      Admin Login
    </Link>

    <Link
      href="/rider/login"
      className="rounded-full border border-[#FBF6EC]/15 px-4 py-2 text-xs font-medium text-[#FBF6EC]/70 transition hover:border-[#D8A13A] hover:text-[#D8A13A]"
    >
      Rider Login
    </Link>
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
 * Page
 * ---------------------------------------------------------------------- */
function formatRestaurantTime(time: string) {
  const [hourString, minuteString] = time.split(":");

  const hour = Number(hourString);
  const minute = Number(minuteString);

  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;

  return `${displayHour}:${minute.toString().padStart(2, "0")} ${period}`;
}

export default function Home() {

  const [categories, setCategories] = useState<Category[]>([]);
  const [restaurantStatus, setRestaurantStatus] = useState({
    isOpen: true,
    hours: "10:00 AM – 11:00 PM",
    deliveryTime: "30–45 min delivery",
    paymentNote: "Cash on Delivery",
  });
  useEffect(() => {
    async function loadRestaurantStatus() {
      try {
        const response = await fetch("/api/restaurant", {
          cache: "no-store",
        });
  
        const data = await response.json();
  
        if (response.ok) {
          setRestaurantStatus((previous) => ({
            ...previous,
            isOpen: data.isOpen,
            hours: `${formatRestaurantTime(data.openingTime)} – ${formatRestaurantTime(
              data.closingTime
            )}`,
          }));
        }
      } catch (error) {
        console.error("Failed to load restaurant status:", error);
      }
    }
  
    loadRestaurantStatus();
  }, []);

useEffect(() => {
  async function fetchCategories() {
    try {
      const response = await fetch("/api/categories");

      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }

      const data = await response.json();

      const fallbackImages: Record<string, string> = {
        Pizza:
          "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=800&auto=format&fit=crop",
        Burgers:
          "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=800&auto=format&fit=crop",
        Biryani:
          "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?q=80&w=800&auto=format&fit=crop",
        Chinese:
          "https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=800&auto=format&fit=crop",
        Drinks:
          "https://images.unsplash.com/photo-1553530666-ba11a90bb0ae?q=80&w=800&auto=format&fit=crop",
        Desserts:
          "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?q=80&w=800&auto=format&fit=crop",
      };

      const formattedCategories: Category[] =
        data.categories.map((category: { id: string; name: string; image: string | null }) => ({
          id: category.id,
          name: category.name,
          image: category.image ?? fallbackImages[category.name],
        }));

      setCategories(formattedCategories);
    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  }

  fetchCategories();
}, []);




  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch("/api/products");

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        const products: FoodItem[] = data.products
          .slice(0, 6)
          .map((product: any) => ({
            id: product.id,
            name: product.name,
            description: product.description ?? "",
            price: product.price,
            servingSize: product.servingSize,
            image: product.image ?? "",
            rating: 4.8,
            isVeg: false,
          }));

        setFoodItems(products);
      } catch (error) {
        console.error("Failed to load homepage products:", error);
      }
    }

    fetchProducts();
  }, []);

  return (
    <main
      className={`${display.variable} ${body.variable} min-h-screen bg-[#FBF6EC] font-[family-name:var(--font-body)] text-[#201A16]`}
    >
      <Navbar />
      {!restaurantStatus.isOpen && (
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
      <Hero />
      <RestaurantStatusBar restaurantStatus={restaurantStatus} />
      <Categories categories={categories}/>
      <PopularDishes
  foodItems={foodItems}
  restaurantOpen={restaurantStatus.isOpen}
/>
      <PromoBanner />
      <WhyChooseUs />
      <Testimonials />
      <FinalCTA />
      <Footer />
    </main>
  );
}