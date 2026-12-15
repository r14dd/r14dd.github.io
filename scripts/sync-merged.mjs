#!/usr/bin/env node
// Rewrites each openSource `merged:` count and each project badge `count:` in
// src/data/profile.ts from GitHub and crates.io. Run in CI before the build;
// the result is deployed, not committed. A failed lookup leaves the hand-set
// number alone, so the build never breaks on it.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = fileURLToPath(new URL('../src/data/profile.ts', import.meta.url));
const headers = { Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

let src = readFileSync(file, 'utf8');
const entry = /url: 'https:\/\/github\.com\/([^/]+\/[^/]+)\/pulls[^']*',\n\s+merged: (\d+),/g;

for (const [whole, repo, old] of [...src.matchAll(entry)]) {
  try {
    const q = encodeURIComponent(`repo:${repo} is:pr is:merged author:r14dd`);
    const res = await fetch(`https://api.github.com/search/issues?q=${q}&per_page=1`, { headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { total_count: n } = await res.json();
    src = src.replace(whole, whole.replace(`merged: ${old},`, `merged: ${n},`));
    console.log(`${repo}: ${old} -> ${n}`);
  } catch (e) {
    console.warn(`${repo}: kept ${old} (${e.message})`);
  }
}

// Badge counts: stars for a GitHub `api:` url, downloads for a crates.io one.
const badge = /api: '([^']+)',\n\s+count: (\d+),/g;
for (const [whole, api, old] of [...src.matchAll(badge)]) {
  try {
    const github = new URL(api).hostname === 'api.github.com';
    const res = await fetch(api, { headers: github ? headers : { 'User-Agent': 'site-build' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const n = github ? data.stargazers_count : data.crate?.downloads;
    if (!Number.isInteger(n)) throw new Error('no count in the response');
    src = src.replace(whole, whole.replace(`count: ${old},`, `count: ${n},`));
    console.log(`${api}: ${old} -> ${n}`);
  } catch (e) {
    console.warn(`${api}: kept ${old} (${e.message})`);
  }
}
writeFileSync(file, src);

// Flag upstream repos with merged PRs that have no openSource entry. Course
// and hackathon orgs are not upstream work; add new ones here if they show up.
const NOT_UPSTREAM = ['cse442-at-ub', 'xsolla-baku-gametech-hackathon', 'aykhanstoic', 'ratatui'];
const listed = new Set([...src.matchAll(entry)].map((m) => m[1].toLowerCase()));
// An entry whose url searches a whole org (org%3Aratatui) covers every repo in it.
const listedOrgs = new Set([...src.matchAll(/org%3A([\w-]+)/g)].map((m) => m[1].toLowerCase()));
try {
  const q = encodeURIComponent('author:r14dd is:pr is:merged -user:r14dd');
  const res = await fetch(`https://api.github.com/search/issues?q=${q}&per_page=100`, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { items } = await res.json();
  const repos = new Set(items.map((i) => i.repository_url.split('/repos/')[1].toLowerCase()));
  for (const repo of repos) {
    const org = repo.split('/')[0];
    if (listed.has(repo) || listedOrgs.has(org) || NOT_UPSTREAM.includes(org)) continue;
    console.log(
      `::warning title=Unlisted merged PRs::${repo} has merged PRs but no openSource entry in profile.ts`,
    );
  }
} catch (e) {
  console.warn(`unlisted-repo check skipped (${e.message})`);
}
