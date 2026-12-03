// scripts/pricing_copy.js
// Every pricing-related sentence used by the generated EN pages lives here, so the
// paid -> freemium switch is one config flip (site_config.js PRICING_MODE) + regenerate.
// Never print a Pro price here until it is final.

// Completes "Pro ... makes …" sentences.
const PRO_FEATURES_SHORT = "batches of any size, video & audio and PDF to Word/Excel/PowerPoint unlimited";

const COPY = {
  paid: {
    navCta: "Get the app",
    heroCta: "Get it on Microsoft Store",
    priceLine: "One-time purchase · no subscription · free trial · Windows 10 & 11",
    descTail: {
      free: "Free trial in the Microsoft Store.",
      pro: "Free trial in the Microsoft Store.",
    },
    titleModifier: { free: "Offline", pro: "Offline" },
    tierHeading: "What does it cost?",
    tierBox: {
      free: "This conversion is included in File Converter Pro. The app is a one-time purchase in the Microsoft Store — no subscription — and the Store shows the price in your local currency. A free trial lets you test it on your own files first.",
      pro: "This conversion is included in File Converter Pro. The app is a one-time purchase in the Microsoft Store — no subscription — and the Store shows the price in your local currency. A free trial lets you test it on your own files first.",
    },
    tierFact: { free: "One-time purchase, free trial", pro: "One-time purchase, free trial" },
    faqCost: {
      q: "How much does File Converter Pro cost?",
      a: "It is a one-time purchase in the Microsoft Store with no subscription. The Store shows the price in your local currency, and you can try the app for free before buying.",
    },
    ctaButton: "Get File Converter Pro",
    ctaNote: "One-time purchase in the Microsoft Store. Free trial available.",
    offer: {
      "@type": "Offer",
      price: "6.99",
      priceCurrency: "USD",
      description: "One-time purchase in the Microsoft Store (US price; other markets are priced locally). Free trial available.",
    },
    hubPricingPara: "File Converter Pro is a one-time purchase in the Microsoft Store — no subscription — with a free trial so you can test conversions on your own files first.",
    installStep: { name: "Install File Converter Pro", text: "Get File Converter Pro from the Microsoft Store (a free trial is available) and open it." },
    faqBatch: {
      q: "Can I convert several files at once?",
      a: "Yes — add files and they are processed in the conversion queue, each with its own progress bar.",
    },
  },

  // Mirrors FileForge.Core/Licensing/ProFeatures.cs (FreeBatchLimit = 3, FreeProConversionsPerDay = 3,
  // shared by video/audio and PDF -> Word/Excel/PowerPoint). Image options are free.
  freemium: {
    navCta: "Get it free",
    heroCta: "Get it free on Microsoft Store",
    priceLine: "Free download · Pro is a one-time purchase · Windows 10 & 11",
    descTail: {
      free: "Free download from the Microsoft Store.",
      pro: "3 free a day, unlimited with Pro.",
    },
    titleModifier: { free: "Free & Offline", pro: "Offline" },
    tierHeading: "Free or Pro?",
    tierBox: {
      free: "This conversion is free: download File Converter Pro from the Microsoft Store and convert up to 3 files at a time, with quality, resize and black & white options included for images. Pro — a one-time purchase, no subscription — removes the 3-file limit and the daily limit on video, audio and PDF to Word/Excel/PowerPoint.",
      pro: "The free version includes 3 conversions like this per day (video, audio and PDF to Word/Excel/PowerPoint share that allowance). Pro — a one-time purchase, no subscription — makes " + PRO_FEATURES_SHORT + ".",
    },
    tierFact: { free: "Free, up to 3 files at a time", pro: "3 free a day, unlimited with Pro" },
    faqCost: {
      q: "Is File Converter Pro free?",
      a: "Yes. The app is a free download from the Microsoft Store. All image, document and spreadsheet conversions are free — including quality, resize and black & white options — for up to 3 files at a time. Video and audio conversion and PDF to Word/Excel/PowerPoint include 3 free conversions per day. Pro, a one-time purchase with no subscription, makes " + PRO_FEATURES_SHORT + ".",
    },
    ctaButton: "Get it free on Microsoft Store",
    ctaNote: "Free download. Pro is an optional one-time purchase — no subscription.",
    offer: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      description: "Free download from the Microsoft Store: image, document and spreadsheet conversions are free (up to 3 files at a time); video, audio and PDF to Word/Excel/PowerPoint include 3 free conversions per day. Pro is an optional one-time purchase (no subscription) that makes " + PRO_FEATURES_SHORT + ".",
    },
    hubPricingPara: "The app is a free download. Image, document and spreadsheet conversions are free for up to 3 files at a time; video, audio and PDF to Word/Excel/PowerPoint include 3 free conversions per day. Pro — a one-time purchase, no subscription — makes " + PRO_FEATURES_SHORT + ".",
    installStep: { name: "Install File Converter Pro", text: "Install File Converter Pro for free from the Microsoft Store and open it." },
    faqBatch: {
      q: "Can I convert many files at once?",
      a: "Yes — the free version converts up to 3 files at a time; Pro (a one-time purchase) converts any number of files in one go.",
    },
  },
};

module.exports = { COPY, PRO_FEATURES_SHORT };
