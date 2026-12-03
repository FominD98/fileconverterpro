#!/usr/bin/env node
// scripts/generate_converter_pages_v3.js
//
// Generates the EN converter section from fact-checked data:
//   /en/convert/<pair>/index.html        (PAIRS in converter_data_v3.js)
//   /en/converters/<category>/index.html (CATEGORIES)
//   /en/converters/index.html            (hub)
//   /en/convert/<retired>/index.html     (noindex redirect stubs for conversions the app cannot do)
//
// Usage (from the repo root):
//   node scripts/generate_converter_pages_v3.js                    # uses PRICING_MODE from site_config.js
//   node scripts/generate_converter_pages_v3.js --pricing=freemium # override
//
// Replaces generate_pair_pages_v2.ps1 / generate_category_pages_v2.ps1, whose data contained
// claims the app does not support (EXIF options, output folders, quality slider, EPUB, GIF, ...).

const fs = require("fs");
const path = require("path");
const cfg = require("./site_config");
const { COPY } = require("./pricing_copy");
const D = require("./converter_data_v3");

const ROOT = path.resolve(__dirname, "..");
const argMode = (process.argv.find((a) => a.startsWith("--pricing=")) || "").split("=")[1];
const MODE = argMode || cfg.PRICING_MODE;
if (!COPY[MODE]) throw new Error(`Unknown pricing mode: ${MODE}`);
const P = COPY[MODE];
const { DOMAIN, STORE_URL, SUPPORT_EMAIL, FORMAT_COUNT } = cfg;
const F = D.FORMATS;

const PAIR_BY_SLUG = Object.fromEntries(D.PAIRS.map((p) => [p.slug, p]));
const CAT_BY_SLUG = Object.fromEntries(D.CATEGORIES.map((c) => [c.slug, c]));
const warnings = [];

// ---------------------------------------------------------------- helpers
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const stripTags = (s) => String(s).replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;
const fromLabel = (p) => p.fromLabel || F[p.from].label;
const toLabel = (p) => p.toLabel || F[p.to].label;
const uiLabel = (k) => ({ MD: "MARKDOWN", WEBP: "WEBP", WEBM: "WEBM" }[k] || k);
const tierOf = (p) => D.tierFor(p.from, p.to);
const pairLabel = (p) => p.label || `${fromLabel(p)} to ${toLabel(p)}`;
const topicOf = (p) => p.topic || `convert ${fromLabel(p)} to ${toLabel(p)}`;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const isMedia = (k) => ["video", "audio"].includes(F[k].group);
const pairUrl = (slug) => `/en/convert/${slug}/`;
const shortCat = (c) => { const s = c.name.replace(/ Converter$/, ""); return s === "PDF" ? "PDF" : s.toLowerCase(); };

function write(rel, html) {
  const out = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html, "utf8");
}

function checkLen(kind, slug, s, min, max) {
  if (s.length < min || s.length > max) warnings.push(`${kind} ${s.length} chars (want ${min}-${max}): ${slug} -> ${s}`);
}

function pairTitle(p) {
  if (p.title) return p.title;
  const base = `Convert ${fromLabel(p)} to ${toLabel(p)} on Windows`;
  const tail = " | File Converter Pro";
  for (const mod of [P.titleModifier[tierOf(p)], "Offline", "Private"]) {
    const t = `${base} — ${mod}${tail}`;
    if (t.length <= 70) return t;
  }
  return base + tail;
}

// ---------------------------------------------------------------- layout
function head({ title, desc, canonical, ogType = "website", schemas, robots = "index,follow", extraHead = "", hreflang = true }) {
  const alternates = hreflang
    ? `\n    <link rel="alternate" hreflang="en" href="${canonical}">\n    <link rel="alternate" hreflang="x-default" href="${canonical}">`
    : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <!-- TODO(analytics): add the GA4 gtag.js snippet here once a GA4 property exists (Measurement ID G-XXXXXXXXXX). Do not invent an ID. -->
    <!-- TODO(search-console): add <meta name="google-site-verification" content="..."> here, or verify the domain via DNS in Google Search Console. -->
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}">
    <meta name="robots" content="${robots}">
    <meta property="og:type" content="${ogType}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(desc)}">
    <meta property="og:image" content="${DOMAIN}/assets/images/og-image.png">
    <meta property="og:locale" content="en_US">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:url" content="${canonical}">
    <meta name="twitter:title" content="${esc(title)}">
    <meta name="twitter:description" content="${esc(desc)}">
    <meta name="twitter:image" content="${DOMAIN}/assets/images/og-image.png">
    <link rel="canonical" href="${canonical}">${alternates}
    <link rel="icon" type="image/png" href="/assets/images/icon.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/assets/css/styles.css">
    <link rel="stylesheet" href="/assets/css/blog.css">
    <link rel="stylesheet" href="/assets/css/seo-pages.css">
${extraHead}${schemas.map((s) => "    " + ld(s)).join("\n")}
</head>`;
}

function header() {
  return `    <header class="header">
        <nav class="nav container">
            <div class="nav__logo">
                <a href="/en/"><img src="/assets/images/icon.png" alt="File Converter Pro logo" width="50" height="50"><span class="nav__logo-text">File Converter Pro</span></a>
            </div>
            <ul class="nav__menu">
                <li><a href="/en/" class="nav__link">Home</a></li>
                <li><a href="/en/converters/" class="nav__link">Converters</a></li>
                <li><a href="/blog/en/" class="nav__link">Blog</a></li>
                <li><a href="/en/#pricing" class="nav__link">Pricing</a></li>
            </ul>
            <div class="nav__actions">
                <a href="${STORE_URL}" class="btn btn--primary" target="_blank" rel="noopener">${esc(P.navCta)}</a>
                <button class="mobile-menu-toggle" id="mobileMenuToggle" aria-label="Toggle menu">
                    <span></span><span></span><span></span>
                </button>
            </div>
        </nav>
    </header>
    <div class="mobile-nav" id="mobileNav">
        <ul class="mobile-nav__menu">
            <li><a href="/en/" class="mobile-nav__link">Home</a></li>
            <li><a href="/en/converters/" class="mobile-nav__link">Converters</a></li>
            <li><a href="/blog/en/" class="mobile-nav__link">Blog</a></li>
            <li><a href="/en/#pricing" class="mobile-nav__link">Pricing</a></li>
            <li><a href="${STORE_URL}" class="btn btn--primary btn--full" target="_blank" rel="noopener">${esc(P.navCta)}</a></li>
        </ul>
    </div>`;
}

function footer() {
  const popular = D.POPULAR.slice(0, 10).map((s) => {
    const p = PAIR_BY_SLUG[s];
    return `<a href="${pairUrl(s)}">${esc(pairLabel(p))}</a>`;
  }).join("");
  const cats = D.CATEGORIES.map((c) => `<a href="/en/converters/${c.slug}/">${esc(c.name)}</a>`).join("");
  return `    <footer class="footer">
        <div class="container">
            <div class="footer__content">
                <div class="footer__brand"><img src="/assets/images/icon.png" alt="File Converter Pro logo" width="40" height="40"><span class="footer__brand-text">File Converter Pro</span></div>
            </div>
            <nav class="footer__nav" aria-label="Footer">
                <div class="footer__col"><p class="footer__heading">Popular conversions</p>${popular}</div>
                <div class="footer__col"><p class="footer__heading">Converters</p><a href="/en/converters/">All conversions</a>${cats}</div>
                <div class="footer__col"><p class="footer__heading">File Converter Pro</p><a href="/en/">Home</a><a href="/blog/en/">Blog</a><a href="${STORE_URL}" target="_blank" rel="noopener">Microsoft Store</a><a href="/privacy/">Privacy policy</a><a href="/terms/">Terms of use</a><a href="/refund/">Refund policy</a><a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></div>
            </nav>
            <div class="footer__bottom"><p>${esc(cfg.COPYRIGHT)}</p></div>
        </div>
    </footer>
    <script src="/assets/js/script.js"></script>
</body>
</html>
`;
}

function breadcrumbs(items) {
  const parts = items.map((it, i) => (i < items.length - 1 ? `<a href="${it.href}">${esc(it.name)}</a>` : `<span>${esc(it.name)}</span>`));
  return `    <div class="breadcrumbs container">\n        ${parts.join('\n        <span class="breadcrumb-separator">&gt;</span>\n        ')}\n    </div>`;
}

const breadcrumbSchema = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: DOMAIN + it.href })),
});

const softwareSchema = () => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "File Converter Pro",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Windows 10, Windows 11",
  downloadUrl: STORE_URL,
  offers: { ...P.offer, url: STORE_URL },
});

const faqSchema = (faqs) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: stripTags(f.q), acceptedAnswer: { "@type": "Answer", text: stripTags(f.a) } })),
});

const faqHtml = (faqs) => faqs.map((f, i) => `                        <details class="seo-faq-item"${i === 0 ? " open" : ""}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n");

function privacyFaq(fromKey, label) {
  if (isMedia(fromKey)) {
    return { q: `Are my ${label} files uploaded anywhere?`, a: "No. Conversion runs on your PC with FFmpeg. The only download is FFmpeg itself, the free codec pack, which the app fetches once before the first video or audio conversion; after that no internet connection is needed and your files never leave your computer." };
  }
  return { q: `Are my ${label} files uploaded anywhere?`, a: "No. File Converter Pro converts files on your Windows PC. Nothing is uploaded, no account is needed and the conversion works without an internet connection." };
}

const windowsFaq = { q: "Which Windows versions are supported?", a: "Windows 10 version 1809 (build 17763) or newer and Windows 11, on x64 and x86 PCs. The app is installed from the Microsoft Store." };

// ---------------------------------------------------------------- pair pages
function relatedFor(p) {
  const seen = new Set([p.slug]);
  const out = [];
  const add = (q) => { if (q && !seen.has(q.slug)) { seen.add(q.slug); out.push(q); } };
  if (p.from !== p.to) add(D.PAIRS.find((q) => q.from === p.to && q.to === p.from && q.from !== q.to && !q.fromLabel && !q.toLabel));
  D.PAIRS.filter((q) => q.from === p.from && !q.fromLabel).forEach(add);
  D.PAIRS.filter((q) => q.to === p.to && q.cat === p.cat).forEach(add);
  D.PAIRS.filter((q) => q.cat === p.cat).forEach(add);
  return out.slice(0, 6);
}

function compareTable(p) {
  if (p.from === p.to || p.fromLabel === "Image" || p.fromLabel === "Video") return "";
  const a = F[p.from], b = F[p.to];
  const keys = a.group === b.group
    ? [...new Set([...Object.keys(a.rows), ...Object.keys(b.rows)])]
    : Object.keys(a.rows).filter((k) => k in b.rows);
  const rows = [`<tr><th>File extension</th><td>${esc(a.exts)}</td><td>${esc(b.exts)}</td></tr>`]
    .concat(keys.map((k) => `<tr><th>${esc(k)}</th><td>${esc(a.rows[k] || "—")}</td><td>${esc(b.rows[k] || "—")}</td></tr>`));
  return `                <section>
                    <h2>${esc(a.label)} vs ${esc(b.label)} at a glance</h2>
                    <table class="seo-table seo-table--compare">
                        <thead><tr><th></th><th>${esc(a.label)}</th><th>${esc(b.label)}</th></tr></thead>
                        <tbody>
                            ${rows.join("\n                            ")}
                        </tbody>
                    </table>
                </section>
`;
}

function renderPair(p) {
  const fl = fromLabel(p), tl = toLabel(p), tier = tierOf(p);
  const cat = CAT_BY_SLUG[p.cat];
  const canonical = `${DOMAIN}${pairUrl(p.slug)}`;
  const title = pairTitle(p);
  const desc = `${p.desc} ${P.descTail[tier]}`;
  checkLen("TITLE", p.slug, title, 30, 70);
  checkLen("DESC", p.slug, desc, 140, 160);
  const h1 = p.h1 || `Convert ${fl} to ${tl} on Windows`;
  const media = isMedia(p.from) || isMedia(p.to);

  const targetStep = (p.steps && p.steps[0]) || {
    name: `Choose ${tl} as the target`,
    text: `The source format (${uiLabel(p.from)}) is detected automatically. In the “To” list choose ${uiLabel(p.to)}.`,
  };
  const out = D.ext(p.to);
  const resultText = p.from === "PDF" && (p.to === "JPG" || p.to === "PNG")
    ? `Click Convert and follow the progress in the queue. Each page is saved as its own ${tl} next to the PDF (name_converted_1.${out}, name_converted_2.${out}, …).`
    : `Click Convert and follow the progress in the queue. The ${tl} file is saved next to the original as name_converted.${out}; open it or its folder straight from the queue.`;
  const steps = [
    P.installStep,
    D.addStep(p.from, p.slug),
    targetStep,
    { name: "Convert", text: resultText + (media ? " The very first video or audio conversion downloads FFmpeg once, so keep the internet on for that one." : "") },
  ];

  const facts = p.facts || D.ROUTE_FACTS[D.routeFor(p.from, p.to)](p.from, p.to);
  const faqs = [...(p.faq || []), privacyFaq(p.from, fl), P.faqCost, P.faqBatch, windowsFaq];
  const related = relatedFor(p);
  const crumbs = [
    { name: "Home", href: "/en/" },
    { name: "Converters", href: "/en/converters/" },
    { name: cat.name, href: `/en/converters/${cat.slug}/` },
    { name: pairLabel(p), href: pairUrl(p.slug) },
  ];

  const aboutParas = [];
  if (p.fromLabel !== "Image" && p.fromLabel !== "Video" && p.from !== p.to) aboutParas.push(F[p.from].about, F[p.to].about);
  else aboutParas.push(F[p.to].about);

  const schemas = [
    { "@context": "https://schema.org", "@type": "WebPage", url: canonical, name: h1, description: desc, inLanguage: "en", isPartOf: { "@type": "WebSite", url: `${DOMAIN}/`, name: "File Converter Pro" } },
    breadcrumbSchema(crumbs),
    {
      "@context": "https://schema.org", "@type": "HowTo", name: `How to ${topicOf(p)} on Windows`,
      description: `${cap(topicOf(p))} on a Windows 10 or 11 PC with File Converter Pro.`,
      tool: [{ "@type": "HowToTool", name: "File Converter Pro" }],
      step: steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: stripTags(s.text) })),
    },
    faqSchema(faqs),
    softwareSchema(),
  ];

  const moreFrom = D.PAIRS.filter((q) => q.from === p.from && q.slug !== p.slug && !q.fromLabel).slice(0, 5);
  const sidebarMore = moreFrom.length
    ? `                <div class="sidebar-section">
                    <h3 class="sidebar-section__title">More ${esc(F[p.from].label)} conversions</h3>
                    <ul class="seo-link-list">
${moreFrom.map((q) => `                        <li><a href="${pairUrl(q.slug)}">${esc(pairLabel(q))}</a></li>`).join("\n")}
                    </ul>
                </div>
`
    : "";

  return `${head({ title, desc, canonical, schemas })}
<body>
${header()}
${breadcrumbs(crumbs)}
    <section class="seo-hero">
        <div class="container">
            <span class="seo-pill">${esc(p.pill || `${fl} → ${tl}`)}</span>
            <h1 class="seo-hero__title">${esc(h1)}</h1>
            <p class="seo-hero__subtitle">${esc(p.lead)}</p>
            <div class="seo-hero__actions">
                <a href="${STORE_URL}" class="btn btn--primary" target="_blank" rel="noopener">${esc(P.heroCta)}</a>
                <a href="/en/converters/${cat.slug}/" class="btn btn--secondary">${esc(cat.name)}</a>
            </div>
            <p class="seo-hero__price">${esc(P.priceLine)}</p>
        </div>
    </section>
    <section class="seo-page-section">
        <div class="container seo-layout">
            <article class="seo-content">
                <section>
                    <h2>Why ${esc(topicOf(p))}?</h2>
${p.why.map((w) => `                    <p>${w}</p>`).join("\n")}
                </section>
                <section>
                    <h2>How to ${esc(topicOf(p))} in File Converter Pro</h2>
                    <ol>
${steps.map((s) => `                        <li><strong>${esc(s.name)}.</strong> ${esc(s.text)}</li>`).join("\n")}
                    </ol>
                </section>
                <section>
                    <h2>What you get</h2>
                    <ul>
${facts.map((f) => `                        <li>${f}</li>`).join("\n")}
                    </ul>
                </section>
${compareTable(p)}                <section>
                    <h2>About the formats</h2>
${aboutParas.map((a) => `                    <p>${esc(a)}</p>`).join("\n")}
                </section>
                <section class="seo-tier seo-tier--${tier}">
                    <h2>${esc(P.tierHeading)}</h2>
                    <p>${esc(P.tierBox[tier])}</p>
                </section>
                <section>
                    <h2>Related conversions</h2>
                    <ul class="seo-link-list">
${related.map((q) => `                        <li><a href="${pairUrl(q.slug)}">${esc(q.label || `Convert ${fromLabel(q)} to ${toLabel(q)}`)}</a></li>`).join("\n")}
                        <li><a href="/en/converters/${cat.slug}/">All ${esc(shortCat(cat))} conversions</a></li>
                        <li><a href="/en/converters/">Every supported conversion</a></li>
                    </ul>
                </section>
                <section>
                    <h2>FAQ</h2>
                    <div class="seo-faq">
${faqHtml(faqs)}
                    </div>
                </section>
                <section class="seo-cta">
                    <h2>${esc(cap(topicOf(p)))} on your PC</h2>
                    <p>${esc(P.ctaNote)}</p>
                    <p><a href="${STORE_URL}" class="btn btn--primary" target="_blank" rel="noopener">${esc(P.ctaButton)}</a></p>
                </section>
            </article>
            <aside class="seo-sidebar">
                <div class="sidebar-section">
                    <h3 class="sidebar-section__title">Quick facts</h3>
                    <ul class="seo-checklist">
                        <li>${esc(p.label || `${fl} → ${tl}`)} on Windows 10 &amp; 11</li>
                        <li>${media ? "Runs on your PC (FFmpeg, one-time download)" : "Runs on your PC — no upload"}</li>
                        <li>Saved next to the original</li>
                        <li>${esc(P.tierFact[tier])}</li>
                    </ul>
                </div>
${sidebarMore}                <div class="sidebar-section">
                    <h3 class="sidebar-section__title">Get the app</h3>
                    <a href="${STORE_URL}" class="btn btn--primary btn--full" target="_blank" rel="noopener">${esc(P.heroCta)}</a>
                </div>
            </aside>
        </div>
    </section>
${footer()}`;
}

// ---------------------------------------------------------------- category pages
function conversionsIn(cat) {
  return D.allConversions().filter((c) => cat.groupFilter(c));
}

function pageForConversion(c) {
  return D.PAIRS.find((p) => p.from === c.from && p.to === c.to && !p.fromLabel && !p.toLabel)
    || D.PAIRS.find((p) => p.from === c.from && p.to === c.to);
}

function matrixHtml(convs) {
  const bySource = new Map();
  for (const c of convs) {
    if (!bySource.has(c.from)) bySource.set(c.from, []);
    bySource.get(c.from).push(c);
  }
  const order = Object.values(D.GROUPS).flat();
  const rows = [...bySource.entries()].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])).map(([from, list]) => {
    list.sort((a, b) => order.indexOf(a.to) - order.indexOf(b.to));
    const cells = list.map((c) => {
      const pg = pageForConversion(c);
      const label = esc(F[c.to].label);
      const pro = MODE === "freemium" && D.tierFor(c.from, c.to) === "pro" ? ' <span class="seo-badge">3 free/day</span>' : "";
      return (pg ? `<a href="${pairUrl(pg.slug)}">${label}</a>` : label) + pro;
    });
    return `<tr><th>${esc(F[from].label)}</th><td>${cells.join(", ")}</td></tr>`;
  });
  return `<table class="seo-table seo-table--matrix">
                        <thead><tr><th>From</th><th>To</th></tr></thead>
                        <tbody>
                            ${rows.join("\n                            ")}
                        </tbody>
                    </table>`;
}

function renderCategory(cat) {
  const canonical = `${DOMAIN}/en/converters/${cat.slug}/`;
  const desc = `${cat.descCore} ${P.descTail.free}`;
  checkLen("TITLE", cat.slug, cat.title, 30, 70);
  checkLen("DESC", cat.slug, desc, 140, 160);
  const convs = conversionsIn(cat);
  const featured = cat.featured.map((s) => PAIR_BY_SLUG[s]);
  const faqs = [...cat.faq, privacyFaq(cat.slug === "video-converter" ? "MP4" : cat.slug === "audio-converter" ? "MP3" : "PNG", "files"), P.faqCost, P.faqBatch];
  const crumbs = [{ name: "Home", href: "/en/" }, { name: "Converters", href: "/en/converters/" }, { name: cat.name, href: `/en/converters/${cat.slug}/` }];
  const schemas = [
    { "@context": "https://schema.org", "@type": "CollectionPage", url: canonical, name: cat.h1, description: desc, inLanguage: "en",
      hasPart: featured.map((p) => ({ "@type": "WebPage", name: p.label || `Convert ${fromLabel(p)} to ${toLabel(p)}`, url: DOMAIN + pairUrl(p.slug) })) },
    breadcrumbSchema(crumbs),
    faqSchema(faqs),
    softwareSchema(),
  ];
  const others = D.CATEGORIES.filter((c) => c.slug !== cat.slug);
  return `${head({ title: cat.title, desc, canonical, schemas })}
<body>
${header()}
${breadcrumbs(crumbs)}
    <section class="seo-hero">
        <div class="container">
            <span class="seo-pill">${convs.length} conversions</span>
            <h1 class="seo-hero__title">${esc(cat.h1)}</h1>
            <p class="seo-hero__subtitle">${esc(cat.descCore)}</p>
            <div class="seo-hero__actions">
                <a href="${STORE_URL}" class="btn btn--primary" target="_blank" rel="noopener">${esc(P.heroCta)}</a>
                <a href="/en/converters/" class="btn btn--secondary">All converters</a>
            </div>
            <p class="seo-hero__price">${esc(P.priceLine)}</p>
        </div>
    </section>
    <section class="seo-page-section">
        <div class="container seo-layout">
            <article class="seo-content">
                <section>
                    <h2>What the ${esc(shortCat(cat))} converter does</h2>
${cat.intro.map((t) => `                    <p>${esc(t)}</p>`).join("\n")}
                </section>
                <section>
                    <h2>Popular ${esc(shortCat(cat))} conversions</h2>
                    <div class="seo-card-grid">
${featured.map((p) => `                        <a class="seo-card" href="${pairUrl(p.slug)}"><h3>${esc(pairLabel(p))}</h3><p>${esc(p.lead)}</p></a>`).join("\n")}
                    </div>
                </section>
                <section>
                    <h2>Every supported ${esc(shortCat(cat))} conversion</h2>
                    <p>The table lists every conversion File Converter Pro can do in this category. Linked formats have a step-by-step guide.${MODE === "freemium" ? " Conversions marked “3 free/day” can be done 3 times a day in the free version; Pro makes them unlimited." : ""}</p>
                    ${matrixHtml(convs)}
                </section>
                <section class="seo-tier">
                    <h2>${esc(P.tierHeading)}</h2>
                    <p>${esc(P.hubPricingPara)}</p>
                </section>
                <section>
                    <h2>FAQ</h2>
                    <div class="seo-faq">
${faqHtml(faqs)}
                    </div>
                </section>
                <section class="seo-cta">
                    <h2>Convert files on your own PC</h2>
                    <p>${esc(P.ctaNote)}</p>
                    <p><a href="${STORE_URL}" class="btn btn--primary" target="_blank" rel="noopener">${esc(P.ctaButton)}</a></p>
                </section>
            </article>
            <aside class="seo-sidebar">
                <div class="sidebar-section">
                    <h3 class="sidebar-section__title">Other converters</h3>
                    <ul class="seo-link-list">
${others.map((c) => `                        <li><a href="/en/converters/${c.slug}/">${esc(c.name)}</a></li>`).join("\n")}
                        <li><a href="/en/converters/">All conversions</a></li>
                    </ul>
                </div>
                <div class="sidebar-section">
                    <h3 class="sidebar-section__title">Get the app</h3>
                    <a href="${STORE_URL}" class="btn btn--primary btn--full" target="_blank" rel="noopener">${esc(P.heroCta)}</a>
                </div>
            </aside>
        </div>
    </section>
${footer()}`;
}

// ---------------------------------------------------------------- hub
function renderHub() {
  const canonical = `${DOMAIN}/en/converters/`;
  const title = `File Converter for Windows — ${FORMAT_COUNT} Formats, Offline | File Converter Pro`;
  const all = D.allConversions();
  const desc = `All conversions in File Converter Pro: ${FORMAT_COUNT} image, PDF, document, data, video and audio formats on Windows 10 & 11. ${P.descTail.free}`;
  checkLen("TITLE", "hub", title, 30, 70);
  checkLen("DESC", "hub", desc, 140, 160);
  const faqs = [
    { q: "Which formats does File Converter Pro support?", a: `${FORMAT_COUNT} formats. ` + Object.entries(D.GROUPS).map(([g, ks]) => `${g[0].toUpperCase() + g.slice(1)}: ${ks.map((k) => F[k].label).join(", ")}`).join(". ") + "." },
    { q: "Does it need an internet connection?", a: "Only for installing from the Microsoft Store and, if you convert video or audio, for a one-time download of FFmpeg (the free codec pack). All conversions run on your PC and files are never uploaded." },
    { q: "What can't it do?", a: "There is no OCR for scanned PDFs, no merging/splitting/compressing of PDFs, no EPUB, no SVG to PDF, no video trimming and no legacy .doc/.xls support." },
    P.faqCost,
  ];
  const crumbs = [{ name: "Home", href: "/en/" }, { name: "Converters", href: "/en/converters/" }];
  const schemas = [
    { "@context": "https://schema.org", "@type": "CollectionPage", url: canonical, name: "File Converter for Windows", description: desc, inLanguage: "en",
      hasPart: D.CATEGORIES.map((c) => ({ "@type": "CollectionPage", name: c.name, url: `${DOMAIN}/en/converters/${c.slug}/` })) },
    breadcrumbSchema(crumbs),
    faqSchema(faqs),
    softwareSchema(),
  ];
  const groupNames = { image: "Images", document: "Documents & PDF", data: "Data", video: "Video", audio: "Audio" };
  return `${head({ title, desc, canonical, schemas })}
<body>
${header()}
${breadcrumbs(crumbs)}
    <section class="seo-hero">
        <div class="container">
            <span class="seo-pill">${FORMAT_COUNT} formats · ${all.length} conversions</span>
            <h1 class="seo-hero__title">File Converter for Windows — Every Supported Conversion</h1>
            <p class="seo-hero__subtitle">Images, PDFs, documents, spreadsheets, video and audio — converted on your own Windows 10 or 11 PC, never uploaded.</p>
            <div class="seo-hero__actions">
                <a href="${STORE_URL}" class="btn btn--primary" target="_blank" rel="noopener">${esc(P.heroCta)}</a>
                <a href="/en/" class="btn btn--secondary">Product overview</a>
            </div>
            <p class="seo-hero__price">${esc(P.priceLine)}</p>
        </div>
    </section>
    <section class="seo-page-section">
        <div class="container seo-layout">
            <article class="seo-content">
                <section>
                    <h2>Converter categories</h2>
                    <div class="seo-card-grid">
${D.CATEGORIES.map((c) => `                        <a class="seo-card" href="/en/converters/${c.slug}/"><h3>${esc(c.name)}</h3><p>${esc(c.descCore)}</p></a>`).join("\n")}
                    </div>
                </section>
                <section>
                    <h2>Popular conversions</h2>
                    <ul class="seo-link-list seo-link-list--columns">
${D.POPULAR.map((s) => { const p = PAIR_BY_SLUG[s]; return `                        <li><a href="${pairUrl(s)}">${esc(pairLabel(p))}</a></li>`; }).join("\n")}
                    </ul>
                </section>
                <section>
                    <h2>All supported formats (${FORMAT_COUNT})</h2>
                    <table class="seo-table">
                        <tbody>
${Object.entries(D.GROUPS).map(([g, ks]) => `                            <tr><th>${groupNames[g]} (${ks.length})</th><td>${ks.map((k) => esc(F[k].label)).join(", ")}</td></tr>`).join("\n")}
                        </tbody>
                    </table>
                    <p>JPG covers .jpg, .jpeg and .jfif files; HEIC covers .heic and .heif; TS covers .ts, .mts and .m2ts. HEIC, MPG, VOB, FLV, TS, 3GP, M4V, WMA, AIFF and AMR are input formats. JPG, PNG, WebP, BMP, TIFF and AVIF can also be compressed or resized without changing the format. Video and audio conversion use FFmpeg, which the app downloads once on first use.</p>
                </section>
                <section>
                    <h2>Every conversion guide</h2>
                    <div class="seo-guide-index">
${D.CATEGORIES.map((c) => `                        <div><h3>${esc(c.name)}</h3><ul class="seo-link-list">${D.PAIRS.filter((p) => p.cat === c.slug).map((p) => `<li><a href="${pairUrl(p.slug)}">${esc(pairLabel(p))}</a></li>`).join("")}</ul></div>`).join("\n")}
                    </div>
                </section>
                <section class="seo-tier">
                    <h2>${esc(P.tierHeading)}</h2>
                    <p>${esc(P.hubPricingPara)}</p>
                </section>
                <section>
                    <h2>FAQ</h2>
                    <div class="seo-faq">
${faqHtml(faqs)}
                    </div>
                </section>
            </article>
            <aside class="seo-sidebar">
                <div class="sidebar-section">
                    <h3 class="sidebar-section__title">Quick facts</h3>
                    <ul class="seo-checklist">
                        <li>${FORMAT_COUNT} formats, ${all.length} conversion paths</li>
                        <li>Files never leave your PC</li>
                        <li>Video/audio: FFmpeg downloaded once</li>
                        <li>Windows 10 (1809+) &amp; 11</li>
                    </ul>
                </div>
                <div class="sidebar-section">
                    <h3 class="sidebar-section__title">Get the app</h3>
                    <a href="${STORE_URL}" class="btn btn--primary btn--full" target="_blank" rel="noopener">${esc(P.heroCta)}</a>
                </div>
            </aside>
        </div>
    </section>
${footer()}`;
}

// ---------------------------------------------------------------- retired stubs
function renderRetired(r) {
  const target = DOMAIN + r.to;
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>This conversion is not supported | File Converter Pro</title>
    <meta name="description" content="${esc(r.reason)}">
    <meta name="robots" content="noindex, follow">
    <link rel="canonical" href="${target}">
    <meta http-equiv="refresh" content="0; url=${r.to}">
    <link rel="icon" type="image/png" href="/assets/images/icon.png">
    <link rel="stylesheet" href="/assets/css/styles.css">
</head>
<body>
    <main class="container" style="padding:4rem 1rem">
        <h1>This conversion is not supported</h1>
        <p>${esc(r.reason)}</p>
        <p><a href="${r.to}">Continue to the supported conversions</a></p>
    </main>
    <script>location.replace(${JSON.stringify(r.to)});</script>
</body>
</html>
`;
}

// ---------------------------------------------------------------- legal pages (/privacy/, /terms/)
function renderLegal(page) {
  const canonical = `${DOMAIN}/${page.slug}/`;
  checkLen("TITLE", page.slug, page.title, 20, 70);
  checkLen("DESC", page.slug, page.desc, 100, 160);
  const crumbs = [{ name: "Home", href: "/en/" }, { name: page.h1, href: `/${page.slug}/` }];
  const schemas = [
    { "@context": "https://schema.org", "@type": "WebPage", url: canonical, name: page.h1, description: page.desc, inLanguage: "en", dateModified: "2026-12-03",
      isPartOf: { "@type": "WebSite", url: `${DOMAIN}/`, name: "File Converter Pro" } },
    breadcrumbSchema(crumbs),
  ];
  return `${head({ title: page.title, desc: page.desc, canonical, schemas, hreflang: false })}
<body>
${header()}
${breadcrumbs(crumbs)}
    <section class="seo-page-section">
        <div class="container">
            <article class="seo-content seo-legal">
                <h1 class="seo-hero__title">${esc(page.h1)}</h1>
                <p class="seo-legal__updated">Last updated: ${esc(page.updated)}</p>
${page.sections.map((s) => `                <section>
                    <h2>${esc(s.h)}</h2>
                    ${s.html}
                </section>`).join("\n")}
            </article>
        </div>
    </section>
${footer()}`;
}

// ---------------------------------------------------------------- main
function main() {
  for (const p of D.PAIRS) {
    if (!D.routeFor(p.from, p.to)) throw new Error(`Pair not supported by the app model: ${p.slug}`);
    write(`en/convert/${p.slug}/index.html`, renderPair(p));
  }
  for (const c of D.CATEGORIES) write(`en/converters/${c.slug}/index.html`, renderCategory(c));
  write("en/converters/index.html", renderHub());
  for (const r of D.RETIRED) write(`en/convert/${r.slug}/index.html`, renderRetired(r));
  const { PRIVACY, TERMS, REFUND } = require("./legal_pages");
  for (const page of [PRIVACY, TERMS, REFUND]) write(`${page.slug}/index.html`, renderLegal(page));

  console.log(`Pricing mode: ${MODE}`);
  console.log(`Wrote ${D.PAIRS.length} pair pages, ${D.CATEGORIES.length} category pages, 1 hub, ${D.RETIRED.length} retired stubs.`);
  console.log(`Supported conversion paths in the app model: ${D.allConversions().length}`);
  if (warnings.length) {
    console.log(`\n${warnings.length} length warning(s):`);
    warnings.forEach((w) => console.log("  " + w));
    process.exitCode = 1;
  }
}

main();
