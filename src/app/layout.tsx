
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { GoogleOAuthProvider } from "@react-oauth/google";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "GreenBasket | Fresh Groceries Delivered",
    template: "%s | GreenBasket",
  },
  description:
    "Shop fresh groceries, organic vegetables, fruits, and daily essentials at GreenBasket. Get quality products delivered to your doorstep.",
  keywords: [
    "GreenBasket",
    "Online Grocery",
    "Fresh Vegetables",
    "Fresh Fruits",
    "Grocery Delivery",
    "Organic Food",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const googleClientId =
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <GoogleOAuthProvider clientId={googleClientId}>
          <Navbar />

          <main className="flex-1">
            {children}
          </main>

          <Footer />

          <Toaster
            position="top-right"
            richColors
            closeButton
            duration={3000}
          />
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
