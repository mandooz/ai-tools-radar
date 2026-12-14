import type { APIRoute } from 'astro';
import { getAllTools } from '@/lib/tools';
import { getAllNews } from '@/lib/content';
import { SITE_CONFIG } from '@/config/site';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = () => {
  const toolItems = getAllTools()
    .slice(0, 35)
    .map((tool) => ({
      title: `${tool.name} — Health ${tool.health.score}/100`,
      link: `${SITE_CONFIG.url}/tool/${tool.slug}`,
      date: new Date(tool.publishedAt),
      desc: tool.tagline,
    }));

  const newsItems = getAllNews()
    .slice(0, 20)
    .map((n) => ({
      title: `[${n.category}] ${n.title}`,
      link: `${SITE_CONFIG.url}/news/${n.slug}`,
      date: new Date(n.publishedAt),
      desc: n.whyItMatters,
    }));

  const combined = [...newsItems, ...toolItems]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 50)
    .map(
      (item) => `
    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${item.link}</link>
      <guid isPermaLink="true">${item.link}</guid>
      <pubDate>${item.date.toUTCString()}</pubDate>
      <description>${escapeXml(item.desc)}</description>
    </item>`
    )
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_CONFIG.name)}</title>
    <link>${SITE_CONFIG.url}</link>
    <description>${escapeXml(SITE_CONFIG.description)}</description>
    <language>en-us</language>
    <atom:link href="${SITE_CONFIG.url}/rss.xml" rel="self" type="application/rss+xml" />
    ${combined}
  </channel>
</rss>`;

  return new Response(xml.trim(), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
