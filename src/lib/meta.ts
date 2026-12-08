export const meta = (title: string, description: string) => ({
  meta: [
    { title: `${title} · The Daily Grind` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} · The Daily Grind` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
