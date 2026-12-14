import type { APIRoute } from 'astro';
import { getAllTools } from '@/lib/tools';
import { getToolImages } from '@/lib/media';

export const GET: APIRoute = () => {
  const payload = getAllTools().map((t) => {
    const { avatarUrl } = getToolImages(t);
    return {
      slug: t.slug,
      name: t.name,
      tagline: t.tagline,
      category: t.category,
      pricingModel: t.pricingModel,
      tags: t.tags,
      score: t.health.score,
      stars: t.health.stars || 0,
      avatarUrl,
    };
  });

  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
