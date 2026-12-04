
import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data: students } = await supabase
    .from("profiles")
    .select("id, updated_at")
    .eq("is_public", true);

  const studentPages = (students || []).map((student) => ({
    url: `${baseUrl}/student/${student.id}`,
    lastModified: student.updated_at
      ? new Date(student.updated_at)
      : new Date(),
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/explore`,
      lastModified: new Date(),
    },
    ...studentPages,
  ];
}
