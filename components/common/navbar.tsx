"use client";

import { Montserrat } from "next/font/google";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import {
  HiOutlineArrowRightOnRectangle,
  HiOutlineBars3,
  HiOutlineChevronDown,
  HiOutlineMagnifyingGlass,
  HiOutlineShoppingBag,
  HiOutlineUser,
  HiOutlineXMark,
} from "react-icons/hi2";
import { collectionMenu } from "@/lib/catalog-paths";
import { useCart } from "@/context/cart-context";
import { getCustomerVerificationStatus, logoutCustomer } from "@/lib/customer-auth";
import { ShopNowButton } from "./button";
import dynamic from "next/dynamic";
import Searchbar from "./searchbar";

const LoginSignupModal = dynamic(() => import("./login&signup-modal"));
const VerifyNowModal = dynamic(() => import("./VerifyNowModal"));

const montserrat = Montserrat({
  weight: ["700", "800"],
  subsets: ["latin"],
});

type NavLink = {
  href?: string;
  label: string;
  children?: { title: string; items: { href: string; label: string }[] }[];
};

const skincareMenu = collectionMenu("skincare");
const makeupMenu = collectionMenu("makeup");
const haircareMenu = collectionMenu("haircare");

const bestSellersMenu: NonNullable<NavLink["children"]> = [
  {
    title: "Categories",
    items: [
      { href: "/makeup?flag=best-selling", label: "Makeup" },
      { href: "/skincare?flag=best-selling", label: "Skincare" },
      { href: "/haircare?flag=best-selling", label: "Haircare" },
    ],
  },
];

const newArrivalsMenu: NonNullable<NavLink["children"]> = [
  {
    title: "Categories",
    items: [
      { href: "/makeup?flag=new", label: "Makeup" },
      { href: "/skincare?flag=new", label: "Skincare" },
      { href: "/haircare?flag=new", label: "Haircare" },
    ],
  },
];

const offersMenu: NonNullable<NavLink["children"]> = [
  {
    title: "Categories",
    items: [
      { href: "/makeup?flag=offer", label: "Makeup" },
      { href: "/skincare?flag=offer", label: "Skincare" },
      { href: "/haircare?flag=offer", label: "Haircare" },
    ],
  },
];

const links: NavLink[] = [
  { href: "/", label: "Home" },
  {
    href: "/haircare",
    label: "Haircare",
    children: haircareMenu,
  },
  {
    label: "Best Sellers",
    children: bestSellersMenu,
  },
  {
    href: "/skincare",
    label: "Skincare",
    children: skincareMenu,
  },
  {
    href: "/makeup",
    label: "Makeup",
    children: makeupMenu,
  },
  {
    label: "New Arrivals",
    children: newArrivalsMenu,
  },
  {
    label: "Offers",
    children: offersMenu,
  },
  { href: "/faq", label: "FAQ" },
];

function CartIcon({ onClick }: { onClick?: () => void }) {
  const { itemCount, isHydrated } = useCart();
  const showCount = isHydrated && itemCount > 0;

  return (
    <Link
      href="/cart"
      onClick={onClick}
      aria-label={
        showCount ? `Shopping cart, ${itemCount} items` : "Shopping cart"
      }
      className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-transparent text-foreground transition-all duration-200 hover:border-primary hover:bg-primary/50 hover:text-accent"
    >
      <HiOutlineShoppingBag className="h-6 w-6 stroke-[1.4] transition-transform duration-200 group-hover:scale-105" />
      {showCount ? (
        <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      ) : null}
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const { data: session, status: sessionStatus } = useSession();
  const [verificationStatus, setVerificationStatus] = useState<{ userId: string; isVerified: boolean } | null>(null);
  const [verifyOpen, setVerifyOpen] = useState<boolean | null>(null);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const userId = session?.user.id;
  const needsVerification = sessionStatus === "authenticated" &&
    verificationStatus?.userId === userId && verificationStatus?.isVerified === false;
  const handleVerified = useCallback(() => {
    if (userId) setVerificationStatus({ userId, isVerified: true });
  }, [userId]);
  const closeVerification = useCallback(() => setVerifyOpen(false), []);

  useEffect(() => {
    window.addEventListener("zenlora:customer-verified", handleVerified);
    return () => window.removeEventListener("zenlora:customer-verified", handleVerified);
  }, [handleVerified]);

  useEffect(() => {
    if (sessionStatus !== "authenticated" || !userId) return;
    let cancelled = false;
    getCustomerVerificationStatus().then((result) => {
      if (!cancelled && result) setVerificationStatus({ userId, ...result });
    }).catch(() => {
      // Leave the verification option hidden until the account status is known.
    });
    return () => { cancelled = true; };
  }, [sessionStatus, userId]);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const handleOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !accountMenuRef.current?.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAccountMenuOpen(false);
    };
    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [accountMenuOpen]);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchPanelRef = useRef<HTMLDivElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  // Keep a pending verification challenge when the shopper closes and reopens the dialog.
  const [accountOpen, setAccountOpen] = useState<boolean | null>(null);
  const [expandedMobile, setExpandedMobile] = useState<string | null>(null);

  const closeMenu = () => {
    setOpen(false);
    setExpandedMobile(null);
  };

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (pathname !== "/" || !header) return;

    const rootStyle = document.documentElement.style;
    const updateHeight = () => {
      rootStyle.setProperty("--site-header-height", `${header.offsetHeight}px`);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header, { box: "border-box" });
    return () => {
      observer.disconnect();
      rootStyle.removeProperty("--site-header-height");
    };
  }, [pathname]);

  useEffect(() => {
    if (!searchOpen) return;

    function handleOutsideClick(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Node && !searchPanelRef.current?.contains(target) &&
          !searchButtonRef.current?.contains(target)) {
        setSearchOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    return () => document.removeEventListener("pointerdown", handleOutsideClick);
  }, [searchOpen]);

  return (
    <header ref={headerRef} className="relative z-40 border-b border-primary bg-white">
      <nav className="flex items-center justify-between gap-1 px-2 py-4 max-sm:pl-4 sm:gap-4 sm:px-8 md:px-16 lg:px-20">
        <Link
          href="/"
          onClick={closeMenu}
          className={`${montserrat.className} shrink-0 text-xl font-bold uppercase leading-none tracking-[0.25em] text-foreground md:text-2xl`}
        >
          ZenLora
        </Link>

        <ul className="hidden flex-1 flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs tracking-wide lg:flex xl:gap-x-6 xl:text-sm 2xl:gap-x-9">
          {links.map((link) => (
            <li key={link.label} className="relative group">
              {link.href ? (
                <Link
                  href={link.href}
                  className="whitespace-nowrap font-bold text-foreground/80 transition-colors hover:text-accent group-hover:text-accent"
                >
                  {link.label}
                </Link>
              ) : (
                <span className="cursor-default whitespace-nowrap font-bold text-foreground/80 transition-colors group-hover:text-accent">
                  {link.label}
                </span>
              )}

              {link.children ? (
                <div className="invisible absolute top-full left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 pt-4 opacity-0 transition duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="rounded-xl border border-primary bg-white p-6 shadow-lg">
                    <div
                      className="grid gap-x-10 gap-y-6"
                      style={{
                        gridTemplateColumns: `repeat(${link.children.length}, max-content)`,
                      }}
                    >
                      {link.children.map((group) => (
                        <div key={group.title}>
                          <p className="text-[11px] font-bold tracking-[0.15em] text-accent uppercase">
                            {group.title}
                          </p>
                          <ul className="mt-3 flex flex-col gap-2">
                            {group.items.map((item) => (
                              <li key={item.href}>
                                <Link
                                  href={item.href}
                                  className="text-[12px] leading-snug text-foreground/70 transition-colors hover:text-accent"
                                >
                                  {item.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center lg:gap-3">
          {sessionStatus === "authenticated" ? (
            <div ref={accountMenuRef} className="relative"
              onMouseEnter={() => setAccountMenuOpen(true)}
              onMouseLeave={() => setAccountMenuOpen(false)}
              onFocus={() => setAccountMenuOpen(true)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setAccountMenuOpen(false);
              }}>
              <form action={logoutCustomer}>
                <button
                  type="submit"
                  aria-label="Log out"
                  aria-expanded={needsVerification && accountMenuOpen}
                  aria-controls={needsVerification && accountMenuOpen ? "account-options" : undefined}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-transparent text-foreground transition-all duration-200 hover:border-primary hover:bg-primary/50 hover:text-accent"
                >
                  <HiOutlineArrowRightOnRectangle className="h-5 w-5" />
                </button>
              </form>
              {needsVerification && accountMenuOpen ? (
                <div id="account-options" className="absolute top-full right-0 z-50 w-44 pt-2">
                  <div className="rounded-xl border border-primary bg-white p-2 shadow-lg">
                    <button type="button" aria-haspopup="dialog" onClick={() => {
                      closeMenu();
                      setSearchOpen(false);
                      setAccountMenuOpen(false);
                      setVerifyOpen(true);
                    }} className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-accent hover:bg-primary/50">
                      Verify Now
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : sessionStatus === "unauthenticated" ? (
            <button
              type="button"
              onClick={() => {
                closeMenu();
                setSearchOpen(false);
                setAccountOpen(true);
              }}
              aria-label="Open login and sign-up"
              aria-haspopup="dialog"
              aria-expanded={accountOpen === true}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-transparent text-foreground transition-all duration-200 hover:border-primary hover:bg-primary/50 hover:text-accent"
            >
              <HiOutlineUser className="h-5 w-5" />
            </button>
          ) : (
            <span className="h-10 w-10" aria-hidden />
          )}
          <button
            type="button"
            ref={searchButtonRef}
            onClick={() => setSearchOpen((value) => !value)}
            aria-expanded={searchOpen}
            aria-label="Search products"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-transparent text-foreground transition-all duration-200 hover:border-primary hover:bg-primary/50 hover:text-accent"
          >
            <HiOutlineMagnifyingGlass className="h-5 w-5" />
          </button>
          <CartIcon onClick={closeMenu} />
          <div className="hidden lg:block">
            <ShopNowButton />
          </div>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-primary/60 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? (
              <HiOutlineXMark className="h-7 w-7" />
            ) : (
              <HiOutlineBars3 className="h-7 w-7" />
            )}
          </button>
        </div>
      </nav>

      {searchOpen ? (
        <div ref={searchPanelRef} className="absolute top-full left-1/2 z-50 w-[min(calc(100%-2rem),28rem)] -translate-x-1/2 border border-primary bg-white p-4 shadow-lg">
          <Searchbar showResults onResultSelect={() => setSearchOpen(false)} />
        </div>
      ) : null}

      {open ? (
        <div
          id="mobile-nav"
          className="max-h-[75vh] overflow-y-auto border-t border-primary px-8 py-5 md:px-16 lg:hidden"
        >
          <ul className="flex flex-col gap-4 text-sm tracking-wide">
            {links.map((link) => {
              const isExpanded = expandedMobile === link.label;

              return (
                <li key={link.label}>
                  {link.children ? (
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        {link.href ? (
                          <Link
                            href={link.href}
                            onClick={closeMenu}
                            className="font-bold text-foreground/80 transition-colors hover:text-accent"
                          >
                            {link.label}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedMobile(isExpanded ? null : link.label)
                            }
                            className="font-bold text-foreground/80 transition-colors hover:text-accent"
                            aria-expanded={isExpanded}
                          >
                            {link.label}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedMobile(isExpanded ? null : link.label)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-primary/60"
                          aria-expanded={isExpanded}
                          aria-label={`${isExpanded ? "Hide" : "Show"} ${link.label} options`}
                        >
                          <HiOutlineChevronDown
                            className={`h-5 w-5 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                          />
                        </button>
                      </div>

                      {isExpanded ? (
                        <div className="mt-3 space-y-4 border-l border-primary pl-4">
                          {link.children.map((group) => (
                            <div key={group.title}>
                              <p className="text-[11px] font-bold tracking-[0.15em] text-accent uppercase">
                                {group.title}
                              </p>
                              <ul className="mt-2 flex flex-col gap-2">
                                {group.items.map((item) => (
                                  <li key={item.href}>
                                    <Link
                            href={item.href}
                                      onClick={closeMenu}
                                      className="block text-[13px] text-foreground/70 transition-colors hover:text-accent"
                                    >
                                      {item.label}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : link.href ? (
                    <Link
                      href={link.href}
                      onClick={closeMenu}
                      className="block font-bold text-foreground/80 transition-colors hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <span className="block font-bold text-foreground/80">
                      {link.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="pt-5">
            <ShopNowButton onClick={closeMenu} />
          </div>
        </div>
      ) : null}

      {verifyOpen !== null && sessionStatus === "authenticated" && (
        <VerifyNowModal key={userId} open={verifyOpen} onClose={closeVerification} onVerified={handleVerified} />
      )}

      {accountOpen !== null && (
        <LoginSignupModal
          open={accountOpen}
          onClose={() => setAccountOpen(false)}
          redirectTo={pathname === "/cart" ? "/cart" : undefined}
        />
      )}
    </header>
  );
}
