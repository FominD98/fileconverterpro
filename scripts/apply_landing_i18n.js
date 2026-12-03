#!/usr/bin/env node
// scripts/apply_landing_i18n.js
// Writes the 2026-12 landing strings into assets/js/translations.js:
//   1. scripts/i18n/landing_site_2026_12.js       (non-pricing, all 16 locales)
//   2. scripts/i18n/landing_pricing.js[MODE]       (pricing, mode from site_config.js or --pricing=)
//      + scripts/i18n/paid_baseline.json in paid mode (original paid strings that freemium replaces)
// Then run: node scripts/generate_localized_landing_pages.js
//
// Usage: node scripts/apply_landing_i18n.js [--pricing=paid|freemium]

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const cfg = require("./site_config");
const SITE = require("./i18n/landing_site_2026_12");
const PRICING = require("./i18n/landing_pricing");

const ROOT = path.resolve(__dirname, "..");
const FILE = path.join(ROOT, "assets", "js", "translations.js");
const BASELINE = path.join(__dirname, "i18n", "paid_baseline.json");
const argMode = (process.argv.find((a) => a.startsWith("--pricing=")) || "").split("=")[1];
const MODE = argMode || cfg.PRICING_MODE;
if (!PRICING[MODE]) throw new Error(`Unknown pricing mode ${MODE}`);

// Paid-mode keys that the freemium strings overwrite; their original values are kept in the baseline.
const BASELINE_KEYS = [
  "nav.download", "hero.downloadBtn", "features.items.batch.title", "features.items.batch.desc",
  "pricing.title", "pricing.subtitle", "pricing.badge", "pricing.appTitle", "pricing.buyBtn", "pricing.trial",
  "faq.items.trial.q", "faq.items.trial.a", "faq.items.batch.q", "faq.items.batch.a",
];
const PAID_ONLY = ["pricing.badge", "pricing.appTitle", "pricing.priceLabel", "pricing.oneTime", "pricing.features", "pricing.buyBtn", "pricing.trial"];
const FREEMIUM_ONLY = ["pricing.free", "pricing.pro", "pricing.footnote"];
const STALE = ["pricing.price", "pricing.currency", "pricing.subtitle2", "pricing.note", "hero.stats.offline", "hero.stats.unlimited"];

const get = (o, k) => k.split(".").reduce((a, p) => (a == null ? a : a[p]), o);
function set(o, k, v) {
  const parts = k.split(".");
  let cur = o;
  for (const p of parts.slice(0, -1)) cur = cur[p] = cur[p] && typeof cur[p] === "object" ? cur[p] : {};
  cur[parts[parts.length - 1]] = v;
}
function del(o, k) {
  const parts = k.split(".");
  const parent = parts.slice(0, -1).reduce((a, p) => (a == null ? a : a[p]), o);
  if (parent) delete parent[parts[parts.length - 1]];
}

function q(s) { return "'" + s.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n") + "'"; }
function ser(v, ind) {
  const pad = " ".repeat(ind);
  if (typeof v === "string") return q(v);
  if (Array.isArray(v)) return "[\n" + v.map((x) => pad + "    " + ser(x, ind + 4)).join(",\n") + "\n" + pad + "]";
  return "{\n" + Object.entries(v).map(([k, x]) => pad + "    " + (/^[A-Za-z_$][\w$]*$/.test(k) ? k : q(k)) + ": " + ser(x, ind + 4)).join(",\n") + "\n" + pad + "}";
}

const src = fs.readFileSync(FILE, "utf8");
const sandbox = {};
vm.runInNewContext(src.replace(/^﻿/, "") + ";this.__t=translations;", sandbox);
const T = sandbox.__t;

if (!fs.existsSync(BASELINE)) {
  if (MODE !== "paid") throw new Error("paid_baseline.json missing — create it from the original (paid) translations first.");
  const base = {};
  for (const loc of Object.keys(T)) {
    base[loc] = {};
    for (const k of BASELINE_KEYS) { const v = get(T[loc], k); if (v !== undefined) base[loc][k] = v; }
  }
  fs.writeFileSync(BASELINE, JSON.stringify(base, null, 2) + "\n");
  console.log("Created scripts/i18n/paid_baseline.json from the current (paid) translations.");
}
const BASE = JSON.parse(fs.readFileSync(BASELINE, "utf8"));

for (const loc of Object.keys(T)) {
  if (!SITE[loc] || !PRICING[MODE][loc]) throw new Error(`Missing strings for ${loc}`);
  for (const k of STALE) del(T[loc], k);
  for (const k of MODE === "paid" ? FREEMIUM_ONLY : PAID_ONLY) del(T[loc], k);
  for (const [k, v] of Object.entries(SITE[loc])) set(T[loc], k, v);
  if (MODE === "paid") for (const [k, v] of Object.entries(BASE[loc] || {})) set(T[loc], k, v);
  for (const [k, v] of Object.entries(PRICING[MODE][loc])) set(T[loc], k, v);
}

const norm = src.replace(/\r\n/g, "\n");
const tail = norm.slice(norm.indexOf("\n};") + 3);
let out = "const translations = " + ser(T, 0) + ";" + tail;
if (src.charCodeAt(0) === 0xfeff) out = "﻿" + out.replace(/^﻿/, "");
fs.writeFileSync(FILE, src.includes("\r\n") ? out.replace(/\n/g, "\r\n") : out);
console.log(`translations.js updated for ${Object.keys(T).length} locales (pricing mode: ${MODE}).`);
