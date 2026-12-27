
import { ShoppingBasket } from "lucide-react";

export default function Loading() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#F8FAF7] px-4">
      <div className="text-center">
        <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#E7F3E9]">
          <ShoppingBasket className="h-10 w-10 text-[#174C3C] animate-pulse" />
          <span className="absolute inset-0 animate-ping rounded-2xl border-2 border-[#174C3C] opacity-20" />
        </div>

        <h2 className="text-xl font-bold text-[#174C3C]">
          GreenBasket
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Loading fresh experiences...
        </p>

        <div className="mx-auto mt-5 h-1.5 w-40 overflow-hidden rounded-full bg-gray-200">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#174C3C]" />
        </div>
      </div>
    </main>
  );
}
