import type { ActivityDay } from "@/components/wensity/github-activity-grid";

export type Activity = { days: ActivityDay[]; total: number };

/**
 * Reads the last year of contributions from GitHub's public contributions
 * calendar. Runs at build time (the site is a static export). Returns null if
 * GitHub can't be reached or the markup changes, so the page still builds.
 */
export async function getContributions(user: string): Promise<Activity | null> {
  try {
    const res = await fetch(`https://github.com/users/${encodeURIComponent(user)}/contributions`, {
      headers: { "X-Requested-With": "XMLHttpRequest" },
      cache: "force-cache",
    });
    if (!res.ok) return null;
    const html = await res.text();

    const dates = new Map<string, string>();
    for (const m of html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"\s+id="([^"]+)"/g)) dates.set(m[2], m[1]);

    const counts = new Map<string, number>();
    for (const m of html.matchAll(/for="([^"]+)"[^>]*>(No|\d[\d,]*) contributions? on/g)) {
      counts.set(m[1], m[2] === "No" ? 0 : Number(m[2].replace(/,/g, "")));
    }
    if (dates.size === 0) return null;

    const days = [...dates.entries()]
      .map(([id, date]) => ({ date, count: counts.get(id) ?? 0 }))
      .sort((a, b) => a.date.localeCompare(b.date));
    const total = days.reduce((sum, d) => sum + d.count, 0);
    return { days, total };
  } catch {
    return null;
  }
}
