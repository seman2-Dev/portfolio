import type { MetadataRoute } from "next";
import { profile } from "@/data/profile";
import { personaIds } from "@/personas/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return personaIds.map((id) => ({ url: `${profile.siteUrl}/${id}`, lastModified, changeFrequency: "monthly", priority: id === "developer" ? 1 : 0.8 }));
}
