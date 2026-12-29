
"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  ShoppingBasket,
  ShoppingCart,
  Menu,
  X,
  UserRound,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Settings,
   Heart,
} from "lucide-react";
import { toast } from "sonner";
import { getCartStorageKey } from "@/lib/cart";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "AI Assistant", href: "/ai-assistant" },
];

interface NavbarUser {
  name: string;
  email?: string;
  role: string;
  avatar?: string;
  profileImage?: string;
}

export default function Navbar() {
  const router = useRouter();
   const pathname = usePathname();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [user, setUser] = useState<NavbarUser | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  useEffect(() => {
  const syncNavbar = async () => {
    const savedUser = localStorage.getItem("greenbasket-user");
    const token = localStorage.getItem("greenbasket-token");

    let currentUser: NavbarUser | null = null;

    if (savedUser) {
      try {
        currentUser = JSON.parse(savedUser);
        setUser(currentUser);
      } catch {
        localStorage.removeItem("greenbasket-user");
        setUser(null);
      }
    } else {
      setUser(null);
    }

    // Cart Count
    const savedCart = localStorage.getItem(getCartStorageKey());

    if (savedCart) {
      try {
        const cart = JSON.parse(savedCart);

        setCartCount(
          Array.isArray(cart)
            ? cart.reduce(
                (total: number, item: { quantity?: number }) =>
                  total + (item.quantity || 0),
                0
              )
            : 0
        );
      } catch {
        setCartCount(0);
      }
    } else {
      setCartCount(0);
    }

    // Wishlist Count
    if (currentUser?.role === "customer" && token) {
      try {
        const response = await fetch(`${API_URL}/wishlist`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setWishlistCount(
            Array.isArray(data.products) ? data.products.length : 0
          );
        } else {
          setWishlistCount(0);
        }
      } catch (error) {
        console.error("Wishlist count error:", error);
        setWishlistCount(0);
      }
    } else {
      setWishlistCount(0);
    }
  };

  syncNavbar();

  window.addEventListener("storage", syncNavbar);
  window.addEventListener("greenbasket-update", syncNavbar);

  return () => {
    window.removeEventListener("storage", syncNavbar);
    window.removeEventListener("greenbasket-update", syncNavbar);
  };
}, [pathname]);

  const handleLogout = () => {
  localStorage.removeItem("greenbasket-token");
  localStorage.removeItem("greenbasket-user");

  setUser(null);
  setCartCount(0);
  setWishlistCount(0);
  setIsProfileOpen(false);
  setIsMenuOpen(false);

  window.dispatchEvent(new Event("greenbasket-update"));

  toast.success("Logged out successfully!");
  router.push("/login");
  router.refresh();
};
  const getDashboardLink = () => {
    switch (user?.role) {
      case "admin":
        return "/dashboard/admin";
      case "store_manager":
        return "/dashboard/manager";
      case "customer":
        return "/dashboard/customer";
      default:
        return "/dashboard";
    }
  };

  const profileImage = user?.avatar || user?.profileImage;
  const initial = user?.name?.charAt(0).toUpperCase() || "U";

  const cartLink = (
    <Link
      href="/cart"
      className="relative rounded-full p-2 text-gray-700 transition-colors hover:bg-green-50 hover:text-green-700"
      aria-label="Shopping cart"
    >
      <ShoppingCart size={22} />
      {cartCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-xs font-bold text-white">
          {cartCount}
        </span>
      )}
    </Link>
  );

  const avatar = (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-green-100 bg-green-100 text-sm font-bold text-green-800">
      {profileImage ? (
        <img
          src={profileImage}
          alt="Profile"
          className="h-full w-full object-cover"
        />
      ) : (
        initial
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-green-100 bg-white/95 shadow-sm backdrop-blur-md">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-600 text-white">
            <ShoppingBasket size={25} strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-green-800 sm:text-2xl">
              GreenBasket
            </h1>
            <p className="text-[10px] font-medium tracking-widest text-gray-500">
              FRESHNESS DELIVERED
            </p>
          </div>
        </Link>

        <div className="hidden items-center gap-8 xl:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-gray-700 transition-colors hover:text-green-600"
            >
              {link.label}
            </Link>
          ))}
        </div>

       <div className="hidden items-center gap-4 xl:flex">
  {user?.role === "customer" && (
    <Link
  href="/wishlist"
  aria-label="My Wishlist"
  title="My Wishlist"
  className="relative rounded-full p-2 text-gray-700 transition-colors hover:bg-green-50 hover:text-green-700"
>
  <Heart size={22} />

  {wishlistCount > 0 && (
    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-xs font-bold text-white">
      {wishlistCount}
    </span>
  )}
</Link>
  )}

  {cartLink}

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 rounded-full border border-gray-200 bg-white py-1.5 pl-1.5 pr-3 transition hover:border-green-300 hover:bg-green-50"
              >
                {avatar}
                <div className="text-left">
                  <p className="max-w-28 truncate text-sm font-semibold text-gray-800">
                    {user.name}
                  </p>
                  <p className="text-xs capitalize text-green-700">
                    {user.role.replace("_", " ")}
                  </p>
                </div>
                <ChevronDown
                  size={16}
                  className={`text-gray-500 transition ${
                    isProfileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">
                  <div className="border-b border-gray-100 bg-green-50/70 p-4">
                    <div className="flex items-center gap-3">
                      {avatar}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-gray-900">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {user.email || ""}
                        </p>
                        <span className="mt-1 inline-block rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold capitalize text-green-800">
                          {user.role.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1 p-2">
                    <Link
                      href="/profile"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-700"
                    >
                      <UserRound size={18} />
                      My Profile
                    </Link>

                    <Link
                      href={getDashboardLink()}
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-700"
                    >
                      <LayoutDashboard size={18} />
                      My Dashboard
                    </Link>

                    <Link
                      href="/profile"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-700"
                    >
                      <Settings size={18} />
                      Account Settings
                    </Link>
                  </div>

                  <div className="border-t border-gray-100 p-2">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={18} />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="flex items-center gap-2 rounded-full border border-green-600 px-5 py-2.5 text-sm font-semibold text-green-700 transition-all hover:bg-green-50"
              >
                <UserRound size={17} />
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-green-700 hover:shadow-md"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 xl:hidden">
  {user?.role === "customer" && (
    <Link
  href="/wishlist"
  
  aria-label="My Wishlist"
  title="My Wishlist"
  onClick={() => setIsMenuOpen(false)}
  className="relative rounded-full p-2 text-gray-700 transition-colors hover:bg-green-50 hover:text-green-700"
>
  <Heart size={22} />

  {wishlistCount > 0 && (
    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-xs font-bold text-white">
      {wishlistCount}
    </span>
  )}
</Link>
  )}

  {cartLink}
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="rounded-lg p-2 text-gray-700 hover:bg-green-50"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMenuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </nav>

      {isMenuOpen && (
        <div className="border-t border-green-100 bg-white px-4 py-5 xl:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="rounded-lg px-3 py-2 font-medium text-gray-700 hover:bg-green-50 hover:text-green-700"
              >
                {link.label}
              </Link>
            ))}

            <div className="border-t border-gray-100 pt-4">
              {user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-xl bg-green-50 p-3">
                    {avatar}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-gray-900">
                        {user.name}
                      </p>
                      <p className="text-xs capitalize text-green-700">
                        {user.role.replace("_", " ")}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {user.email || ""}
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-green-50"
                  >
                    <UserRound size={18} />
                    My Profile
                  </Link>

                  <Link
                    href={getDashboardLink()}
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-green-50"
                  >
                    <LayoutDashboard size={18} />
                    My Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-full border border-green-600 px-4 py-2.5 text-center text-sm font-semibold text-green-700"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-full bg-green-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
