import { ThemeProvider } from "@/components/theme-provider";
import { PROFILE } from "@/data/resume";
import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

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
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={mono.variable}>
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,900&f[]=cabinet-grotesk@500,700,800&display=swap"
        />
      </head>
      <body className="min-h-screen antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
