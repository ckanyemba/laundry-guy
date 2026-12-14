import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/business";

// Crawling stays allowed during preview so crawlers can see the noindex tag in the layout.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
