import type { ToolEntry } from '@/types/tool';

export function getToolImages(tool: ToolEntry): { coverUrl: string; avatarUrl: string } {
  if (tool.sourcePlatform === 'GitHub') {
    const match = tool.sourceUrl.match(/github\.com\/([^/]+)\/([^/#?]+)/i);
    if (match) {
      const owner = match[1];
      const repo = match[2].replace(/\.git$/, '');
      return {
        coverUrl: tool.imageUrl || `https://opengraph.githubassets.com/1/${owner}/${repo}`,
        avatarUrl: tool.avatarUrl || `https://github.com/${owner}.png?size=96`,
      };
    }
  }

  return {
    coverUrl: tool.imageUrl || '/images/card-fallback.jpg',
    avatarUrl: tool.avatarUrl || '/icon.svg',
  };
}
