import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Providers } from "./providers";
import CookieBanner from "@/components/CookieBanner";
import { SITE_URL, SITE_NAME, SITE_DEFAULT_DESCRIPTION } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ArthSutra — Free Indian Income Tax, SIP, Loan & Retirement Calculators",
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Indian income tax calculator",
    "FY 2025-26 tax calculator",
    "new vs old tax regime",
    "SIP calculator India",
    "loan EMI calculator",
    "retirement calculator India",
    "budget planner India",
    "INR calculator",
    "personal finance India",
  ],
  openGraph: {
    title: "ArthSutra — Free Indian Income Tax, SIP, Loan & Retirement Calculators",
    description: SITE_DEFAULT_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ArthSutra — Free Indian Income Tax, SIP, Loan & Retirement Calculators",
    description: SITE_DEFAULT_DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1B1D1F",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN">
      <body>
        <a className="skip-link" href="#calculator">Skip to calculator</a>
        <Providers>{children}</Providers>
        <CookieBanner />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-VJ9RGRHBYE"
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-VJ9RGRHBYE');
          `}
        </Script>
      </body>
    </html>
  );
}
