
import Link from "next/link";
import { Home, ShoppingBasket, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-[75vh] flex items-center justify-center bg-[#F8FAF7] px-4 py-16">
      <div className="w-full max-w-xl text-center">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#E7F3E9]">
          <ShoppingBasket className="h-12 w-12 text-[#174C3C]" />
        </div>

        <h1 className="text-7xl font-extrabold text-[#174C3C]">
          404
        </h1>

        <h2 className="mt-4 text-2xl font-bold text-gray-800">
          Page Not Found!
        </h2>

        <p className="mx-auto mt-3 max-w-md text-gray-600">
          Sorry, the page you are looking for does not exist
          or may have been moved. Let's get you back to
          fresh groceries!
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-[#174C3C] px-6 py-3 font-semibold text-white transition hover:bg-[#10392D]"
          >
            <Home size={18} />
            Back to Home
          </Link>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-lg border border-[#174C3C] px-6 py-3 font-semibold text-[#174C3C] transition hover:bg-[#E7F3E9]"
          >
            <ArrowLeft size={18} />
            Explore Shop
          </Link>
        </div>
      </div>
    </main>
  );
}
