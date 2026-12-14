import type { Metadata } from "next";
import { BookingForm } from "@/components/BookingForm";
import { business, closedLabel, fullAddress, hours, mapUrl } from "@/lib/business";

export const metadata: Metadata = {
  title: "Book or visit",
  description: `Book a laundry collection or find ${business.name} in ${business.address.suburb}, ${business.address.city}.`,
};

export default function Contact() {
  return (
    <div className="wrap page split">
      <div>
        <h1>Book your laundry</h1>
        <p className="lead">Tell us what you have and when suits you. We&apos;ll confirm the time on WhatsApp.</p>
        <BookingForm />
      </div>
      <aside>
        <h2>Visit the shop</h2>
        <p>{fullAddress}</p>
        <p><a className="text-link" href={mapUrl}>Open in Google Maps</a></p>
        <h2>Call</h2>
        <p><a className="text-link" href={`tel:${business.phone.international}`}>{business.phone.display}</a></p>
        <h2>Hours</h2>
        <dl>
          {hours.map((h) => <div key={h.label}><dt>{h.label}</dt><dd>{h.opens} to {h.closes}</dd></div>)}
          <div><dt>{closedLabel}</dt><dd>Closed</dd></div>
        </dl>
        <h2>Collection areas</h2>
        <p>{business.areas.join(", ")}</p>
      </aside>
    </div>
  );
}
