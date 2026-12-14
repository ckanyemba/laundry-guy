import type { Metadata } from "next";
import Link from "next/link";
import { business, rand, services } from "@/lib/business";

export const metadata: Metadata = {
  title: "Laundry prices",
  description: `Prices for wash and fold, ironing, duvets and sneakers at ${business.name} in ${business.address.suburb}, ${business.address.city}.`,
};

export default function Services() {
  return (
    <div className="wrap page">
      <h1>Prices</h1>
      <p className="lead">We weigh or count everything with you and confirm the total before we start.</p>
      <div className="tickets">
        {services.map((s) => (
          <section className="ticket" key={s.name}>
            <h2>{s.name}</h2>
            <p>{s.summary}</p>
            <table>
              <thead className="sr-only"><tr><th>Item</th><th>Price</th></tr></thead>
              <tbody>
                {s.items.map((i) => (
                  <tr key={i.name}>
                    <th scope="row">{i.name}</th>
                    <td>{rand(i.price)} <span>per {i.unit}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>
      <p>
        Collection and delivery: {rand(business.delivery.fee)}, free on orders of {rand(business.delivery.freeFrom)} and up.
      </p>
      <Link className="button" href="/contact">Book a collection</Link>
    </div>
  );
}
