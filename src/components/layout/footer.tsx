
import Link from "next/link";
import {
  ShoppingBasket,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
} from "lucide-react";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Login", href: "/login" },
  { label: "Register", href: "/register" },
];

const supportLinks = [
  { label: "My Account", href: "/profile" },
  { label: "Shopping Cart", href: "/cart" },
  { label: "My Orders", href: "/orders" },
  { label: "Contact Us", href: "/contact" },
];

export default function Footer() {
  return (
    <footer className="relative z-0 w-full min-w-0 shrink-0 overflow-x-clip bg-[#102F23] text-white">
      <div className="mx-auto w-full min-w-0 max-w-7xl px-4 pb-10 pt-14 sm:px-6 sm:pt-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {/* Brand Information */}
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D8F36A] text-green-950">
                <ShoppingBasket size={26} />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">
                  GreenBasket
                </h2>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-green-200">
                  FRESHNESS DELIVERED
                </p>
              </div>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-green-100/70">
              Your trusted online grocery marketplace. Shop fresh fruits,
              vegetables, and everyday essentials with convenience.
            </p>

            {/* Social Media */}
            <div className="mt-6 flex items-center gap-3">
              {/* Facebook */}
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-[#D8F36A] hover:text-green-950"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M13.5 21v-8.2h2.76l.41-3.2H13.5V7.56c0-.93.26-1.56 1.59-1.56h1.7V3.14c-.3-.04-1.34-.14-2.55-.14-2.52 0-4.24 1.54-4.24 4.37V9.6H7.15v3.2H10V21z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-[#D8F36A] hover:text-green-950"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle
                    cx="17.5"
                    cy="6.5"
                    r="1"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </a>

              {/* X */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-[#D8F36A] hover:text-green-950"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M18.901 1.153h3.68l-8.04 9.19 9.456 12.504h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.83L0 1.153h7.594l5.243 6.932zm-1.29 19.494h2.039L6.486 3.238H4.298z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold">Quick Links</h3>
            <div className="mt-5 flex flex-col gap-3">
              {quickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-2 text-sm text-green-100/70 transition hover:translate-x-1 hover:text-[#D8F36A]"
                >
                  <ArrowRight size={14} />
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Customer Support */}
          <div>
            <h3 className="text-lg font-bold">Customer Support</h3>
            <div className="mt-5 flex flex-col gap-3">
              {supportLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-2 text-sm text-green-100/70 transition hover:translate-x-1 hover:text-[#D8F36A]"
                >
                  <ArrowRight size={14} />
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-bold">Get In Touch</h3>

            <div className="mt-5 flex flex-col gap-5">
              <div className="flex items-start gap-3">
                <MapPin size={19} className="mt-1 shrink-0 text-[#D8F36A]" />
                <p className="text-sm leading-6 text-green-100/70">
                  Bangladesh
                  <br />
                  Delivering freshness to your doorstep.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Phone size={18} className="shrink-0 text-[#D8F36A]" />
                <a
                  href="tel:+8801000000000"
                  className="text-sm text-green-100/70 transition hover:text-[#D8F36A]"
                >
                  +880 1000-000000
                </a>
              </div>

              <div className="flex items-center gap-3">
                <Mail size={18} className="shrink-0 text-[#D8F36A]" />
                <a
                  href="mailto:support@greenbasket.com"
                  className="break-all text-sm text-green-100/70 transition hover:text-[#D8F36A]"
                >
                  support@greenbasket.com
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 text-center sm:flex-row sm:text-left">
          <p className="text-xs leading-6 text-green-100/60 sm:text-sm">
            © {new Date().getFullYear()} GreenBasket. All rights reserved.
          </p>

          <div className="flex flex-wrap justify-center gap-5 text-xs text-green-100/60 sm:text-sm">
            <Link href="/privacy" className="transition hover:text-[#D8F36A]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition hover:text-[#D8F36A]">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
