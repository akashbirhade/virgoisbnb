import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "StayDesi — Discover Unique Stays Across India",
    template: "%s | StayDesi",
  },
  description:
    "Book handpicked homestays, villas, and unique properties across India. From beach houses in Goa to heritage havelis in Rajasthan, find your perfect escape.",
  keywords: [
    "homestay India",
    "vacation rental India",
    "Airbnb India",
    "villa rental",
    "heritage stays",
    "beach house Goa",
    "mountain retreat",
    "StayDesi",
  ],
  authors: [{ name: "StayDesi" }],
  creator: "StayDesi",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://staydesi.in",
    title: "StayDesi — Discover Unique Stays Across India",
    description:
      "Book handpicked homestays, villas, and unique properties across India.",
    siteName: "StayDesi",
  },
  twitter: {
    card: "summary_large_image",
    title: "StayDesi — Discover Unique Stays Across India",
    description:
      "Book handpicked homestays, villas, and unique properties across India.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0f0f" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
