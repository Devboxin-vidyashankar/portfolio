import type { Plugin } from "vite";
import { projects } from "../src/data/projects.ts";
import { site } from "../src/data/site.ts";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const json = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");

/**
 * Writes one HTML file per route with its own title, description, canonical URL and structured
 * data, so crawlers and link previews get real metadata without running JavaScript.
 * Also generates robots.txt and sitemap.xml.
 */
export function seo(siteUrl?: string): Plugin {
  const base = (siteUrl ?? "").replace(/\/+$/, "");
  const url = (p: string) => (base ? base + p : p);

  const person = {
    "@type": "Person",
    name: site.name,
    jobTitle: site.roles,
    ...(base ? { url: base, image: url(site.portrait.src) } : {}),
    address: { "@type": "PostalAddress", addressCountry: "IN" },
    sameAs: [site.social.github, site.social.linkedin].filter(Boolean),
  };

  const page = (html: string, o: { title: string; description: string; path: string; data: unknown; body: string }) =>
    html
      .replace(/<title>.*?<\/title>/, () => `<title>${esc(o.title)}</title>`)
      .replace("<!--seo-->", () =>
        [
          `<meta name="description" content="${esc(o.description)}" />`,
          `<meta property="og:type" content="website" />`,
          `<meta property="og:site_name" content="${esc(site.name)}" />`,
          `<meta property="og:title" content="${esc(o.title)}" />`,
          `<meta property="og:description" content="${esc(o.description)}" />`,
          `<meta property="og:image" content="${url("/images/og.jpg")}" />`,
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
          `<meta name="twitter:card" content="summary_large_image" />`,
          ...(base ? [`<link rel="canonical" href="${url(o.path)}" />`, `<meta property="og:url" content="${url(o.path)}" />`] : []),
          `<script type="application/ld+json">${json(o.data)}</script>`,
        ].join("\n    "),
      )
      .replace("<!--noscript-->", () => o.body);

  const home = {
    title: `${site.name} | ${site.roles.join(", ")}`,
    description: `${site.name} builds full stack applications, APIs and AI features. Selected projects, system architecture and engineering approach.`,
    path: "/",
    data: {
      "@context": "https://schema.org",
      "@graph": [
        person,
        ...projects.map((p) => ({ "@type": "CreativeWork", name: p.title, about: p.category, description: p.summary, creator: { "@type": "Person", name: site.name }, ...(base ? { url: url(`/work/${p.slug}`) } : {}) })),
      ],
    },
    body: `<h1>${esc(site.name)}</h1><p>${esc(site.intro)}</p><ul>${projects.map((p) => `<li><a href="/work/${p.slug}">${esc(p.title)}</a>: ${esc(p.summary)}</li>`).join("")}</ul>`,
  };

  return {
    name: "portfolio-seo",
    transformIndexHtml: { order: "pre", handler: (html, ctx) => (ctx.server ? page(html, home) : html) },
    generateBundle: {
      order: "post",
      handler(_o, bundle) {
        const index = bundle["index.html"];
        if (!index || index.type !== "asset") return;
        const tpl = String(index.source);
        index.source = page(tpl, home);
        for (const p of projects) {
          this.emitFile({
            type: "asset",
            fileName: `work/${p.slug}/index.html`,
            source: page(tpl, {
              title: `${p.title} | ${site.name}`,
              description: p.summary,
              path: `/work/${p.slug}`,
              data: { "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, about: p.category, description: p.overview, keywords: p.stack.join(", "), creator: person },
              body: `<h1>${esc(p.title)}</h1><p>${esc(p.overview)}</p><p><a href="/">${esc(site.name)}</a></p>`,
            }),
          });
        }
        if (base) {
          const urls = ["/", ...projects.map((p) => `/work/${p.slug}`)].map((p) => `  <url><loc>${esc(url(p))}</loc></url>`);
          this.emitFile({ type: "asset", fileName: "sitemap.xml", source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n` });
        } else this.warn("VITE_SITE_URL is not set: sitemap.xml and canonical URLs were skipped.");
        this.emitFile({ type: "asset", fileName: "robots.txt", source: `User-agent: *\nAllow: /\nDisallow: /api/\n${base ? `\nSitemap: ${base}/sitemap.xml\n` : ""}` });
      },
    },
  };
}
