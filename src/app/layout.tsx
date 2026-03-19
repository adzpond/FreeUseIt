import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import { Recycle } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Free Use It | Community Recycling",
  description: "Gift items to your community and reduce waste.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 text-gray-900 min-h-screen pb-16 md:pb-0`}>
        <header className="hidden md:flex sticky top-0 bg-white border-b border-gray-200 z-40 px-6 py-4 items-center justify-between shadow-sm">
          <div className="flex items-center space-x-2">
            <Recycle size={28} className="text-green-600 animate-pulse-slow" />
            <h1 className="text-2xl font-black text-green-600 tracking-tight">Free Use It</h1>
          </div>
          <nav className="flex space-x-8">
             <a href="/" className="text-sm font-bold text-gray-600 hover:text-green-600 transition">Feed</a>
             <a href="/post-item" className="text-sm font-bold text-gray-600 hover:text-green-600 transition">Post Item</a>
             <a href="/messages" className="text-sm font-bold text-gray-600 hover:text-green-600 transition">Messages</a>
             <a href="/profile" className="text-sm font-bold text-gray-600 hover:text-green-600 transition">Profile</a>
          </nav>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}
