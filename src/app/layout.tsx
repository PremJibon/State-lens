import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "reactflow/dist/style.css";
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
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://statelens.app'),
  title: "State Lens — Interactive State Machine Visualizer & Simulator",
  description:
    "Design, simulate, validate, and export finite state machines. A developer tool for visually understanding state management.",
  openGraph: {
    title: "State Lens — Interactive State Machine Visualizer & Simulator",
    description:
      "Design, simulate, validate, and export finite state machines. A developer tool for visually understanding state management.",
    type: "website",
    siteName: "State Lens",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "State Lens — Interactive State Machine Visualizer & Simulator",
    description:
      "Design, simulate, validate, and export finite state machines. A developer tool for visually understanding state management.",
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
  other: { charset: "utf-8" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 focus:m-4 focus:z-50 focus:px-4 focus:py-2 focus:rounded-[var(--radius-md)] focus:bg-[var(--color-accent-primary)] focus:text-[var(--background)] focus:shadow-[var(--shadow-md)] focus:outline-none"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
