import type { CategorySlug } from '@/config/site';

export interface HealthMetrics {
  score: number; // 0 - 100 objective health score
  stars?: number;
  forks?: number;
  openIssues?: number;
  license?: string;
  lastUpdated?: string;
  statusLabel: 'Active & Thriving' | 'Growing Fast' | 'Stable' | 'Experimental';
}

export interface OpenSourceAlternative {
  name: string;
  repoUrl: string;
  license: string;
  whyChoose: string;
  costSavings: string;
}

export interface ToolEntry {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  category: CategorySlug;
  pricingModel: 'Open Source (Free)' | 'Freemium' | 'Paid' | 'API Usage-Based';
  officialUrl: string;
  sourcePlatform: 'GitHub' | 'HuggingFace' | 'HackerNews';
  sourceUrl: string;
  imageUrl?: string;
  avatarUrl?: string;
  tags: string[];
  pros: string[];
  cons: string[];
  useCases: string[];
  quickStartPrompt: {
    title: string;
    language: 'bash' | 'prompt' | 'python' | 'json';
    code: string;
  };
  openSourceAlternative?: OpenSourceAlternative;
  health: HealthMetrics;
  publishedAt: string; // ISO date string
  updatedAt: string;   // ISO date string
}
