import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "ETH Security Intelligence", template: "%s — ETH Security Intelligence" },
  description:
    "Independent evidence-graded research on TheDAO Security Fund ballot initiatives. Funding data, proposal diffs, claim trails and overlap analysis — not available anywhere else.",
  openGraph: { siteName: "ETH Security Intelligence", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
