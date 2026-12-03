// scripts/site_config.js
// Single source of truth for facts shared by the page generators.
// Facts below were checked against the app source (C:\pet\FileConverter, src/FileForge.Converters)
// and the live Microsoft Store catalog on 2026-12-03.

module.exports = {
  DOMAIN: "https://fileconverter.store",

  // Store link with the campaign id already used across the site.
  STORE_URL: "https://apps.microsoft.com/store/detail/9P94416WP5C8?cid=DevShareMCLPCS",

  // Support address for the site/domain. NOTE: fileconverter.store has no MX records yet —
  // set up mail forwarding before this goes live (see seo/changelog/2026-12-site-audit.md).
  SUPPORT_EMAIL: "support@fileconverter.store",

  // "40+" — the wording agreed for the site and the Store listing (2026-12). Counted here:
  //   images 10 (JPG/JPEG/JFIF, PNG, WebP, HEIC/HEIF, AVIF, GIF, BMP, TIFF, SVG, ICO)
  //   documents 7 (PDF, DOCX, PPTX, TXT, RTF, HTML, Markdown)   data 3 (XLSX, CSV, JSON)
  //   video 12 (MP4, MOV, MKV, AVI, WebM, WMV + input-only MPG, VOB, FLV, TS, 3GP, M4V)
  //   audio 10 (MP3, WAV, FLAC, AAC, OGG, M4A, OPUS + input-only WMA, AIFF, AMR)
  // = 42 (the app counts 43). Legacy .xls is listed in the app but cannot be read.
  FORMAT_COUNT: "40+",

  COPYRIGHT: "© 2026 HorusL. All rights reserved.",

  // Pricing model used by the generated pages:
  //   "paid"     — current Store state: one-time purchase with a free trial (price differs per market)
  //   "freemium" — free download + one-time Pro unlock (no price printed until it is final)
  // Flip this together with the Microsoft Store switch, then re-run the generators.
  PRICING_MODE: "paid",
};
