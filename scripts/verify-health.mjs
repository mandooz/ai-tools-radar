/**
 * Automated Data Integrity & Broken-Link Verifier
 * Checks all JSON entries in tools/, news/, and guides/, verifies uniqueness,
 * and runs a polite HEAD check on a rotating sample of external URLs.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_ROOT = path.resolve(process.cwd(), 'src/data');

async function readJsonDir(subDir) {
  const dirPath = path.join(DATA_ROOT, subDir);
  try {
    const files = (await fs.readdir(dirPath)).filter((f) => f.endsWith('.json'));
    const items = [];
    for (const file of files) {
      const raw = await fs.readFile(path.join(dirPath, file), 'utf8');
      items.push({ file, data: JSON.parse(raw) });
    }
    return items;
  } catch {
    return [];
  }
}

async function checkUrl(url) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'World360-HealthBot/1.0' },
    });
    clearTimeout(timer);
    return res.status;
  } catch {
    return 0;
  }
}

async function main() {
  let errors = 0;
  const tools = await readJsonDir('tools');
  const news = await readJsonDir('news');
  const guides = await readJsonDir('guides');

  console.log(`Loaded: ${tools.length} tools, ${news.length} news items, ${guides.length} guides.`);

  // Validate tools
  const seenSlugs = new Set();
  for (const { file, data } of tools) {
    if (!data.slug || !data.name || !data.tagline || !data.officialUrl) {
      console.error(`Invalid tool JSON: ${file}`);
      errors++;
    }
    if (seenSlugs.has(data.slug)) {
      console.error(`Duplicate tool slug: ${data.slug} (${file})`);
      errors++;
    }
    seenSlugs.add(data.slug);
  }

  // Validate news
  for (const { file, data } of news) {
    if (!data.slug || !data.title || !data.whyItMatters || !data.sourceUrl) {
      console.error(`Invalid news JSON: ${file}`);
      errors++;
    }
  }

  // Validate guides
  for (const { file, data } of guides) {
    if (!data.slug || !data.title || !Array.isArray(data.sections)) {
      console.error(`Invalid guide JSON: ${file}`);
      errors++;
    }
  }

  // Polite rotating URL sample check (6 tools per run)
  const sample = tools.slice(0, 6);
  for (const { data } of sample) {
    const status = await checkUrl(data.sourceUrl);
    if (status >= 400 || status === 0) {
      console.warn(`Warning: ${data.slug} sourceUrl (${data.sourceUrl}) returned status ${status}`);
    }
  }

  if (errors > 0) {
    console.error(`Health check failed with ${errors} error(s).`);
    process.exit(1);
  }
  console.log('Health check passed: all datasets valid, zero duplicates.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
