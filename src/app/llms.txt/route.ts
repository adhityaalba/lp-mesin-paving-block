import { getMachines } from "@/lib/machines";
import { getPosts } from "@/lib/posts";
import { faqs, nav, site, trustPoints } from "@/lib/site";

// llms.txt (https://llmstxt.org): ringkasan situs dalam Markdown untuk asisten AI.
// Dibangun dari data yang sama dengan sitemap agar selalu sinkron dengan Neon.

const oneLine = (s: string) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const noEndPunct = (s: string) => s.replace(/[.;,:\s]+$/, "");

// Ringkasan artikel lama (WordPress) sering mengulang judul dan terpotong di tengah kata.
// Buang judul di depan, lalu potong di akhir kalimat atau kata terakhir yang utuh.
function cleanExcerpt(excerpt: string, title: string) {
  let s = oneLine(excerpt);
  const t = oneLine(title);
  if (t && s.toLowerCase().startsWith(t.toLowerCase())) {
    const rest = s.slice(t.length).trim();
    if (/^\p{L}/u.test(rest)) s = rest; // hanya bila judul utuh, bukan potongan heading yang lebih panjang
  }
  if (!s || /[.!?]$/.test(s)) return s;
  const lastSentence = Math.max(s.lastIndexOf(". "), s.lastIndexOf("! "), s.lastIndexOf("? "));
  if (lastSentence >= s.length * 0.6) return s.slice(0, lastSentence + 1);
  const lastSpace = s.lastIndexOf(" ");
  return `${noEndPunct(lastSpace > 0 ? s.slice(0, lastSpace) : s)}…`;
}

export async function GET() {
  const [machines, posts] = await Promise.all([getMachines(), getPosts()]);
  const url = (path: string) => `${site.domain}${path}`;
  const a = site.address;

  const lines = [
    `# ${site.name} — ${site.brand}`,
    "",
    `> ${site.description}`,
    "",
    `${site.name} adalah ${site.tagline.toLowerCase()} berlokasi di ${a.street}, ${a.village}, ${a.city}, ${a.region}.`,
    `Kontak: WhatsApp/telepon ${site.phone} (https://wa.me/${site.phoneRaw}), email ${site.email}.`,
    "",
    `Keunggulan: ${trustPoints.join("; ")}.`,
    "",
    "## Mesin",
    "",
    ...machines.map((m) => {
      const h = m.highlight;
      const strength = h.strength === "SNI" ? "standar SNI" : `kuat tekan hingga ${h.strength}`;
      const specs = [strength, `${h.output} per cetak`, `siklus ${h.cycle}`, `daya ${h.power}`, `cocok untuk ${oneLine(m.idealFor)}`];
      return `- [${m.code} ${m.nickname}](${url(`/mesin/${m.slug}/`)}): ${noEndPunct(oneLine(m.summary))}. Spesifikasi: ${specs.join("; ")}.`;
    }),
    "",
    "## Halaman utama",
    "",
    `- [Beranda](${url("/")}): ${site.tagline}`,
    ...nav.map((n) => `- [${n.label}](${url(n.href)})`),
    "",
    "## Tanya jawab",
    "",
    ...faqs.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
    "## Optional",
    "",
    ...posts.map((p) => {
      const excerpt = cleanExcerpt(p.excerpt, p.title);
      return `- [${oneLine(p.title)}](${url(`/${p.slug}/`)})${excerpt ? `: ${excerpt}` : ""}`;
    }),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
