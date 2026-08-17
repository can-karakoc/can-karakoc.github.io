import type { Metadata } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Mono, Fraunces, DM_Sans, Cabin } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import "@/css/safari-optimizations.css";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { LocationIndicator } from "@/components/ui/LocationIndicator";
import { SpotifyNowPlaying } from "@/components/ui/SpotifyNowPlaying";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-TTWS5D5KRN";

// Typography options to experiment with
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "600", "700", "900"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const cabin = Cabin({
  variable: "--font-cabin",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Can Karakoç — Engineer · Designer · Biology",
  description: "Engineer and designer working at the intersection of technology, design, and biology. I research, design, and ship products end-to-end — full-stack, data, and ML — with a growing focus on the biological sciences.",
  keywords: ["computational biology", "bioinformatics", "product engineer", "software engineer", "full-stack", "machine learning", "AI", "product design", "UC Berkeley"],
  authors: [{ name: "Can Karakoç", url: "https://github.com/can-karakoc" }],
  openGraph: {
    title: "Can Karakoç — Engineer · Designer · Biology",
    description: "Engineer and designer working at the intersection of technology, design, and biology",
    type: "website",
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
    userScalable: true,
    // iOS Safari safe area insets
    viewportFit: "cover",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${dmSans.variable} ${cabin.variable} ${jakarta.variable} ${plexMono.variable}`}
    >
      <body suppressHydrationWarning>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
        <LocationIndicator />
        <SpotifyNowPlaying />
      </body>
      <GoogleAnalytics gaId={GA_ID} />
    </html>
  );
}
