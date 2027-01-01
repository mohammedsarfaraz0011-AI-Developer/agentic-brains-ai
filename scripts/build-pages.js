// scripts/build-pages.js: writes the words into the HTML, so search engines and AI assistants can read them without running JavaScript.
// Run `npm run build:pages` after changing content.js or pages.js. `npm test` fails if it was forgotten.
// 1. fills the marked lists in public/index.html (app.js replaces them with the full versions in the browser)
// 2. writes one HTML file for each page in scripts/pages.js   3. writes sitemap.xml and llms.txt
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CONTENT as C } from '../public/content.js';
import { PAGES, UPDATED } from './pages.js';

const SITE = 'https://agenticbrainsai.com', NAME = 'Agentic Brains AI', PUB = new URL('../public/', import.meta.url);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = s => s.replace(/[“”]/g, '"').replace(/’/g, "'");
const ld = graph => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;

/* ---------- structured data: only facts that are also visible on the site ---------- */
const ORG = `${SITE}/#organization`;
const DESC = 'Agentic Brains AI is an AI automation agency in Hyderabad, India. It builds AI agents that answer customers on WhatsApp, book appointments, follow up with leads, create content and process invoices.';
const org = {
  '@type': ['Organization', 'ProfessionalService'], '@id': ORG, name: NAME, url: `${SITE}/`, description: DESC,
  logo: { '@type': 'ImageObject', url: `${SITE}/media/logo.png`, width: 512, height: 512 }, image: `${SITE}/media/share.jpg`,
  email: C.contact.email, telephone: C.contact.phoneIntl,
  address: { '@type': 'PostalAddress', streetAddress: C.contact.street, addressLocality: 'Hyderabad', addressRegion: 'Telangana', postalCode: C.contact.postcode, addressCountry: 'IN' },
  areaServed: ['India', 'United States', 'United Kingdom', 'Australia'].map(name => ({ '@type': 'Country', name })),
  knowsLanguage: ['en', 'hi', 'te'], sameAs: Object.values(C.social).filter(Boolean),
  knowsAbout: ['AI agents', 'WhatsApp automation', 'Appointment booking automation', 'Lead generation automation', 'n8n', 'LangGraph'],
  contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: C.contact.phoneIntl, email: C.contact.email },
};
const website = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: NAME, inLanguage: 'en', publisher: { '@id': ORG } };
const faqLd = (url, faq) => ({ '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: plain(q), acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) });
const homeLd = [
  { ...org, hasOfferCatalog: { '@type': 'OfferCatalog', name: 'AI automation services', itemListElement: C.services.map(([, n, d]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: n, description: plain(d), provider: { '@id': ORG } } })) } },
  website,
  { '@type': 'WebPage', '@id': `${SITE}/#webpage`, url: `${SITE}/`, name: 'AI Automation Agency in Hyderabad | Agentic Brains AI', isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': ORG }, dateModified: UPDATED, inLanguage: 'en' },
  faqLd(`${SITE}/`, C.faq),
];

/* ---------- home page lists ---------- */
const pageNav = PAGES.map(p => `<a href="/${p.slug}">${esc(p.nav)}</a>`).join('');
const pair = (l, h) => l.map(([t, d]) => `<li><${h}>${esc(t)}</${h}><p>${esc(d)}</p></li>`).join('');
const blocks = {
  ld: ld(homeLd),
  mainNav: C.menu.map(([t, h]) => `<div class="top"><a href="${h}">${esc(t)}</a></div>`).join(''),
  footNav: C.menu.slice(1).map(([t, h]) => `<a href="${h}">${esc(t)}</a>`).join(''),
  outcomes: C.outcomes.map(t => `<li>${esc(t)}</li>`).join(''),
  plist: C.products.map(([, t, d, h]) => `<li><a href="${h}"><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></a></li>`).join(''),
  svc: C.services.map(([, t, d], n) => `<li id="svc-${n}"><a href="#contact"><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></a></li>`).join(''),
  panel: C.industries.map(([t, , d, , more]) => `<h3>${esc(t)}</h3><p>${esc(d)}</p>${more ? `<a class="go" href="${more[1]}">${esc(more[0])}</a>` : ''}`).join(''),
  builds: C.builds.map(b => `<article><div><h3>${esc(b.title)}</h3><p class="tags">${b.tags.map(t => `<mark>${esc(t)}</mark>`).join('')}</p></div>${[['The problem', b.problem], ['What we built', b.built], ['What it does', b.does]].map(([h, t]) => `<div><h4>${h}</h4><p>${esc(t)}</p></div>`).join('')}</article>`).join(''),
  stack: C.stack.map(t => `<li>${esc(t)}</li>`).join(''),
  how: pair(C.how, 'h4'), rules: pair(C.rules, 'h4'),
  reads: C.reads.map(([t, d]) => `<article><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join(''),
  faqs: C.faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join(''),
  pageNav,
};
function home(html) {
  for (const [id, body] of Object.entries(blocks)) {
    const re = new RegExp(`(<!--b:${id}-->)[\\s\\S]*?(<!--/b-->)`);
    if (!re.test(html)) throw new Error(`index.html has no marker for ${id}`);
    html = html.replace(re, (_, a, b) => a + body + b);
  }
  return html;
}

/* ---------- search pages ---------- */
const svg = (d, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ARROW = svg('M5 12h14M13 6l6 6-6 6'), PHONE = svg('M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z'), PLUS = svg('M12 5v14M5 12h14'), PIN = svg('M12 21c-4-5-7-8-7-11a7 7 0 0 1 14 0c0 3-3 6-7 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z'), MAIL = svg('M3 6h18v12H3zM3 7l9 7 9-7');
const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 5v22M16 8c-2-3-7-2-7 1-3 0-4 4-2 6-2 2-1 6 2 6 0 4 5 5 7 2M16 8c2-3 7-2 7 1 3 0 4 4 2 6 2 2 1 6-2 6 0 4-5 5-7 2M9 15h3M20 15h3"/><circle cx="16" cy="16" r="2"/></svg>';
const brand = `<a class="brand" href="/" aria-label="${NAME}, home">${LOGO}<span><b>${NAME}</b><small>AI automation agency</small></span></a>`;
const menu = C.menu.map(([t, h]) => [t, h === '#top' ? '/' : '/' + h]);
const tel = `tel:${C.contact.phoneIntl}`;

const section = s => `<section><h2>${esc(s.h)}</h2><div>${[
  ...(s.p || []).map(t => `<p>${esc(t)}</p>`),
  s.list ? `<ul>${s.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '',
  s.steps ? `<ol>${s.steps.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>` : '',
  s.table ? `<div class="tw" tabindex="0" role="region" aria-label="${esc(s.h)}"><table><thead><tr>${s.table.head.map(t => t ? `<th scope="col">${esc(t)}</th>` : '<td></td>').join('')}</tr></thead><tbody>${s.table.rows.map(([t, ...r]) => `<tr><th scope="row">${esc(t)}</th>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '',
].join('')}</div></section>`;

function page(p) {
  const url = `${SITE}/${p.slug}`, others = PAGES.filter(x => x !== p);
  const graph = [org, website,
    { '@type': p.type || 'WebPage', '@id': `${url}#webpage`, url, name: p.title, description: p.description, isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': p.service ? `${url}#service` : ORG }, breadcrumb: { '@id': `${url}#breadcrumb` }, dateModified: UPDATED, inLanguage: 'en' },
    { '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [['Home', `${SITE}/`], [p.nav, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    ...(p.service ? [{ '@type': 'Service', '@id': `${url}#service`, name: p.service, serviceType: p.service, description: plain(p.answer), url, provider: { '@id': ORG }, areaServed: org.areaServed }] : []),
    ...(p.faq.length ? [faqLd(url, p.faq)] : [])];
  return `<!DOCTYPE html>
<!-- Written by scripts/build-pages.js. Change the words in scripts/pages.js, then run: npm run build:pages -->
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(p.title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${esc(p.description)}">
<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large">
<meta name="theme-color" content="#000000">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/media/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A lake at night with a glowing brain of light above the water and the word Tireless around it">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/media/logo.png">
<link rel="preload" href="/fonts/hanken-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">
${ld(graph)}
</head>
<body class="lp">
<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  ${brand}
  <nav aria-label="Main">${menu.map(([t, h]) => `<div class="top"><a href="${h}">${esc(t)}</a></div>`).join('')}</nav>
  <a class="btn line phone" href="${tel}" aria-label="Call +91 82972 73130">${PHONE}<span>+91 82972 73130</span></a>
  <a class="btn" href="/#plan"><span class="long">Get my automation plan</span><span class="short">Get a plan</span>${ARROW}</a>
</header>
<main id="main">
<section class="black lphead">
  <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span aria-current="page">${esc(p.nav)}</span></nav>
  <h1>${esc(p.h1)}</h1>
  <p class="answer">${esc(p.answer)}</p>
  <p class="acts"><a class="btn" href="/#plan">See a live demo ${ARROW}</a><a class="text" href="${tel}">Call 82972 73130</a></p>
</section>
<div class="paper lpbody">
${p.sections.map(section).join('\n')}${p.related ? `\n<section><h2>Read next</h2><div><ul class="next">${p.related.map(([s, why]) => `<li><a href="/${s}">${esc(PAGES.find(x => x.slug === s).nav)}</a>: ${esc(why)}.</li>`).join('')}</ul></div></section>` : ''}
</div>
${p.faq.length ? `<section class="paper faq lpfaq"><header><h2>Common questions</h2></header><div>${p.faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${esc(q)}${PLUS}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>` : ''}
<section class="black lpnext">
  <h2>Tell us what should run <em>while you sleep</em></h2>
  <p>We reply with a short plan: what to automate first, what it needs and what it costs.</p>
  <p class="acts"><a class="btn" href="/#plan">Get my automation plan ${ARROW}</a><a class="text" href="mailto:${C.contact.email}">${C.contact.email}</a></p>
</section>
</main>
<footer>
  <div class="foot-brand">${brand}</div>
  <address class="foot-at"><b>${NAME}</b><p>${PIN}${C.contact.street}, Hyderabad, Telangana ${C.contact.postcode}</p><a href="${tel}">${PHONE}+91 82972 73130</a><a href="mailto:${C.contact.email}">${MAIL}${C.contact.email}</a></address>
  <div class="foot-end"><div class="foot-links"><nav aria-label="More pages"><a href="/">Home</a>${others.map(x => `<a href="/${x.slug}">${esc(x.nav)}</a>`).join('')}<a href="${C.social.LinkedIn}" rel="noopener">LinkedIn</a></nav></div><p>© ${UPDATED.slice(0, 4)} ${NAME}. All Rights Reserved.</p><p><a href="/privacy">Privacy Policy</a></p></div>
</footer>
</body>
</html>
`;
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', ...PAGES.map(p => p.slug), 'privacy'].map(s => `  <url><loc>${SITE}/${s}</loc><lastmod>${UPDATED}</lastmod></url>`).join('\n')}
</urlset>
`;
const llms = `# ${NAME}

> ${DESC}

- Based in: Hyderabad, Telangana, India
- Works with: businesses across India, and remote projects from the US, UK and Australia
- Languages: English, Hindi, Telugu and Hinglish
- Contact: ${C.contact.email}, ${C.contact.phoneIntl}

## Pages

- [Home](${SITE}/): every product, service, industry and answer on one page
${PAGES.map(p => `- [${p.nav}](${SITE}/${p.slug}): ${p.description}`).join('\n')}

## Services

${C.services.map(([, n, d]) => `- ${n}: ${d}`).join('\n')}

## Questions and answers

${C.faq.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n')}
`;

// Every generated file and what should be in it. test/pages.test.js compares this with the files on disk.
export const files = () => ({ 'index.html': home(readFileSync(new URL('index.html', PUB), 'utf8')), ...Object.fromEntries(PAGES.map(p => [`${p.slug}.html`, page(p)])), 'sitemap.xml': sitemap, 'llms.txt': llms });

if (process.argv[1] === fileURLToPath(import.meta.url)) for (const [name, text] of Object.entries(files())) { writeFileSync(new URL(name, PUB), text); console.log('wrote public/' + name); }
