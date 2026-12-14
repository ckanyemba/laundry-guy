/**
 * Every business detail on the site comes from this file.
 *
 * The values below are INVENTED placeholders. Replace them with the real ones,
 * then set `isPlaceholder` to false. While it is true the site shows a preview
 * notice, asks search engines not to index it, and leaves out structured data.
 */
export const isPlaceholder: boolean = true;

export const business = {
  name: "Laundry Guy",
  description:
    "Wash, dry, fold and ironing in Brixton, Johannesburg. Drop off at the shop or book a collection on WhatsApp.",
  address: {
    street: "00 Example Street",
    suburb: "Brixton",
    city: "Johannesburg",
    region: "Gauteng",
    postalCode: "2092",
  },
  areas: ["Brixton", "Melville", "Auckland Park", "Westdene", "Mayfair", "Fordsburg"],
  // Deliberately not a working number, so nobody's real phone gets called.
  phone: { display: "000 000 0000", international: "+27000000000" },
  delivery: { fee: 40, freeFrom: 250 },
  turnaround: "24 hours",
};

export const hours = [
  { label: "Monday to Friday", days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "07:00", closes: "18:00" },
  { label: "Saturday", days: ["Saturday"], opens: "08:00", closes: "15:00" },
];
export const closedLabel = "Sunday and public holidays";

export type Service = {
  name: string;
  summary: string;
  items: { name: string; price: number; unit: string }[];
};

export const services: Service[] = [
  {
    name: "Wash, dry and fold",
    summary: "Everyday clothes, sorted by colour, tumble dried and folded.",
    items: [
      { name: "Small load, up to 5 kg", price: 95, unit: "load" },
      { name: "Large load, up to 10 kg", price: 170, unit: "load" },
      { name: "Each extra kilogram", price: 18, unit: "kg" },
    ],
  },
  {
    name: "Wash and iron",
    summary: "Washed, pressed and returned on hangers.",
    items: [
      { name: "Shirt or blouse", price: 25, unit: "item" },
      { name: "Trousers or skirt", price: 28, unit: "item" },
      { name: "School uniform set", price: 50, unit: "set" },
      { name: "Plain dress", price: 45, unit: "item" },
    ],
  },
  {
    name: "Bedding and bulky items",
    summary: "The things that don't fit in a machine at home.",
    items: [
      { name: "Bedding set", price: 85, unit: "set" },
      { name: "Double duvet", price: 120, unit: "item" },
      { name: "King duvet", price: 150, unit: "item" },
      { name: "Blanket", price: 90, unit: "item" },
      { name: "Curtains", price: 35, unit: "kg" },
    ],
  },
  {
    name: "Sneakers",
    summary: "Cleaned by hand, with the laces washed separately.",
    items: [{ name: "One pair", price: 80, unit: "pair" }],
  },
];

export const rand = (amount: number) => `R${amount}`;

export const fullAddress = `${business.address.street}, ${business.address.suburb}, ${business.address.city}, ${business.address.postalCode}`;

export const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  // A made-up street would send people to the wrong place.
  isPlaceholder ? `${business.address.suburb}, ${business.address.city}` : `${business.name}, ${fullAddress}`,
)}`;

export const whatsappUrl = (message: string) =>
  `https://wa.me/${business.phone.international.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? (host ? `https://${host}` : "http://localhost:3000");

/** Lowest price for a whole item or load. Per-kilogram rates would understate it. */
export const startingPrice = (service: Service) =>
  Math.min(...service.items.filter((item) => item.unit !== "kg").map((item) => item.price));
