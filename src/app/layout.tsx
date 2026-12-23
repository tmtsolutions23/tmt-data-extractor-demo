import type { Metadata } from "next";
import localFont from "next/font/local";
import FloatingIntakeWidget from "@/components/FloatingIntakeWidget";
import "./globals.css";

// Fonts are stored in the repo (variable woff2, latin subset) so builds never depend on
// downloading from Google Fonts, which intermittently failed on Vercel.
const dmSans = localFont({
  src: "./fonts/dm-sans-latin.woff2",
  variable: "--font-body",
  weight: "300 700",
  display: "swap",
});

const bricolage = localFont({
  src: "./fonts/bricolage-grotesque-latin.woff2",
  variable: "--font-display",
  weight: "400 800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.tmtsolutions.tech"),
  title: {
    default: "TMT Tech Solutions | AI Automation for Business",
    template: "%s | TMT Tech Solutions",
  },
  description:
    "AI-powered workflow automation for businesses. Document processing, client intake, and custom integrations built with 14+ years of IT and network engineering expertise.",
  openGraph: {
    title: "TMT Tech Solutions | AI Automation for Business",
    description:
      "AI-powered workflow automation for businesses. Document processing, client intake, and custom integrations.",
    url: "https://www.tmtsolutions.tech",
    siteName: "TMT Tech Solutions",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TMT Tech Solutions | AI Automation for Business",
    description:
      "AI-powered workflow automation for businesses. Document processing, client intake, and custom integrations.",
  },
  verification: {
    google: "1Ni4pMBQpd6_I3CbYFr93uI6iROhinmCXyZeuzzUIu0",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${dmSans.variable} ${bricolage.variable} antialiased`}
      >
        {children}
        <FloatingIntakeWidget />
      </body>
    </html>
  );
}
