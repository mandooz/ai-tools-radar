import type { NewsItem, GuideItem } from '@/types/content';

const newsModules = import.meta.glob<{ default: NewsItem }>('/src/data/news/*.json', {
  eager: true,
});

const guideModules = import.meta.glob<{ default: GuideItem }>('/src/data/guides/*.json', {
  eager: true,
});

export function getAllNews(): NewsItem[] {
  return Object.values(newsModules)
    .map((m) => m.default)
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

export function getNewsBySlug(slug: string): NewsItem | undefined {
  return getAllNews().find((n) => n.slug === slug);
}

export function getAllGuides(): GuideItem[] {
  return Object.values(guideModules)
    .map((m) => m.default)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function getGuideBySlug(slug: string): GuideItem | undefined {
  return getAllGuides().find((g) => g.slug === slug);
}
