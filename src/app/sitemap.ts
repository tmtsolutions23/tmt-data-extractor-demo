import type { MetadataRoute } from "next";
import { getGuides } from "@/lib/guides";

export default function sitemap(): MetadataRoute.Sitemap {
  const guides = getGuides();

  return [
    { url: "https://www.tmtsolutions.tech/" },
    { url: "https://www.tmtsolutions.tech/intake" },
    { url: "https://www.tmtsolutions.tech/booking" },
    { url: "https://www.tmtsolutions.tech/receptionist" },
    { url: "https://www.tmtsolutions.tech/quotes" },
    { url: "https://www.tmtsolutions.tech/guides" },
    ...guides.map((guide) => ({
      url: guide.canonical,
      lastModified: guide.lastUpdated,
    })),
  ];
}
