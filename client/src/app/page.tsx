import Link from "next/link";
import { Bag } from "@/components/Bag";
import { business, fullAddress, hours, isPlaceholder, mapUrl, rand, services, siteUrl, startingPrice, whatsappUrl } from "@/lib/business";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "DryCleaningOrLaundry",
  name: business.name,
  description: business.description,
  url: siteUrl,
  telephone: business.phone.international,
  currenciesAccepted: "ZAR",
  address: {
    "@type": "PostalAddress",
    streetAddress: business.address.street,
    addressLocality: `${business.address.suburb}, ${business.address.city}`,
    addressRegion: business.address.region,
    postalCode: business.address.postalCode,
    addressCountry: "ZA",
  },
  areaServed: business.areas,
  openingHoursSpecification: hours.map((h) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: h.days,
    opens: h.opens,
    closes: h.closes,
  })),
};

export default function Home() {
  return (
    <>
      {!isPlaceholder && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <h1>Fill the bag. We&apos;ll do the washing.</h1>
            <p className="lead">
              Wash, dry, fold and ironing in {business.address.suburb}. Drop it at the shop or we&apos;ll collect it
              from your door. Most orders are ready in {business.turnaround}.
            </p>
            <div className="actions">
              <Link className="button" href="/contact">Book a collection</Link>
              <a className="text-link" href={whatsappUrl("Hi, I have a question about my laundry.")}>Ask on WhatsApp</a>
            </div>
          </div>
          <Bag />
        </div>
      </section>

      <section className="wrap section">
        <h2>What we wash</h2>
        <ul className="service-list">
          {services.map((s) => (
            <li key={s.name}>
              <h3>{s.name}</h3>
              <p>{s.summary}</p>
              <p className="from">from {rand(startingPrice(s))}</p>
            </li>
          ))}
        </ul>
        <Link className="text-link" href="/services">See the full price list</Link>
      </section>

      <section className="wrap section split">
        <div>
          <h2>We collect nearby</h2>
          <p>{business.areas.join(", ")}.</p>
          <p>
            Collection and delivery together cost {rand(business.delivery.fee)}, or nothing on orders
            of {rand(business.delivery.freeFrom)} and up.
          </p>
        </div>
        <div>
          <h2>Or come past</h2>
          <p>{fullAddress}</p>
          {hours.map((h) => <p key={h.label}>{h.label}, {h.opens} to {h.closes}</p>)}
          <a className="text-link" href={mapUrl}>Open in Google Maps</a>
        </div>
      </section>
    </>
  );
}
