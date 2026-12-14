import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { business, closedLabel, fullAddress, hours, isPlaceholder, siteUrl } from "@/lib/business";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });
const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${business.name} | Laundry in ${business.address.suburb}, ${business.address.city}`,
    template: `%s | ${business.name}`,
  },
  description: business.description,
  openGraph: { type: "website", locale: "en_ZA", siteName: business.name },
  robots: isPlaceholder ? { index: false, follow: false } : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-ZA" className={`${display.variable} ${body.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {isPlaceholder && (
          <p className="notice">Preview: the address, phone number, hours and prices are placeholders.</p>
        )}
        <header className="wrap site-header">
          <Link href="/" className="brand">{business.name}</Link>
          <Nav />
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="plaid" aria-hidden="true" />
          <div className="wrap footer-grid">
            <div>
              <p className="brand">{business.name}</p>
              <p>{fullAddress}</p>
              <p><a href={`tel:${business.phone.international}`}>{business.phone.display}</a></p>
            </div>
            <div>
              {hours.map((h) => <p key={h.label}>{h.label}: {h.opens} to {h.closes}</p>)}
              <p>{closedLabel}: closed</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
