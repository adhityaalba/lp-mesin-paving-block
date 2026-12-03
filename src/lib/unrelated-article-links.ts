// Legacy article data contains unrelated "Baca juga" links inserted across many posts.
// Keep the filter narrow so relevant external references remain intact.
const unrelatedHosts = new Set([
  "akupunkturbali.com",
  "emergencysemarang.com",
  "ismesoft.com",
  "sewaalatberat.com",
  "sewamobilsemarang24jam.com",
]);

export function removeUnrelatedArticleLinks(html: string) {
  let removed = 0;
  const cleaned = html.replace(/<p\b[^>]*>[\s\S]*?<\/p>/gi, (paragraph) => {
    const links = [...paragraph.matchAll(/<a\b[^>]*\bhref\s*=\s*(["'])(.*?)\1[^>]*>[\s\S]*?<\/a>/gi)];
    if (links.length !== 1) return paragraph;

    const remainingText = paragraph
      .replace(links[0][0], "")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;|&#(?:160|xA0);/gi, " ")
      .trim();
    if (!/^\|?\s*baca juga\s*:\s*$/i.test(remainingText)) return paragraph;

    let hostname: string;
    try {
      hostname = new URL(links[0][2]).hostname.replace(/^www\./, "").toLowerCase();
    } catch {
      return paragraph;
    }
    if (!unrelatedHosts.has(hostname)) return paragraph;

    removed += 1;
    return "";
  });

  return { html: cleaned, removed };
}
