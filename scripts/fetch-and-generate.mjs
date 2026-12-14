/**
 * Automated AI Tool Discovery & Enrichment Pipeline
 * Sources: Official GitHub Search API & HuggingFace Hub API (100% legal, public APIs)
 * AI Engine: Google Gemini (@google/genai) with structured JSON schema output
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { GoogleGenAI, Type } from '@google/genai';

const TOOLS_DIR = path.resolve(process.cwd(), 'src/data/tools');
const MAX_NEW_PER_RUN = Number(process.env.MAX_NEW_PER_RUN || 5);
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';

const VALID_CATEGORIES = [
  'agents-automation',
  'coding-devtools',
  'llm-models',
  'image-video-audio',
  'productivity-research',
];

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

function computeHealthScore({ stars = 0, forks = 0, hasLicense = false, daysSinceUpdate = 30 }) {
  let score = 40;
  if (stars >= 10000) score += 25;
  else if (stars >= 2000) score += 20;
  else if (stars >= 500) score += 15;
  else if (stars >= 100) score += 10;

  if (forks >= 1000) score += 15;
  else if (forks >= 100) score += 10;
  else if (forks >= 20) score += 5;

  if (hasLicense) score += 10;
  if (daysSinceUpdate <= 7) score += 10;
  else if (daysSinceUpdate <= 30) score += 5;

  score = Math.min(100, Math.max(0, score));

  let statusLabel = 'Experimental';
  if (score >= 85) statusLabel = 'Active & Thriving';
  else if (score >= 70) statusLabel = 'Growing Fast';
  else if (score >= 55) statusLabel = 'Stable';

  return { score, statusLabel };
}

async function getExistingSlugs() {
  await fs.mkdir(TOOLS_DIR, { recursive: true });
  const files = await fs.readdir(TOOLS_DIR);
  return new Set(files.filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, '')));
}

async function fetchTrendingGitHubAI() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const queries = [
    `topic:ai+pushed:>=${thirtyDaysAgo}+stars:>=200`,
    `topic:llm+pushed:>=${thirtyDaysAgo}+stars:>=200`,
    `topic:ai-agent+pushed:>=${thirtyDaysAgo}+stars:>=150`,
    `topic:rag+pushed:>=${thirtyDaysAgo}+stars:>=150`,
    `topic:generative-ai+pushed:>=${thirtyDaysAgo}+stars:>=200`,
    `topic:computer-vision+pushed:>=${thirtyDaysAgo}+stars:>=250`,
    `topic:voice-ai+pushed:>=${thirtyDaysAgo}+stars:>=100`,
    `topic:mcp+pushed:>=${thirtyDaysAgo}+stars:>=100`,
  ];
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'AI-Tools-Radar-Bot/1.0',
  };
  if (GITHUB_TOKEN) headers.Authorization = `Bearer ${GITHUB_TOKEN}`;

  const seen = new Set();
  const results = [];

  for (const q of queries) {
    const url = `https://api.github.com/search/repositories?q=${q}&sort=stars&order=desc&per_page=15`;
    const res = await fetch(url, { headers });
    if (!res.ok) {
      console.warn(`GitHub API warning for ${q}: ${res.status}`);
      continue;
    }
    const data = await res.json();
    for (const repo of data.items || []) {
      const slug = slugify(repo.name);
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);

      const daysSinceUpdate = Math.floor(
        (Date.now() - new Date(repo.pushed_at).getTime()) / (1000 * 60 * 60 * 24)
      );
      const license =
        repo.license?.spdx_id && repo.license.spdx_id !== 'NOASSERTION'
          ? repo.license.spdx_id
          : undefined;
      const { score, statusLabel } = computeHealthScore({
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        hasLicense: Boolean(license),
        daysSinceUpdate,
      });

      results.push({
        slug,
        rawName: repo.name,
        rawDescription: repo.description || 'Open-source AI repository on GitHub.',
        officialUrl: repo.homepage && repo.homepage.startsWith('http') ? repo.homepage : repo.html_url,
        sourcePlatform: 'GitHub',
        sourceUrl: repo.html_url,
        imageUrl: `https://opengraph.githubassets.com/1/${repo.full_name}`,
        avatarUrl: repo.owner?.avatar_url || `https://github.com/${repo.owner?.login}.png?size=96`,
        topics: (repo.topics || []).slice(0, 6),
        health: {
          score,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          openIssues: repo.open_issues_count,
          license: license || 'See Repository',
          lastUpdated: repo.pushed_at,
          statusLabel,
        },
      });
    }
    await sleep(600);
  }
  return results;
}

async function fetchTrendingHuggingFace() {
  const url = 'https://huggingface.co/api/models?sort=trendingScore&direction=-1&limit=8';
  const res = await fetch(url, {
    headers: { 'User-Agent': 'AI-Tools-Radar-Bot/1.0' },
  });
  if (!res.ok) {
    console.warn(`HuggingFace API warning: ${res.status} ${res.statusText}`);
    return [];
  }
  const items = await res.json();
  return items.map((model) => {
    const name = model.id.split('/').pop() || model.id;
    const { score, statusLabel } = computeHealthScore({
      stars: model.likes || 0,
      forks: Math.floor((model.downloads || 0) / 1000),
      hasLicense: true,
      daysSinceUpdate: 3,
    });
    return {
      slug: slugify(name),
      rawName: name,
      rawDescription: `Trending open-weight model ${model.id} on HuggingFace (${model.pipeline_tag || 'AI'}).`,
      officialUrl: `https://huggingface.co/${model.id}`,
      sourcePlatform: 'HuggingFace',
      sourceUrl: `https://huggingface.co/${model.id}`,
      topics: (model.tags || []).slice(0, 6),
      health: {
        score,
        stars: model.likes || 0,
        license: 'Open Weights',
        lastUpdated: new Date().toISOString(),
        statusLabel,
      },
    };
  });
}

const toolAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    tagline: { type: Type.STRING },
    summary: { type: Type.STRING },
    category: { type: Type.STRING, enum: VALID_CATEGORIES },
    pricingModel: {
      type: Type.STRING,
      enum: ['Open Source (Free)', 'Freemium', 'Paid', 'API Usage-Based'],
    },
    tags: { type: Type.ARRAY, items: { type: Type.STRING } },
    pros: { type: Type.ARRAY, items: { type: Type.STRING } },
    cons: { type: Type.ARRAY, items: { type: Type.STRING } },
    useCases: { type: Type.ARRAY, items: { type: Type.STRING } },
    quickStartTitle: { type: Type.STRING },
    quickStartLanguage: { type: Type.STRING, enum: ['bash', 'prompt', 'python', 'json'] },
    quickStartCode: { type: Type.STRING },
    altName: { type: Type.STRING },
    altRepoUrl: { type: Type.STRING },
    altLicense: { type: Type.STRING },
    altWhyChoose: { type: Type.STRING },
    altCostSavings: { type: Type.STRING },
  },
  required: [
    'name',
    'tagline',
    'summary',
    'category',
    'pricingModel',
    'tags',
    'pros',
    'cons',
    'useCases',
    'quickStartTitle',
    'quickStartLanguage',
    'quickStartCode',
    'altName',
    'altRepoUrl',
    'altLicense',
    'altWhyChoose',
    'altCostSavings',
  ],
};

async function enrichWithGemini(ai, candidate) {
  const prompt = `Analyze this AI project for a technical English directory focused on SEO and developer utility.
Project Name: ${candidate.rawName}
Source: ${candidate.sourcePlatform} (${candidate.sourceUrl})
Description: ${candidate.rawDescription}
Topics: ${candidate.topics.join(', ')}

Provide:
- A crisp 1-sentence tagline (max 140 chars)
- A helpful 2-3 sentence objective summary
- 3 concrete pros, 2 honest limitations, 3 practical use cases
- A practical quick-start CLI command, Python snippet, or prompt
- A real well-known open-source alternative on GitHub with valid https://github.com/... URL`;

  let response;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: toolAnalysisSchema,
          temperature: 0.3,
        },
      });
      break;
    } catch (err) {
      if (attempt === 3) throw err;
      console.warn(`Retry ${attempt} for ${candidate.rawName} after error: ${err.message}`);
      await sleep(3000 * attempt);
    }
  }

  const parsed = JSON.parse(response.text);
  const now = new Date().toISOString();

  return {
    slug: candidate.slug,
    name: parsed.name,
    tagline: parsed.tagline,
    summary: parsed.summary,
    category: VALID_CATEGORIES.includes(parsed.category) ? parsed.category : 'coding-devtools',
    pricingModel: parsed.pricingModel,
    officialUrl: candidate.officialUrl,
    sourcePlatform: candidate.sourcePlatform,
    sourceUrl: candidate.sourceUrl,
    imageUrl: candidate.imageUrl,
    avatarUrl: candidate.avatarUrl,
    tags: parsed.tags.slice(0, 5).map((t) => slugify(t)).filter(Boolean),
    pros: parsed.pros.slice(0, 3),
    cons: parsed.cons.slice(0, 3),
    useCases: parsed.useCases.slice(0, 3),
    quickStartPrompt: {
      title: parsed.quickStartTitle,
      language: parsed.quickStartLanguage,
      code: parsed.quickStartCode,
    },
    openSourceAlternative: {
      name: parsed.altName,
      repoUrl: parsed.altRepoUrl.startsWith('https://') ? parsed.altRepoUrl : candidate.sourceUrl,
      license: parsed.altLicense,
      whyChoose: parsed.altWhyChoose,
      costSavings: parsed.altCostSavings,
    },
    health: candidate.health,
    publishedAt: now,
    updatedAt: now,
  };
}

async function main() {
  const existing = await getExistingSlugs();
  console.log(`Existing tools indexed: ${existing.size}`);

  const [ghTools, hfTools] = await Promise.all([
    fetchTrendingGitHubAI(),
    fetchTrendingHuggingFace(),
  ]);

  const candidates = [...ghTools, ...hfTools].filter(
    (item) => item.slug && !existing.has(item.slug)
  );

  console.log(`New unique candidates found: ${candidates.length}`);
  if (candidates.length === 0) {
    console.log('No new candidates to process today.');
    return;
  }

  if (!GEMINI_API_KEY) {
    console.log('GEMINI_API_KEY is not set. Skipping AI enrichment (dry-run mode).');
    console.log('Top candidates ready for enrichment:', candidates.slice(0, MAX_NEW_PER_RUN).map((c) => c.slug));
    return;
  }

  const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  const batch = candidates.slice(0, MAX_NEW_PER_RUN);
  const newUrls = [];

  let created = 0;
  for (const candidate of batch) {
    try {
      console.log(`Enriching: ${candidate.rawName} (${candidate.sourcePlatform})...`);
      const entry = await enrichWithGemini(ai, candidate);
      const outPath = path.join(TOOLS_DIR, `${entry.slug}.json`);
      await fs.writeFile(outPath, JSON.stringify(entry, null, 2) + '\n', 'utf8');
      newUrls.push(
        `https://world360hub.com/tool/${entry.slug}`,
        `https://world360hub.com/alternatives/${entry.slug}`
      );
      created++;
      // Polite delay to stay well within Gemini Free Tier RPM limits
      await sleep(2500);
    } catch (err) {
      console.error(`Failed to enrich ${candidate.rawName}:`, err.message);
    }
  }

  console.log(`Done! Created ${created} new tool pages.`);

  if (newUrls.length > 0) {
    newUrls.push(
      'https://world360hub.com/trending',
      'https://world360hub.com/top-open-source-ai-tools'
    );
    try {
      const idxRes = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({
          host: 'world360hub.com',
          key: 'f4a9c2e8b1d740369a5c8e2f1b4d7093',
          keyLocation: 'https://world360hub.com/f4a9c2e8b1d740369a5c8e2f1b4d7093.txt',
          urlList: newUrls,
        }),
      });
      console.log(`IndexNow ping status: ${idxRes.status} (${newUrls.length} URLs submitted)`);
    } catch (err) {
      console.warn('IndexNow ping warning:', err.message);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
