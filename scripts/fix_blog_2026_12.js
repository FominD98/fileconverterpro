#!/usr/bin/env node
// scripts/fix_blog_2026_12.js
// One-pass consistency/fact fixes for the existing blog (/blog/**) — 2026-12 audit.
// Idempotent and pricing-mode aware: `node scripts/fix_blog_2026_12.js [--pricing=paid|freemium]`
// (default: PRICING_MODE in site_config.js). Re-running with the other mode swaps the pricing text.
//
// What it does
//   non-pricing: "32+" -> "32"; removes false OCR / "PDF <-> Excel" claims; footer links to
//                Privacy/Terms/Refund; absolute /assets/ paths; fixes links to posts that do not
//                exist in a language; retires blog/en/how-to/convert-docx-to-pdf (it advertised
//                AES-256 encryption, PDF/A and font embedding the app does not have) in favour of
//                /en/convert/docx-to-pdf/.
//   pricing:     strips the wrong "€6.49" from CTAs; mode-specific wording in tables/sentences.
// Not fixed here (needs a rewrite, listed in seo/changelog/2026-12-site-audit.md): remaining
// unverified feature claims inside individual posts (EXIF/metadata, folders, parallelism, layout).

const fs = require("fs");
const path = require("path");
const cfg = require("./site_config");

const ROOT = path.resolve(__dirname, "..");
const BLOG = path.join(ROOT, "blog");
const argMode = (process.argv.find((a) => a.startsWith("--pricing=")) || "").split("=")[1];
const MODE = argMode || cfg.PRICING_MODE;
if (!["paid", "freemium"].includes(MODE)) throw new Error("mode " + MODE);
const DOMAIN = cfg.DOMAIN;
const RETIRED_POST = "/blog/en/how-to/convert-docx-to-pdf/";
const RETIRED_TARGET = "/en/convert/docx-to-pdf/";

// [original, paid, freemium, ...older variants] — exact strings. Every variant is replaced by the
// active mode's text. Older variants keep earlier runs of this script convertible.
// Freemium wording mirrors ProFeatures.cs: free = up to 3 files at a time; video/audio and
// PDF -> Word/Excel/PowerPoint = 3 free per day; Pro (one-time purchase) = unlimited.
const PRICE_TEXT = [
  ["Download File Converter Pro · €6.49 one-time", "Get File Converter Pro · one-time purchase", "Get File Converter Pro free"],
  ["An offline app that handles WebP → JPG natively, including batches, transparency-flatten options, EXIF preservation and animated-WebP first-frame extraction. €6.49 one-time on the Microsoft Store, free trial.",
    "An offline app that converts WebP to JPG on your PC, with a conversion queue for several files. One-time purchase on the Microsoft Store, free trial.",
    "An offline app that converts WebP to JPG on your PC — free for up to 3 files at a time; Pro (a one-time purchase) converts any number.",
    "An offline app that converts WebP to JPG on your PC. Free download on the Microsoft Store; batch conversion is part of the one-time Pro purchase."],
  ["Unlimited. The free trial and the €6.49 license both support batches of any size — drop a folder with thousands of files and the queue handles them all.",
    "There is no fixed limit — add as many files as you need and the conversion queue works through them.",
    "The free version converts up to 3 files at a time; Pro (a one-time purchase) converts any number in one go.",
    "Batch conversion of many files at once is part of the one-time Pro purchase; the free version is made for single files."],
  ["Batch convert files on Windows offline with no upload, no quota, no watermark. Drop folders of thousands of images, documents, video or audio. Free trial.",
    "Batch convert images, documents, video and audio on Windows offline — no upload, no watermark, files stay on your PC. Free trial in the Microsoft Store.",
    "Batch convert images, documents, video and audio on Windows offline, no upload: up to 3 files at a time free, any number with Pro (one-time purchase).",
    "Batch convert images, documents, video and audio on Windows offline — no upload, no watermark. Free trial in the Microsoft Store.",
    "Batch convert files on Windows offline, no upload, no watermark: up to 3 files at a time free, any number with Pro (one-time purchase)."],
  ["Convert WebP to JPG on Windows offline so files open in Office, Outlook, Photoshop and any older viewer. Batch your downloads folder. Free trial.",
    "Convert WebP to JPG on Windows offline so files open in Office, Outlook, Photoshop and any older viewer, with no upload. Free trial in the Microsoft Store.",
    "Convert WebP to JPG on Windows offline so files open in Office, Outlook, Photoshop and any older viewer. Free download from the Microsoft Store.",
    "Convert WebP to JPG on Windows offline so files open in Office, Outlook, Photoshop and any older viewer. Free trial in the Microsoft Store.",
    "Convert WebP to JPG on Windows offline so files open in Office, Outlook, Photoshop and any older viewer. Free download, no watermark."],
  ["Install File Converter Pro from the Microsoft Store. The free trial supports unlimited batch conversion.",
    "Install File Converter Pro from the Microsoft Store (a free trial is available).",
    "Install File Converter Pro for free from the Microsoft Store. The free version converts up to 3 files at a time; Pro converts any number."],
  ["and install. The free trial supports unlimited batch sizes from the start.</li>",
    "and install. A free trial is available.</li>",
    "and install — it is free. The free version converts up to 3 files at a time; Pro (a one-time purchase) has no limit.</li>"],
  ["(free trial available).</p>", "(free trial available).</p>", "(free download).</p>"],
  ["<p>Convert up to 10 files in trial version with no feature limitations.</p>",
    "<p>Try it free in the Microsoft Store before buying.</p>",
    "<p>Free download: image conversions are free for up to 3 files at a time.</p>"],
  ["<p>Convert up to 10 files in trial version. Batch processing, EXIF preservation, 32 formats.</p>",
    "<p>Free trial in the Microsoft Store. 40+ formats; files never leave your PC.</p>",
    "<p>Free download from the Microsoft Store. 40+ formats; files never leave your PC.</p>",
    "<p>Convert up to 10 files in trial version. Batch processing, EXIF preservation, 32+ formats.</p>"],
  ["Install File Converter Pro from the Microsoft Store on Windows 10 or 11. The free trial unlocks WebP to JPG conversion.",
    "Install File Converter Pro from the Microsoft Store on Windows 10 or 11 (a free trial is available).",
    "Install File Converter Pro for free from the Microsoft Store on Windows 10 or 11 — WebP to JPG is free."],
  ["click Install. The free trial converts WebP to JPG without watermarks.</li>",
    "click Install. A free trial is available, and conversions carry no watermark.</li>",
    "click Install. WebP to JPG is free and adds no watermark.</li>"],
  ["<td>✅ €6.49 forever</td>", "<td>✅ One-time purchase</td>", "<td>✅ Free; Pro is a one-time purchase</td>"],
  ["<td>✅ 6,49 € für immer</td>", "<td>✅ Einmalkauf</td>", "<td>✅ Kostenlos; Pro als Einmalkauf</td>"],
  ["<td>✅ €6.49 para siempre</td>", "<td>✅ Pago único</td>", "<td>✅ Gratis; Pro con pago único</td>"],
  ["<td>✅ 6,49 € à vie</td>", "<td>✅ Achat unique</td>", "<td>✅ Gratuit ; Pro en achat unique</td>"],
  ["<td>✅ €6.49 per sempre</td>", "<td>✅ Acquisto unico</td>", "<td>✅ Gratis; Pro con acquisto unico</td>"],
  ["<td>✅ €6.49 навсегда</td>", "<td>✅ Разовая покупка</td>", "<td>✅ Бесплатно; Pro — разовая покупка</td>"],
  ["<td>✅ €6.49 назавжди</td>", "<td>✅ Разова покупка</td>", "<td>✅ Безкоштовно; Pro — разова покупка</td>"],
  ["no size limits, OCR support, batch processing. One-time payment €6.49 instead of", "no size limits, batch processing. One-time payment instead of", "no size limits. Free download, unlimited batches with a one-time Pro purchase instead of",
    "no size limits. Free download, batch processing with a one-time Pro purchase instead of"],
  ["keine Größenbeschränkungen, OCR-Unterstützung, Stapelverarbeitung. Einmalzahlung von 6,49 € anstelle", "keine Größenbeschränkungen, Stapelverarbeitung. Einmalzahlung anstelle", "keine Größenbeschränkungen. Kostenloser Download, unbegrenzte Stapelverarbeitung mit einmaligem Pro-Kauf anstelle",
    "keine Größenbeschränkungen. Kostenloser Download, Stapelverarbeitung mit einmaligem Pro-Kauf anstelle"],
  ["sin limitaciones de tamaño, soporte OCR, procesamiento por lotes. Pago único de €6.49 en lugar de", "sin limitaciones de tamaño, procesamiento por lotes. Pago único en lugar de", "sin limitaciones de tamaño. Descarga gratuita y lotes ilimitados con Pro de pago único en lugar de",
    "sin limitaciones de tamaño. Descarga gratuita y procesamiento por lotes con Pro de pago único en lugar de"],
  ["sans limitations de taille, support OCR, traitement par lots. Paiement unique de 6,49 € au lieu", "sans limitations de taille, traitement par lots. Paiement unique au lieu", "sans limitations de taille. Téléchargement gratuit, lots illimités avec Pro en achat unique au lieu",
    "sans limitations de taille. Téléchargement gratuit, traitement par lots avec Pro en achat unique au lieu"],
  ["без ограничений размера, поддержка OCR, пакетная обработка. Разовая оплата €6.49 вместо", "без ограничений размера, пакетная обработка. Разовая оплата вместо", "без ограничений размера. Бесплатная загрузка, безлимитная пакетная обработка в Pro с разовой оплатой вместо",
    "без ограничений размера. Бесплатная загрузка, пакетная обработка в Pro с разовой оплатой вместо"],
  ["nessun limite dimensione, supporto OCR, elaborazione batch. Pagamento unico €6.49 invece di", "nessun limite dimensione, elaborazione batch. Pagamento unico invece di", "nessun limite dimensione. Download gratuito, batch illimitati con Pro ad acquisto unico invece di",
    "nessun limite dimensione. Download gratuito, elaborazione batch con Pro ad acquisto unico invece di"],
  ["без обмежень розміру, підтримка OCR, пакетна обробка. Разова оплата €6.49 замість", "без обмежень розміру, пакетна обробка. Разова оплата замість", "без обмежень розміру. Безкоштовне завантаження, безлімітна пакетна обробка в Pro з разовою оплатою замість",
    "без обмежень розміру. Безкоштовне завантаження, пакетна обробка в Pro з разовою оплатою замість"],
  ['<td class="medium">€6.49 (one-time)</td>', '<td class="medium">One-time purchase</td>', '<td class="medium">Free / one-time Pro</td>'],
  ["<li>✅ <strong>Разовая оплата</strong> — €6.49 навсегда, без подписок</li>", "<li>✅ <strong>Разовая оплата</strong> — без подписок</li>", "<li>✅ <strong>Бесплатная загрузка</strong> — Pro покупается один раз, без подписок</li>"],
  ['<td class="medium">€6.49 (одноразово)</td>', '<td class="medium">Разовая покупка</td>', '<td class="medium">Бесплатно / Pro разово</td>'],
  ['<td class="medium">€6.49</td>', '<td class="medium">Разовая покупка</td>', '<td class="medium">Бесплатно / Pro разово</td>'],
  ["<td>€6.49</td>", "<td>Разовая покупка</td>", "<td>Бесплатно / Pro разово</td>"],
  ["<li>Платная лицензия после пробного периода (€6.49 одноразово)</li>", "<li>Платная лицензия после пробного периода (разовая покупка)</li>", "<li>Бесплатная версия; Pro — разовая покупка</li>"],
  ['<p class="cta-note">Windows 10/11 • Разовая покупка €6.49 • Без подписок • 32+ формата</p>', '<p class="cta-note">Windows 10/11 • Разовая покупка • Без подписок • 40+ форматов</p>', '<p class="cta-note">Windows 10/11 • Бесплатная загрузка • Pro — разовая покупка • 40+ форматов</p>',
    '<p class="cta-note">Windows 10/11 • Разовая покупка • Без подписок • 32 формата</p>', '<p class="cta-note">Windows 10/11 • Бесплатная загрузка • Pro — разовая покупка • 32 формата</p>'],
  ['<p class="cta-note">Windows 10/11 • Разовая покупка €6.49 • Без подписок</p>', '<p class="cta-note">Windows 10/11 • Разовая покупка • Без подписок</p>', '<p class="cta-note">Windows 10/11 • Бесплатная загрузка • Pro — разовая покупка</p>'],
  ["Программа стоит всего €6.49 (одноразовая покупка, без подписок) и окупится уже после", "Программа покупается один раз, без подписок, и окупится уже после", "Программа скачивается бесплатно, а Pro покупается один раз, без подписок, и окупится уже после"],
  ["File Converter Pro</a> (€6.49 навсегда)</li>", "File Converter Pro</a> (разовая покупка)</li>", "File Converter Pro</a> (бесплатно, Pro — разовая покупка)</li>"],
  ["поддерживает пакетную обработку и стоит всего €6.49 без подписок.</p>", "поддерживает пакетную обработку и покупается один раз, без подписок.</p>", "скачивается бесплатно и конвертирует до 3 файлов за раз; Pro — разовая покупка без подписки — снимает ограничения.</p>",
    "скачивается бесплатно, а пакетная обработка доступна в Pro — разовая покупка, без подписок.</p>"],
  ["(€6.49 разово, пакетная обработка, 100% приватность)</li>", "(разовая покупка, пакетная обработка, файлы не покидают ПК)</li>", "(бесплатно до 3 файлов за раз; Pro — разовая покупка; файлы не покидают ПК)</li>",
    "(бесплатно; Pro — разовая покупка с пакетной обработкой; файлы не покидают ПК)</li>"],
  ["(€6.49 разово).", "(разовая покупка).", "(бесплатно, Pro — разовая покупка)."],
  ["Для профессионального использования рекомендуем File Converter Pro (€6.49).", "Для профессионального использования рекомендуем File Converter Pro.", "Для профессионального использования рекомендуем File Converter Pro."],
  ["Он поддерживает 32+ формата, работает офлайн, сохраняет качество и стоит всего €6.49 без подписок.</p>", "Он поддерживает 40+ форматов, работает офлайн и покупается один раз, без подписок.</p>", "Он поддерживает 40+ форматов, работает офлайн и скачивается бесплатно; Pro покупается один раз, без подписок.</p>",
    "Он поддерживает 32 формата, работает офлайн и покупается один раз, без подписок.</p>", "Он поддерживает 32 формата, работает офлайн и скачивается бесплатно; Pro покупается один раз, без подписок.</p>"],
  ["Доступна бесплатная пробная версия.</p>", "Доступна бесплатная пробная версия.</p>", "Приложение бесплатное, Pro — разовая покупка.</p>"],
  ["<p>Конвертируйте до 10 файлов бесплатно в пробной версии File Converter Pro.</p>", "<p>Попробуйте File Converter Pro бесплатно перед покупкой.</p>", "<p>File Converter Pro бесплатно конвертирует до 3 файлов за раз.</p>"],
  ["<p>Конвертируйте до 10 файлов в пробной версии File Converter Pro. Все функции доступны без ограничений.</p>", "<p>Попробуйте File Converter Pro бесплатно перед покупкой — в пробной версии.</p>", "<p>File Converter Pro бесплатно конвертирует до 3 файлов за раз; Pro (разовая покупка) — без ограничений.</p>"],
  ["Скачать бесплатную пробную версию", "Скачать бесплатную пробную версию", "Скачать бесплатно из Microsoft Store"],
  ["(бесплатная пробная версия доступна).</p>", "(бесплатная пробная версия доступна).</p>", "(бесплатная загрузка).</p>"],
  ["<p>Конвертируйте до 10 файлов в пробной версии без ограничений по функциям.</p>", "<p>Попробуйте бесплатно в Microsoft Store перед покупкой.</p>", "<p>Бесплатная загрузка: изображения конвертируются бесплатно, до 3 файлов за раз.</p>"],
  ["<p>Конвертируйте до 10 файлов в пробной версии. Пакетная обработка, сохранение EXIF, 32 формата.</p>", "<p>Бесплатная пробная версия в Microsoft Store. 40+ форматов, файлы не покидают ПК.</p>", "<p>Бесплатная загрузка из Microsoft Store. 40+ форматов, файлы не покидают ПК.</p>",
    "<p>Конвертируйте до 10 файлов в пробной версии. Пакетная обработка, сохранение EXIF, 32+ формата.</p>"],
  ["<p>Конвертируйте до 10 WebP файлов в пробной версии без ограничений.</p>", "<p>Попробуйте WebP в JPG бесплатно в Microsoft Store перед покупкой.</p>", "<p>WebP в JPG конвертируется бесплатно — до 3 файлов за раз.</p>"],
  ["<li><strong>File Converter Pro</strong> — пробная версия позволяет конвертировать до 10 файлов бесплатно</li>", "<li><strong>File Converter Pro</strong> — есть бесплатная пробная версия</li>", "<li><strong>File Converter Pro</strong> — бесплатно, до 3 файлов за раз</li>"],
  // CTA notes on blog indexes and guides
  ["✓ One-time purchase forever  •  ✓ Free trial version  •  ✓ 32 formats", "✓ One-time purchase  •  ✓ Free trial  •  ✓ 40+ formats", "✓ Free download  •  ✓ Pro is a one-time purchase  •  ✓ 40+ formats", "✓ One-time purchase forever  •  ✓ Free trial version  •  ✓ 32+ formats"],
  ["✓ One-time purchase  •  ✓ Free trial  •  ✓ No limits", "✓ One-time purchase  •  ✓ Free trial  •  ✓ No limits", "✓ Free download  •  ✓ Pro is a one-time purchase  •  ✓ Files stay on your PC"],
  ["✓ Einmaliger Kauf für immer  •  ✓ Kostenlose Testversion  •  ✓ 32 Formate", "✓ Einmalkauf  •  ✓ Kostenlose Testversion  •  ✓ Über 40 Formate", "✓ Kostenloser Download  •  ✓ Pro als Einmalkauf  •  ✓ Über 40 Formate", "✓ Einmaliger Kauf für immer  •  ✓ Kostenlose Testversion  •  ✓ 32+ Formate"],
  ["✓ Einmaliger Kauf  •  ✓ Kostenlose Testversion  •  ✓ Keine Einschränkungen", "✓ Einmaliger Kauf  •  ✓ Kostenlose Testversion  •  ✓ Keine Einschränkungen", "✓ Kostenloser Download  •  ✓ Pro als Einmalkauf  •  ✓ Dateien bleiben auf dem PC"],
  ["✓ Compra única para siempre  •  ✓ Versión de prueba gratuita  •  ✓ Más de 32 formatos", "✓ Pago único  •  ✓ Prueba gratuita  •  ✓ Más de 40 formatos", "✓ Descarga gratuita  •  ✓ Pro con pago único  •  ✓ Más de 40 formatos"],
  ["✓ Compra única  •  ✓ Versión de prueba gratuita  •  ✓ Sin limitaciones", "✓ Compra única  •  ✓ Versión de prueba gratuita  •  ✓ Sin limitaciones", "✓ Descarga gratuita  •  ✓ Pro con pago único  •  ✓ Los archivos no salen de tu PC"],
  ["✓ Achat unique à vie  •  ✓ Version d'essai gratuite  •  ✓ Plus de 32 formats", "✓ Achat unique  •  ✓ Essai gratuit  •  ✓ Plus de 40 formats", "✓ Téléchargement gratuit  •  ✓ Pro en achat unique  •  ✓ Plus de 40 formats"],
  ["✓ Achat unique  •  ✓ Version d'essai gratuite  •  ✓ Sans limitations", "✓ Achat unique  •  ✓ Version d'essai gratuite  •  ✓ Sans limitations", "✓ Téléchargement gratuit  •  ✓ Pro en achat unique  •  ✓ Vos fichiers restent sur votre PC"],
  ["✓ Разовая покупка навсегда  •  ✓ Бесплатная пробная версия  •  ✓ 32 формата", "✓ Разовая покупка  •  ✓ Бесплатная пробная версия  •  ✓ 40+ форматов", "✓ Бесплатная загрузка  •  ✓ Pro — разовая покупка  •  ✓ 40+ форматов", "✓ Разовая покупка навсегда  •  ✓ Бесплатная пробная версия  •  ✓ 32+ формата"],
  ["✓ Разовая покупка  •  ✓ Бесплатная пробная версия  •  ✓ 32 формата", "✓ Разовая покупка  •  ✓ Бесплатная пробная версия  •  ✓ 40+ форматов", "✓ Бесплатная загрузка  •  ✓ Pro — разовая покупка  •  ✓ 40+ форматов", "✓ Разовая покупка  •  ✓ Бесплатная пробная версия  •  ✓ 32+ формата"],
  ["✓ Разовая покупка  •  ✓ Бесплатная пробная версия  •  ✓ Без ограничений", "✓ Разовая покупка  •  ✓ Бесплатная пробная версия  •  ✓ Без ограничений", "✓ Бесплатная загрузка  •  ✓ Pro — разовая покупка  •  ✓ Файлы остаются на ПК"],
  ["✓ Разовая покупка  •  ✓ Бесплатная пробная версия  •  ✓ Пакетная обработка  •  ✓ Полная приватность", "✓ Разовая покупка  •  ✓ Бесплатная пробная версия  •  ✓ Пакетная обработка  •  ✓ Полная приватность", "✓ Бесплатная загрузка  •  ✓ Pro — разовая покупка  •  ✓ Пакетная обработка  •  ✓ Файлы остаются на ПК"],
  ["✓ Acquisto unico per sempre  •  ✓ Versione di prova gratuita  •  ✓ Più di 32 formati", "✓ Acquisto unico  •  ✓ Prova gratuita  •  ✓ Più di 40 formati", "✓ Download gratuito  •  ✓ Pro con acquisto unico  •  ✓ Più di 40 formati"],
  ["✓ Acquisto unico  •  ✓ Versione di prova gratuita  •  ✓ Nessun limite", "✓ Acquisto unico  •  ✓ Versione di prova gratuita  •  ✓ Nessun limite", "✓ Download gratuito  •  ✓ Pro con acquisto unico  •  ✓ I file restano sul tuo PC"],
  ["✓ Jednorazowy zakup na zawsze  •  ✓ Darmowa wersja próbna  •  ✓ 32 formaty", "✓ Jednorazowy zakup  •  ✓ Darmowa wersja próbna  •  ✓ 40+ formatów", "✓ Darmowe pobranie  •  ✓ Pro jednorazowo  •  ✓ 40+ formatów", "✓ Jednorazowy zakup na zawsze  •  ✓ Darmowa wersja próbna  •  ✓ 32+ formaty"],
  ["✓ Jednorazowy zakup  •  ✓ Darmowa wersja próbna  •  ✓ Bez ograniczeń", "✓ Jednorazowy zakup  •  ✓ Darmowa wersja próbna  •  ✓ Bez ograniczeń", "✓ Darmowe pobranie  •  ✓ Pro jednorazowo  •  ✓ Pliki zostają na komputerze"],
  ["✓ Разова покупка назавжди  •  ✓ Безкоштовна пробна версія  •  ✓ 32 формати", "✓ Разова покупка  •  ✓ Безкоштовна пробна версія  •  ✓ 40+ форматів", "✓ Безкоштовне завантаження  •  ✓ Pro — разова покупка  •  ✓ 40+ форматів", "✓ Разова покупка назавжди  •  ✓ Безкоштовна пробна версія  •  ✓ 32+ формати"],
  ["✓ Разова покупка  •  ✓ Безкоштовна пробна версія  •  ✓ Без обмежень", "✓ Разова покупка  •  ✓ Безкоштовна пробна версія  •  ✓ Без обмежень", "✓ Безкоштовне завантаження  •  ✓ Pro — разова покупка  •  ✓ Файли залишаються на ПК"],
  ["✓ 一次性永久购买  •  ✓ 免费试用版  •  ✓ 32 种格式", "✓ 一次性购买  •  ✓ 免费试用  •  ✓ 40 多种格式", "✓ 免费下载  •  ✓ Pro 一次性购买  •  ✓ 40 多种格式", "✓ 一次性永久购买  •  ✓ 免费试用版  •  ✓ 32+ 种格式"],
  ["✓ شراء لمرة واحدة مدى الحياة  •  ✓ نسخة تجريبية مجانية  •  ✓ أكثر من 32 صيغة", "✓ شراء لمرة واحدة  •  ✓ نسخة تجريبية مجانية  •  ✓ أكثر من 40 صيغة", "✓ تنزيل مجاني  •  ✓ Pro شراء لمرة واحدة  •  ✓ أكثر من 40 صيغة"],
];

// Non-pricing fact fixes (regex, applied once; the replacements no longer match).
const FACT_FIXES = [
  [/Quality OCR is available in (<a [^>]*>File Converter Pro<\/a>) — recognition works\s+even for complex documents with tables and multi-column text\./g, "$1 has no OCR: it extracts text only from PDFs that already contain a text layer. Run scanned documents through an OCR tool first."],
  [/Qualitatives OCR ist in (<a [^>]*>File Converter Pro<\/a>) verfügbar — die Erkennung funktioniert\s+sogar für komplexe Dokumente mit Tabellen und mehrspaltigem Text\./g, "$1 bietet keine OCR: Text wird nur aus PDFs mit vorhandener Textebene extrahiert. Bearbeiten Sie gescannte Dokumente zuerst mit einem OCR-Programm."],
  [/OCR de calidad está disponible en (<a [^>]*>File Converter Pro<\/a>) — el reconocimiento funciona\s+incluso para documentos complejos con tablas y texto multicolumna\./g, "$1 no incluye OCR: solo extrae texto de PDF que ya tienen una capa de texto. Pasa primero los documentos escaneados por una herramienta OCR."],
  [/Un OCR de qualité est disponible dans (<a [^>]*>File Converter Pro<\/a>) — la reconnaissance fonctionne\s+même pour les documents complexes avec des tableaux et du texte en colonnes multiples\./g, "$1 n'intègre pas d'OCR : il n'extrait le texte que des PDF qui contiennent déjà une couche de texte. Passez d'abord les documents numérisés dans un outil d'OCR."],
  [/OCR di qualità è disponibile in (<a [^>]*>File Converter Pro<\/a>) — il riconoscimento funziona\s+anche per documenti complessi con tabelle e testo multi-colonna\./g, "$1 non include l'OCR: estrae il testo solo dai PDF che hanno già un livello di testo. Elabora prima i documenti scansionati con uno strumento OCR."],
  [/Качественный OCR есть в (<a [^>]*>File Converter Pro<\/a>) — распознавание работает\s+даже для сложных документов с таблицами и многоколоночным текстом\./g, "В $1 нет OCR: текст извлекается только из PDF, в которых уже есть текстовый слой. Сканы сначала обработайте программой распознавания текста."],
  [/Якісний OCR є в (<a [^>]*>File Converter Pro<\/a>) — розпізнавання працює\s+навіть для складних документів з таблицями та багатоколонковим текстом\./g, "У $1 немає OCR: текст видобувається лише з PDF, які вже мають текстовий шар. Скани спершу обробіть програмою розпізнавання тексту."],
  [/Use a converter with OCR support,\s+like (<a [^>]*>File Converter Pro<\/a>)\./g, "Use a dedicated OCR tool first — $1 does not include OCR."],
  [/Verwenden Sie einen Konverter mit OCR-Unterstützung,\s+zum Beispiel (<a [^>]*>File Converter Pro<\/a>)\./g, "Verwenden Sie zuerst ein OCR-Programm — $1 enthält keine OCR."],
  [/Usa un conversor con soporte OCR,\s+por ejemplo (<a [^>]*>File Converter Pro<\/a>)\./g, "Usa primero una herramienta OCR: $1 no incluye OCR."],
  [/Utilisez un convertisseur avec support OCR,\s+par exemple (<a [^>]*>File Converter Pro<\/a>)\./g, "Utilisez d'abord un outil d'OCR : $1 n'intègre pas d'OCR."],
  [/Usa convertitore con supporto OCR,\s+ad esempio (<a [^>]*>File Converter Pro<\/a>)\./g, "Usa prima uno strumento OCR: $1 non include l'OCR."],
  [/Используйте конвертер с поддержкой OCR,\s+например (<a [^>]*>File Converter Pro<\/a>)\./g, "Сначала используйте программу распознавания текста (OCR) — в $1 OCR нет."],
  [/Використовуйте конвертер з підтримкою OCR,\s+наприклад (<a [^>]*>File Converter Pro<\/a>)\./g, "Спершу скористайтеся програмою розпізнавання тексту (OCR) — у $1 OCR немає."],
  [/ • OCR • /g, " • "],
  [/PDF ↔ Excel/g, "PDF → Excel"],
  [/32\+/g, "40+"],
  // "40+ formats" (2026-12 release: 43 formats in the app)
  [/Конвертируйте изображения в 32 формата offline\./g, "Конвертируйте изображения offline: JPG, PNG, WebP, HEIC, AVIF и другие форматы."],
  [/\b32 (file )?formats\b/g, "40+ $1formats"],
  [/32 \(все типы\)/g, "40+ (все типы)"],
  [/32 (форматов|формата)(?![а-яё])/g, "40+ форматов"],
  [/32 (форматів|формати)(?![а-яіїє])/g, "40+ форматів"],
  [/32 (formatów|formaty)(?![a-ząćęłńóśźż])/g, "40+ formatów"],
  [/✓ 32 Formate/g, "✓ Über 40 Formate"],
  [/(\n\s*)32 Formate •/g, "$1Über 40 Formate •"],
  [/32 Dateiformate/g, "über 40 Dateiformate"],
  [/32 Formate/g, "über 40 Formate"],
  [/([Mm])ás de 32 formatos/g, "$1ás de 40 formatos"],
  [/([Pp])lus de 32 formats/g, "$1lus de 40 formats"],
  [/([Pp])iù di 32 formati/g, "$1iù di 40 formati"],
  [/32 种/g, "40 多种"],
  [/أكثر من 32 صيغة/g, "أكثر من 40 صيغة"],
];

// CTA buttons carried a wrong euro price ("Download from Microsoft Store - €6.49"); the Store
// price differs per market, so the number goes in every mode.
const CTA_PRICE = [
  [/[ \t]+[-–][ \t]+(?:€\s?6[.,]49|6[.,]49\s?€)/g, ""],
  [/(Скачать|Download|Descargar|Télécharger|Herunterladen|Scarica|Завантажити|下载) (?:€6\.49|6,49 €)/g, "$1"],
];

const LEGAL_LABELS = {
  en: ["Privacy policy", "Terms of use", "Refund policy"],
  ru: ["Политика конфиденциальности", "Условия использования", "Политика возврата"],
  es: ["Política de privacidad", "Términos de uso", "Política de reembolso"],
  fr: ["Politique de confidentialité", "Conditions d'utilisation", "Politique de remboursement"],
  de: ["Datenschutzerklärung", "Nutzungsbedingungen", "Rückerstattung"],
  it: ["Informativa sulla privacy", "Termini d'uso", "Politica di rimborso"],
  pl: ["Polityka prywatności", "Warunki korzystania", "Zasady zwrotów"],
  uk: ["Політика конфіденційності", "Умови використання", "Політика повернення коштів"],
  zh: ["隐私政策", "使用条款", "退款政策"],
  ar: ["سياسة الخصوصية", "شروط الاستخدام", "سياسة الاسترداد"],
};

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.name === "index.html") out.push(p);
  }
  return out;
}

const rel = (p) => path.relative(ROOT, p).split(path.sep).join("/");
const urlOf = (r) => "/" + r.replace(/index\.html$/, "");
const blogLang = (r) => { const m = r.match(/^blog\/([a-z]{2})\//); return m && LEGAL_LABELS[m[1]] ? m[1] : "ru"; };
const existsUrl = (u) => fs.existsSync(path.join(ROOT, u.replace(/^\//, ""), u.endsWith("/") ? "index.html" : ""));

function fixLinks(html, fileRel) {
  const base = DOMAIN + urlOf(fileRel);
  return html.replace(/href="([^"#?:]+(?:index\.html)?)"/g, (m, href) => {
    if (/^(mailto|https?|javascript)/i.test(href)) return m;
    let u;
    try { u = new URL(href, base); } catch { return m; }
    let p = u.pathname.replace(/index\.html$/, "");
    if (p === RETIRED_POST) return `href="${RETIRED_TARGET}"`;
    if (!p.startsWith("/blog/") || existsUrl(p)) return m;
    const en = p.replace(/^\/blog\/[a-z]{2}\//, "/blog/en/");
    if (en === RETIRED_POST) return `href="${RETIRED_TARGET}"`;
    if (existsUrl(en)) return `href="${en}"`;
    return m;
  });
}

function addLegalLinks(html, lang) {
  if (html.includes('href="/refund/"')) return html;
  const [p, t, r] = LEGAL_LABELS[lang];
  const links = `<a href="/privacy/">${p}</a><a href="/terms/">${t}</a><a href="/refund/">${r}</a>`;
  if (html.includes('<div class="footer__links">')) {
    return html.replace(/(<div class="footer__links">[\s\S]*?)(\s*<\/div>)/, (m, a, b) => `${a}${links}${b}`);
  }
  // Older posts use a different footer ("footer-content" / "footer-bottom").
  return html.replace(/(<div class="footer-bottom container">)/,
    `<div class="footer-content container"><div class="footer-section footer__links">${links}</div></div>\n        $1`);
}

function retiredStub() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>How to convert DOCX to PDF | File Converter Pro</title>
    <meta name="description" content="This guide moved to the DOCX to PDF converter page.">
    <meta name="robots" content="noindex, follow">
    <link rel="canonical" href="${DOMAIN}${RETIRED_TARGET}">
    <meta http-equiv="refresh" content="0; url=${RETIRED_TARGET}">
    <link rel="icon" type="image/png" href="/assets/images/icon.png">
    <link rel="stylesheet" href="/assets/css/styles.css">
</head>
<body>
    <main class="container" style="padding:4rem 1rem">
        <h1>This guide has moved</h1>
        <p>The up-to-date guide is on the <a href="${RETIRED_TARGET}">DOCX to PDF converter page</a>.</p>
    </main>
    <script>location.replace(${JSON.stringify(RETIRED_TARGET)});</script>
</body>
</html>
`;
}

let changed = 0;
for (const file of walk(BLOG)) {
  const r = rel(file);
  if (urlOf(r) === RETIRED_POST) {
    const stub = retiredStub();
    if (fs.readFileSync(file, "utf8") !== stub) { fs.writeFileSync(file, stub); changed++; }
    continue;
  }
  const raw = fs.readFileSync(file, "utf8");
  const crlf = raw.includes("\r\n");
  let s = raw.replace(/\r\n/g, "\n");
  const before = s;
  const idx = MODE === "paid" ? 1 : 2;
  for (const row of PRICE_TEXT) {
    for (const v of row) if (v && v !== row[idx]) s = s.split(v).join(row[idx]);
  }
  for (const [re, to] of CTA_PRICE) s = s.replace(re, to);
  for (const [re, to] of FACT_FIXES) s = s.replace(re, to);
  s = s.replace(/(src|href)="(?:\.\.\/)+assets\//g, '$1="/assets/');
  s = fixLinks(s, r);
  s = addLegalLinks(s, blogLang(r));
  if (urlOf(r) === "/blog/how-to/convert-docx-to-pdf/") {
    // The EN twin is retired: keep hreflang pointing only at pages that exist.
    s = s.replace(/\n\s*<link rel="alternate" hreflang="en" href="https:\/\/fileconverter\.store\/blog\/en\/how-to\/convert-docx-to-pdf\/">/, "");
    s = s.replace(/(<link rel="alternate" hreflang="x-default" href=")https:\/\/fileconverter\.store\/blog\/en\/how-to\/convert-docx-to-pdf\/(">)/, `$1${DOMAIN}/blog/how-to/convert-docx-to-pdf/$2`);
  }
  if (s !== before) {
    fs.writeFileSync(file, crlf ? s.replace(/\n/g, "\r\n") : s);
    changed++;
  }
}
console.log(`Blog fixes applied (pricing mode: ${MODE}); ${changed} file(s) changed.`);
