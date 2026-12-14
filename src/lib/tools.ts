import type { ToolEntry } from '@/types/tool';
import type { CategorySlug } from '@/config/site';

const toolModules = import.meta.glob<{ default: ToolEntry }>('/src/data/tools/*.json', {
  eager: true,
});

export function getAllTools(): ToolEntry[] {
  const tools = Object.values(toolModules).map((mod) => mod.default);
  return tools.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export function getToolsByCategory(category: CategorySlug): ToolEntry[] {
  return getAllTools().filter((t) => t.category === category);
}

export function getToolBySlug(slug: string): ToolEntry | undefined {
  return getAllTools().find((t) => t.slug === slug);
}

export function getRelatedTools(tool: ToolEntry, limit = 3): ToolEntry[] {
  return getAllTools()
    .filter((t) => t.slug !== tool.slug && t.category === tool.category)
    .slice(0, limit);
}
