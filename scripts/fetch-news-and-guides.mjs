/**
 * Automated AI News & ArXiv Research Pipeline
 * Sources: Official ArXiv API & Official HackerNews Firebase API (100% legal, public APIs)
 * AI Engine: Google Gemini (@google/genai) with structured JSON schema output
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { GoogleGenAI, Type } from '@google/genai';

const NEWS_DIR = path.resolve(process.cwd(), 'src/data/news');
const MAX_NEWS_PER_RUN = Number(process.env.MAX_NEWS_PER_RUN || 6);
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

function slugify(input) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function decodeXml(str) {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function getExistingSlugs() {
  await fs.mkdir(NEWS_DIR, { recursive: true });
  const files = await fs.readdir(NEWS_DIR);
  return new Set(files.filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, '')));
}

async function fetchArxivPapers() {
  const url =
    'https://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.CL+OR+cat:cs.LG&sortBy=submittedDate&sortOrder=descending&max_results=8';
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'World360-NewsBot/1.0' } });
    if (!res.ok) {
      console.warn(`ArXiv API warning: ${res.status}`);
      return [];
    }
    const xml = await res.text();
    const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];
    return entries.map((m) => {
      const block = m[1];
      const title = decodeXml((block.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || 'AI Research Paper');
      const summary = decodeXml((block.match(/<summary>([\s\S]*?)<\/summary>/) || [])[1] || '');
      const idUrl = decodeXml((block.match(/<id>([\s\S]*?)<\/id>/) || [])[1] || '');
      return {
        slug: slugify(title),
        rawTitle: title,
        rawText: summary.slice(0, 1200),
        sourcePlatform: 'ArXiv',
        sourceUrl: idUrl.replace('http://', 'https://'),
        defaultCategory: 'Research Paper',
      };
    });
  } catch (err) {
    console.warn('ArXiv fetch warning:', err.message);
    return [];
  }
}

async function fetchHackerNewsAI() {
  const AI_REGEX = /\b(ai|llm|llms|gpt|gemini|claude|anthropic|openai|ai\s+agents?|coding\s+agents?|agentic|rag|hugging\s?face|diffusion|neural|transformer|ollama|robotics|open[- ]weights|machine\s+learning|deep\s+learning)\b/i;
  const EXCLUDE_REGEX = /\b(agent\s+orange|real\s+estate\s+agent|travel\s+agent|secret\s+agent|fbi\s+agent|insurance\s+agent)\b/i;
  try {
    const res = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json');
    if (!res.ok) return [];
    const ids = (await res.json()).slice(0, 45);
    const results = [];
    for (const id of ids) {
      if (results.length >= 6) break;
      const itemRes = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
      if (!itemRes.ok) continue;
      const item = await itemRes.json();
      if (!item?.title || !item?.url) continue;
      if (EXCLUDE_REGEX.test(item.title) || !AI_REGEX.test(item.title)) continue;
      results.push({
        slug: slugify(item.title),
        rawTitle: item.title,
        rawText: `Trending AI story on HackerNews (${item.score || 0} points, ${item.descendants || 0} comments): ${item.title}`,
        sourcePlatform: 'HackerNews',
        sourceUrl: item.url,
        defaultCategory: 'Breaking News',
      });
    }
    return results;
  } catch (err) {
    console.warn('HackerNews fetch warning:', err.message);
    return [];
  }
}

const newsSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    category: {
      type: Type.STRING,
      enum: ['Research Paper', 'Breaking News', 'Model Release', 'Industry'],
    },
    whyItMatters: { type: Type.STRING },
    summary: { type: Type.STRING },
    takeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
    audience: {
      type: Type.STRING,
      enum: ['Developers', 'Creators', 'Businesses', 'Researchers'],
    },
    tags: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ['title', 'category', 'whyItMatters', 'summary', 'takeaways', 'audience', 'tags'],
};

async function enrichNews(ai, candidate) {
  const prompt = `Summarize this AI news or research paper clearly in English for a high-value tech publication.
Original Title: ${candidate.rawTitle}
Source: ${candidate.sourcePlatform} (${candidate.sourceUrl})
Context/Abstract: ${candidate.rawText}

Provide:
- A crisp, engaging headline (max 110 chars)
- "whyItMatters": 2 clear sentences explaining the practical impact
- "summary": 3-4 clear sentences breaking down what happened or what was discovered
- "takeaways": 3 bullet takeaways
- "audience": primary beneficiary
- "tags": 3-4 lowercase keywords`;

  let response;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: newsSchema,
          temperature: 0.3,
        },
      });
      break;
    } catch (err) {
      if (attempt === 3) throw err;
      await sleep(3000 * attempt);
    }
  }

  const parsed = JSON.parse(response.text);
  return {
    slug: candidate.slug,
    title: parsed.title,
    category: parsed.category || candidate.defaultCategory,
    sourcePlatform: candidate.sourcePlatform,
    sourceUrl: candidate.sourceUrl,
    whyItMatters: parsed.whyItMatters,
    summary: parsed.summary,
    takeaways: parsed.takeaways.slice(0, 3),
    audience: parsed.audience,
    tags: parsed.tags.slice(0, 4).map((t) => slugify(t)).filter(Boolean),
    publishedAt: new Date().toISOString(),
  };
}

async function main() {
  const existing = await getExistingSlugs();
  console.log(`Existing news items: ${existing.size}`);

  const [hnItems, arxivItems] = await Promise.all([
    fetchHackerNewsAI(),
    fetchArxivPapers(),
  ]);

  const candidates = [...hnItems, ...arxivItems].filter(
    (c) => c.slug && !existing.has(c.slug)
  );
  console.log(`New news/research candidates found: ${candidates.length}`);

  if (candidates.length === 0) return;
  if (!GEMINI_API_KEY) {
    console.log('GEMINI_API_KEY missing. Skipping news enrichment (dry-run).');
    return;
  }

  const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  const batch = candidates.slice(0, MAX_NEWS_PER_RUN);
  const newUrls = [];
  let created = 0;

  for (const c of batch) {
    try {
      console.log(`Summarizing news (${c.sourcePlatform}): ${c.rawTitle.slice(0, 70)}...`);
      const entry = await enrichNews(ai, c);
      await fs.writeFile(path.join(NEWS_DIR, `${entry.slug}.json`), JSON.stringify(entry, null, 2) + '\n', 'utf8');
      newUrls.push(`https://world360hub.com/news/${entry.slug}`);
      created++;
      await sleep(2500);
    } catch (err) {
      console.error(`Failed news ${c.rawTitle}:`, err.message);
    }
  }

  console.log(`Done! Created ${created} news/research pages.`);

  if (newUrls.length > 0) {
    newUrls.push('https://world360hub.com/news');
    try {
      const res = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({
          host: 'world360hub.com',
          key: 'f4a9c2e8b1d740369a5c8e2f1b4d7093',
          keyLocation: 'https://world360hub.com/f4a9c2e8b1d740369a5c8e2f1b4d7093.txt',
          urlList: newUrls,
        }),
      });
      console.log(`IndexNow news ping status: ${res.status} (${newUrls.length} URLs)`);
    } catch (err) {
      console.warn('IndexNow warning:', err.message);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
