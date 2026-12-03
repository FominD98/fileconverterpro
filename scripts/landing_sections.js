// scripts/landing_sections.js
// Mode-dependent pieces of the multilingual landing pages (root + /<lang>/):
//   - the #pricing section markup (strings come from translations via data-i18n)
//   - the SoftwareApplication and FAQPage JSON-LD (localized per language)
// Used by scripts/generate_localized_landing_pages.js. Pricing mode: scripts/site_config.js.

const cfg = require("./site_config");
const { COPY } = require("./pricing_copy");

const CHECK = `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>`;

function featureList(prefix, count, indent) {
  const pad = " ".repeat(indent);
  return Array.from({ length: count }, (_, i) =>
    `${pad}<li>\n${pad}    ${CHECK}\n${pad}    <span data-i18n="${prefix}.${i}"></span>\n${pad}</li>`).join("\n");
}

function pricingHtml(mode, t) {
  const store = cfg.STORE_URL;
  if (mode === "freemium") {
    const nFree = t.pricing.free.features.length;
    const nPro = t.pricing.pro.features.length;
    return `<!-- PRICING:START -->
    <section id="pricing" class="pricing">
        <div class="container">
            <h2 class="section__title" data-i18n="pricing.title"></h2>
            <p class="section__subtitle" data-i18n="pricing.subtitle"></p>

            <div class="pricing-cards">
                <div class="pricing-card pricing-card--free">
                    <h3 class="pricing-card__title" data-i18n="pricing.free.name"></h3>
                    <div class="pricing-card__price"><span class="amount amount--text" data-i18n="pricing.free.price"></span></div>
                    <p class="pricing-card__subtitle" data-i18n="pricing.free.note"></p>
                    <ul class="pricing-card__features">
${featureList("pricing.free.features", nFree, 24)}
                    </ul>
                    <a href="${store}" class="btn btn--primary btn--large btn--full" target="_blank" rel="noopener" data-i18n="pricing.free.btn"></a>
                </div>

                <div class="pricing-card pricing-card--pro">
                    <div class="pricing-card__badge" data-i18n="pricing.pro.badge"></div>
                    <h3 class="pricing-card__title" data-i18n="pricing.pro.name"></h3>
                    <div class="pricing-card__price"><span class="amount amount--text" data-i18n="pricing.pro.price"></span></div>
                    <p class="pricing-card__subtitle" data-i18n="pricing.pro.note"></p>
                    <ul class="pricing-card__features">
${featureList("pricing.pro.features", nPro, 24)}
                    </ul>
                    <a href="${store}" class="btn btn--secondary btn--large btn--full" target="_blank" rel="noopener" data-i18n="pricing.pro.btn"></a>
                </div>
            </div>

            <p class="pricing-card__note" data-i18n="pricing.footnote"></p>
        </div>
    </section>
    <!-- PRICING:END -->`;
  }
  const n = t.pricing.features.length;
  return `<!-- PRICING:START -->
    <section id="pricing" class="pricing">
        <div class="container">
            <h2 class="section__title" data-i18n="pricing.title"></h2>
            <p class="section__subtitle" data-i18n="pricing.subtitle"></p>

            <div class="pricing-card">
                <div class="pricing-card__badge" data-i18n="pricing.badge"></div>
                <h3 class="pricing-card__title" data-i18n="pricing.appTitle"></h3>
                <div class="pricing-card__price"><span class="amount amount--text" data-i18n="pricing.priceLabel"></span></div>
                <p class="pricing-card__subtitle" data-i18n="pricing.oneTime"></p>

                <ul class="pricing-card__features">
${featureList("pricing.features", n, 20)}
                </ul>

                <a href="${store}" class="btn btn--primary btn--large btn--full" target="_blank" rel="noopener" data-i18n="pricing.buyBtn"></a>

                <p class="pricing-card__note" data-i18n="pricing.trial"></p>
            </div>
        </div>
    </section>
    <!-- PRICING:END -->`;
}

const stripHtml = (s) => String(s || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const ld = (obj) => `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2).replace(/</g, "\\u003c").split("\n").map((l) => "    " + l).join("\n")}\n    </script>`;

function softwareSchema(mode, t, langCode) {
  return ld({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "File Converter Pro",
    alternateName: "File Converter Pro - PDF, Image & Video",
    description: stripHtml(t.meta && t.meta.description ? t.meta.description : t.hero.subtitle),
    inLanguage: langCode,
    operatingSystem: "Windows 10, Windows 11",
    applicationCategory: "UtilitiesApplication",
    offers: { ...COPY[mode].offer, url: cfg.STORE_URL },
    author: { "@type": "Organization", name: "HorusL" },
    screenshot: `${cfg.DOMAIN}/assets/images/app-screenshot.png`,
    downloadUrl: cfg.STORE_URL,
  });
}

// FAQ JSON-LD mirrors the visible FAQ (same keys, same order, same language).
function faqSchema(html, t) {
  const keys = [];
  const re = /data-i18n="faq\.items\.([A-Za-z0-9_]+)\.q"/g;
  let m;
  while ((m = re.exec(html))) keys.push(m[1]);
  const items = keys
    .map((k) => t.faq && t.faq.items && t.faq.items[k])
    .filter((it) => it && it.q && it.a)
    .map((it) => ({ "@type": "Question", name: stripHtml(it.q), acceptedAnswer: { "@type": "Answer", text: stripHtml(it.a) } }));
  return ld({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items });
}

module.exports = { pricingHtml, softwareSchema, faqSchema };
