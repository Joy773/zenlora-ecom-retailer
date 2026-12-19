import { Montserrat } from "next/font/google";
import Link from "next/link";
import { FaFacebookF, FaInstagram } from "react-icons/fa6";

const montserrat = Montserrat({
  weight: ["700", "800"],
  subsets: ["latin"],
});

const shopLinks = [
  { href: "/skincare", label: "Skincare" },
  { href: "/makeup", label: "Makeup" },
  { href: "/haircare", label: "Haircare" },
  { href: "/skincare", label: "Bath & Body" },
  { href: "/makeup", label: "Beauty Accessories" },
];

const helpLinks = [
  { href: "/about", label: "About Us" },
  { href: "/faq", label: "FAQ" },
  { href: "/Contact", label: "Contact" },
  { href: "/cart", label: "Cart" },
  { href: "/skincare", label: "Shop All" },
  { href: "/Privacy-Policy", label: "Privacy & Policy" },
  { href: "/Refund-Exchange", label: "Refund & Exchange" },
  { href: "/Terms-Conditions", label: "Terms & Conditions" },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-primary bg-primary/40">
      <div className="grid gap-10 px-8 py-14 md:grid-cols-2 md:px-16 lg:grid-cols-4 lg:gap-12 lg:px-20 lg:py-16">
        <div className="md:col-span-2 lg:col-span-1">
          <Link
            href="/"
            className={`${montserrat.className} text-2xl font-bold uppercase leading-none tracking-[0.25em] text-foreground`}
          >
            ZenLora
          </Link>
          <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-foreground/70">
            Thoughtful skincare and beauty for calm, balanced routines
            curated for Bangladesh.
          </p>
          <div className="mt-5 flex items-center gap-3">
            <Link
              href="https://www.facebook.com/Zenlora321"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit Zenlora on Facebook"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-foreground/20 text-foreground transition-colors hover:border-accent hover:bg-accent hover:text-white"
            >
              <FaFacebookF className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="https://www.instagram.com/zenlora9"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit Zenlora on Instagram"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-foreground/20 text-foreground transition-colors hover:border-accent hover:bg-accent hover:text-white"
            >
              <FaInstagram className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 md:contents">
          <div>
            <p className="text-[13px] font-bold tracking-wide text-foreground">
              Shop
            </p>
            <ul className="mt-4 flex flex-col gap-3 text-[13px]">
              {shopLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-foreground/70 transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[13px] font-bold tracking-wide text-foreground">
              Help
            </p>
            <ul className="mt-4 flex flex-col gap-3 text-[13px]">
              {helpLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-foreground/70 transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          <p className="text-[13px] font-bold tracking-wide text-foreground">
            Support
          </p>
          <div className="mt-4 flex flex-col gap-3 text-[13px] text-foreground/70">
            <a
              href="mailto:zenlorabd@gmail.com"
              className="transition-colors hover:text-accent"
            >
              zenlorabd@gmail.com
            </a>
            <a
              href="tel:+8801355333681"
              className="transition-colors hover:text-accent"
            >
              Call us: +880 1355 333 681
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-primary px-8 py-4 md:px-16 lg:px-20">
        <p className="text-xs text-foreground/60">
          © 2026 Zenlora. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
