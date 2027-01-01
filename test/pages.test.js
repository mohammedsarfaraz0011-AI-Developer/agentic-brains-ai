// Checks the generated pages: up to date, valid structured data, working links.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, existsSync } from 'node:fs';
import { files } from '../scripts/build-pages.js';
const PUB = new URL('../public/', import.meta.url), all = files(), pages = Object.entries(all).filter(([n]) => n.endsWith('.html'));

test('generated files are up to date (if not, run npm run build:pages)', () => {
  for (const [name, text] of Object.entries(all)) assert.ok(readFileSync(new URL(name, PUB), 'utf8') === text, `public/${name} is out of date`);
});
test('each page has one h1, its own title and description, a canonical and valid structured data', () => {
  const seen = new Set();
  for (const [name, html] of pages) {
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, `${name} h1`);
    for (const re of [/<title>(.+?)<\/title>/, /<meta name="description" content="(.+?)">/, /<link rel="canonical" href="(.+?)">/]) { const v = html.match(re)?.[1]; assert.ok(v && !seen.has(v), `${name} ${re}`); seen.add(v); }
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'];
    const ids = new Set(graph.map(x => x['@id'])); assert.equal(ids.size, graph.length, `${name} ids`);
    // answers in the structured data must be visible on the page
    const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/[“”]/g, '"').replace(/’/g, "'").replace(/&quot;/g, '"');
    for (const q of graph.find(x => x['@type'] === 'FAQPage')?.mainEntity ?? []) assert.ok(text.includes(q.acceptedAnswer.text), `${name}: ${q.name}`);
  }
});
test('the address in the structured data is the one on the home page', () => {
  const org = JSON.parse(all['index.html'].match(/ld\+json">(.+?)<\/script>/)[1])['@graph'][0].address;
  assert.ok(all['index.html'].includes(`${org.streetAddress}, Hyderabad, Telangana ${org.postalCode}</p>`));
});
test('links between pages and to files work', () => {
  const ids = new Set([...all['index.html'].matchAll(/id="([^"]+)"/g)].map(m => m[1]));
  for (const [name, html] of pages) for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const [path, hash] = href.split('#'), file = path === '/' ? 'index.html' : path.slice(1);
    assert.ok(existsSync(new URL(file, PUB)) || existsSync(new URL(file + '.html', PUB)), `${name} links to ${href}`);
    if (hash) assert.ok(ids.has(hash), `${name} links to ${href}`);
  }
});
