import type { Metadata } from "next";
import Link from "next/link";
import { business } from "@/lib/business";

export const metadata: Metadata = {
  title: "How it works",
  description: `How ${business.name} collects, washes and returns your laundry in ${business.address.suburb}, ${business.address.city}.`,
};

const steps = [
  { title: "Book or drop off", text: "Send a booking on WhatsApp, or bring your bag to the shop during opening hours." },
  { title: "We agree the price", text: "We weigh or count your items and confirm the total with you before washing." },
  { title: "We wash", text: "Colours are separated and care labels are followed. Your load is never mixed with anyone else's." },
  { title: "You get it back", text: `Most orders are ready in ${business.turnaround}. Duvets and sneakers can take a day longer.` },
];

export default function About() {
  return (
    <div className="wrap page">
      <h1>How it works</h1>
      <p className="lead">
        {business.name} is a small laundry shop in {business.address.suburb}. You deal with the same shop from
        the first message to the folded bag.
      </p>
      <ol className="steps">
        {steps.map((s) => <li key={s.title}><h2>{s.title}</h2><p>{s.text}</p></li>)}
      </ol>
      <section className="section">
        <h2>Before you pack the bag</h2>
        <ul className="plain">
          <li>Check the pockets for cash, cards and tissues.</li>
          <li>Tell us about stains, so we can treat them before the wash.</li>
          <li>Mention allergies, and we&apos;ll use a fragrance-free detergent.</li>
          <li>Keep dry-clean-only items at home. We don&apos;t dry clean.</li>
        </ul>
      </section>
      <Link className="button" href="/contact">Book a collection</Link>
    </div>
  );
}
