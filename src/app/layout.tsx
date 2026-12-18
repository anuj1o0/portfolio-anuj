import { ThemeProvider } from "@/components/theme-provider";
import { PROFILE } from "@/data/resume";
import type { Metadata, Viewport } from "next";
import { Overpass, Overpass_Mono } from "next/font/google";
import "./globals.css";

// Overpass is based on Highway Gothic, the lettering on road signs.
const overpass = Overpass({ subsets: ["latin"], variable: "--font-overpass", weight: ["400", "500", "600", "700", "800", "900"] });
const overpassMono = Overpass_Mono({ subsets: ["latin"], variable: "--font-overpass-mono", weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL(PROFILE.url),
  title: { default: `${PROFILE.name} · Software Engineer`, template: `%s · ${PROFILE.name}` },
  description: PROFILE.description,
  icons: { icon: "/icon.png" },
  openGraph: {
    title: `${PROFILE.name} · Software Engineer`,
    description: PROFILE.description,
    url: PROFILE.url,
    siteName: PROFILE.name,
    images: ["/images/anuj.jpg"],
    locale: "en_IN",
    type: "website",
  },
  twitter: { card: "summary", title: PROFILE.name, description: PROFILE.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#080a0e" },
    { media: "(prefers-color-scheme: light)", color: "#f3f1eb" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${overpass.variable} ${overpassMono.variable}`}>
      <body className="min-h-screen antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
