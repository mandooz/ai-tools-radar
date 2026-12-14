export const SITE_CONFIG = {
  name: 'AI Tools Radar',
  tagline: 'Daily Automated Intelligence on AI Tools & Open-Source Models',
  description:
    'Discover verified AI tools, trending open-source repositories, live project health scores, free open-source alternatives, and ready-to-use quick-start prompts.',
  url: import.meta.env.SITE || 'https://world360hub.com',
  email: 'contact@world360hub.com',
  twitterHandle: '@aitoolsradar',
  language: 'en-US',
} as const;

export const CATEGORIES = [
  { slug: 'agents-automation', name: 'AI Agents & Automation', description: 'Autonomous agents, workflow builders, and task orchestration.' },
  { slug: 'coding-devtools', name: 'Coding & DevTools', description: 'AI coding assistants, IDE plugins, CLI tools, and developer utilities.' },
  { slug: 'llm-models', name: 'LLMs & Open Models', description: 'Open-weight language models, fine-tuning kits, and inference engines.' },
  { slug: 'image-video-audio', name: 'Image, Video & Audio', description: 'Generative media tools, TTS, voice cloning, and video editors.' },
  { slug: 'productivity-research', name: 'Productivity & Research', description: 'Knowledge bases, RAG search, writing assistants, and data analysis.' },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];
