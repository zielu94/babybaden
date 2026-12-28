// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SITE = 'https://babybaden.de';

// Echte lastmod-Daten pro Ratgeber-Artikel aus dem Frontmatter lesen
// (updatedDate bevorzugt, sonst pubDate). Draft-Artikel werden ausgelassen.
const BLOG_DIR = fileURLToPath(new URL('./src/content/blog', import.meta.url));
const lastmodByUrl = {};
// Seiten mit eigenem canonicalUrl (auf eine andere URL) sind nicht
// selbst-kanonisch und gehoeren daher nicht in die Sitemap.
const canonicalizedUrls = new Set();
for (const file of readdirSync(BLOG_DIR)) {
  if (!file.endsWith('.md')) continue;
  const raw = readFileSync(`${BLOG_DIR}/${file}`, 'utf8');
  const fm = raw.match(/^---([\s\S]*?)---/);
  if (!fm) continue;
  if (/\ndraft:\s*true/.test(fm[1])) continue;
  const slug = file.replace(/\.md$/, '');
  const ownUrl = `${SITE}/ratgeber/${slug}/`;
  if (/\ncanonicalUrl:\s*["']?https?:\/\//.test(fm[1])) {
    canonicalizedUrls.add(ownUrl);
  }
  const updated = (fm[1].match(/\nupdatedDate:\s*([0-9T:.\-Z]+)/) || [])[1];
  const pub = (fm[1].match(/\npubDate:\s*([0-9T:.\-Z]+)/) || [])[1];
  const date = updated || pub;
  if (!date) continue;
  lastmodByUrl[ownUrl] = new Date(date).toISOString();
}

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  vite: {
    plugins: [tailwindcss()]
  },
  integrations: [
    sitemap({
      // Nicht indexierbare bzw. rechtliche Seiten aus der Sitemap halten.
      filter: (page) =>
        !page.includes('/404') &&
        !page.includes('/rss.xml') &&
        !page.includes('/datenschutz') &&
        !page.includes('/impressum') &&
        !canonicalizedUrls.has(page),
      serialize: (item) => {
        const buildDate = new Date().toISOString();
        // Homepage: höchste Priorität
        if (item.url === `${SITE}/`) {
          return { ...item, changefreq: 'weekly', priority: 1.0, lastmod: buildDate };
        }
        // Produkt-Seiten
        if (item.url.includes('/produkte/')) {
          return { ...item, changefreq: 'weekly', priority: 0.8, lastmod: buildDate };
        }
        // Ratgeber/Blog-Artikel: echtes lastmod aus dem Frontmatter
        if (item.url.includes('/ratgeber/')) {
          return { ...item, changefreq: 'monthly', priority: 0.7, lastmod: lastmodByUrl[item.url] || buildDate };
        }
        // Checkliste
        if (item.url.includes('/checkliste/')) {
          return { ...item, changefreq: 'monthly', priority: 0.6, lastmod: buildDate };
        }
        // Restliche Seiten (z. B. Über uns)
        return { ...item, changefreq: 'yearly', priority: 0.3, lastmod: buildDate };
      },
    }),
  ],
});
