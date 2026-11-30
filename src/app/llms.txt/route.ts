import { getMachines } from "@/lib/machines";
import { getPosts } from "@/lib/posts";
import { faqs, nav, site, trustPoints } from "@/lib/site";

// llms.txt (https://llmstxt.org): ringkasan situs dalam Markdown untuk asisten AI.
// Dibangun dari data yang sama dengan sitemap agar selalu sinkron dengan Neon.

const oneLine = (s: string) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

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
      const detail = [oneLine(m.summary), `Kuat tekan ${h.strength}`, `${h.output} per cetak`, `siklus ${h.cycle}`, `daya ${h.power}`, `cocok untuk ${oneLine(m.idealFor)}`]
        .filter(Boolean)
        .join("; ");
      return `- [${m.code} ${m.nickname}](${url(`/mesin/${m.slug}/`)}): ${detail}`;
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
    ...posts.map((p) => `- [${oneLine(p.title)}](${url(`/${p.slug}/`)})${p.excerpt ? `: ${oneLine(p.excerpt)}` : ""}`),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
