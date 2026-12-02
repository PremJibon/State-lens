import type { Metadata, Viewport } from "next";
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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#090d16" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://statelens.app"),
  title: {
    default: "State Lens — Interactive Finite State Machine Visualizer & Simulator",
    template: "%s | State Lens",
  },
  description:
    "Visually design, simulate, validate, and export finite state machines. Step through transitions, catch dead-ends and unreachable states, and export to JSON, Mermaid, or XState v5.",
  applicationName: "State Lens",
  keywords: [
    "finite state machine",
    "state machine visualizer",
    "state machine simulator",
    "statechart studio",
    "xstate v5 export",
    "mermaid state diagram",
    "workflow visualizer",
    "developer tool",
  ],
  authors: [{ name: "State Lens" }],
  creator: "State Lens",
  publisher: "State Lens",
  category: "DeveloperApplication",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    title: "State Lens — Interactive Finite State Machine Visualizer & Simulator",
    description:
      "Visually design, simulate, validate, and export finite state machines. Step through transitions, catch dead-ends, and export to JSON, Mermaid, or XState v5.",
    url: "/",
    type: "website",
    siteName: "State Lens",
    locale: "en_US",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "State Lens — Visual Finite State Machine Designer & Simulator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "State Lens — Interactive Finite State Machine Visualizer & Simulator",
    description:
      "Visually design, simulate, validate, and export finite state machines with live validation and JSON/Mermaid/XState export.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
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
