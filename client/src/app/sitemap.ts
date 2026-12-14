import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/business";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/services", "/about", "/contact"].map((path) => ({ url: new URL(path, siteUrl).href }));
}
