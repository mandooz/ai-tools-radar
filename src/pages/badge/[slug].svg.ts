import type { APIRoute } from 'astro';
import { getAllTools } from '@/lib/tools';

export function getStaticPaths() {
  return getAllTools().map((tool) => ({
    params: { slug: tool.slug },
    props: { tool },
  }));
}

export const GET: APIRoute = ({ props }) => {
  const { tool } = props;
  const score = tool.health.score;
  const color = score >= 85 ? '#10b981' : score >= 70 ? '#6366f1' : '#f59e0b';
  const label = 'World360 AI Health';
  const value = `${score}/100`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="196" height="22" role="img" aria-label="${label}: ${value}">
  <rect width="132" height="22" rx="4" fill="#0f172a"/>
  <rect x="128" width="68" height="22" rx="4" fill="${color}"/>
  <rect x="128" width="6" height="22" fill="${color}"/>
  <text x="66" y="15" fill="#f8fafc" font-family="Verdana,Geneva,sans-serif" font-size="11" text-anchor="middle" font-weight="bold">${label}</text>
  <text x="162" y="15" fill="#ffffff" font-family="Verdana,Geneva,sans-serif" font-size="11" text-anchor="middle" font-weight="bold">${value}</text>
</svg>`;

  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};
