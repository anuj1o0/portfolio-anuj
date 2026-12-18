import { ThemeProvider } from "@/components/theme-provider";
import { PROFILE } from "@/data/resume";
import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const sans = Geist({ subsets: ["latin"], variable: "--font-geist" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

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
    { media: "(prefers-color-scheme: dark)", color: "#06070b" },
    { media: "(prefers-color-scheme: light)", color: "#f6f6f9" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="min-h-screen antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
