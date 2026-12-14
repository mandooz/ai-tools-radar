export interface NewsItem {
  slug: string;
  title: string;
  category: 'Research Paper' | 'Breaking News' | 'Model Release' | 'Industry';
  sourcePlatform: 'ArXiv' | 'HackerNews';
  sourceUrl: string;
  whyItMatters: string;
  summary: string;
  takeaways: string[];
  audience: 'Developers' | 'Creators' | 'Businesses' | 'Researchers';
  tags: string[];
  publishedAt: string;
}

export interface GuideSection {
  heading: string;
  body: string;
}

export interface GuideComparisonRow {
  feature: string;
  values: string[];
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideItem {
  slug: string;
  title: string;
  tagline: string;
  readMinutes: number;
  category: string;
  comparedTools: string[];
  comparisonRows: GuideComparisonRow[];
  sections: GuideSection[];
  verdict: string;
  faqs: GuideFaq[];
  publishedAt: string;
  updatedAt: string;
}
