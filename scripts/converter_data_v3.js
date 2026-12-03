// scripts/converter_data_v3.js
// Fact-checked content for /en/convert/<pair>/ and /en/converters/<category>/ pages.
//
// Every behaviour described here was checked against the app source on 2026-12-03
// (C:\pet\FileConverter\src\FileForge.Converters + FileForge.App). If the app changes,
// update CONVERTERS / ROUTE_FACTS first — the pages are generated from them.
//
// Rules for editing:
//  - Only list conversions that CONVERTERS says the app can do.
//  - Describe what the app does today. Planned features belong nowhere in this file
//    except the pricing copy (scripts/pricing_copy.js), which is switched by PRICING_MODE.

// ---------------------------------------------------------------------------
// Formats
// ---------------------------------------------------------------------------
const FORMATS = {
  JPG: {
    label: "JPG", group: "image", exts: ".jpg, .jpeg, .jfif",
    about: "JPG (JPEG) is the most widely supported photo format. It uses lossy compression, so files are small but every re-save discards a little detail.",
    rows: { Compression: "Lossy", Transparency: "No", Animation: "No", "Best for": "Photos, email, uploads", "Opens in": "Practically everything" },
  },
  PNG: {
    label: "PNG", group: "image", exts: ".png",
    about: "PNG is a lossless image format with full transparency. It is ideal for screenshots, logos and graphics with sharp edges or text, but photos saved as PNG are much larger than JPGs.",
    rows: { Compression: "Lossless", Transparency: "Yes (alpha channel)", Animation: "No", "Best for": "Screenshots, logos, graphics", "Opens in": "Practically everything" },
  },
  WEBP: {
    label: "WebP", group: "image", exts: ".webp",
    about: "WebP is Google's web image format. Websites use it because it is smaller than JPG at similar quality, but many desktop editors, upload forms and older apps still do not accept it.",
    rows: { Compression: "Lossy or lossless", Transparency: "Yes", Animation: "Yes (animated WebP)", "Best for": "Images on websites", "Opens in": "Modern browsers; patchy in desktop apps" },
  },
  HEIC: {
    label: "HEIC", group: "image", exts: ".heic, .heif",
    about: "HEIC is the default photo format on iPhone and iPad (iOS 11 and later). It is roughly half the size of JPG at similar quality, but Windows cannot open it without extra codecs and most websites reject it.",
    rows: { Compression: "Lossy (HEVC-based)", Transparency: "Rarely used", Animation: "Live Photos store motion separately", "Best for": "Storing photos on Apple devices", "Opens in": "Apple devices; Windows only with extra codecs" },
  },
  AVIF: {
    label: "AVIF", group: "image", exts: ".avif",
    about: "AVIF is a newer image format based on the AV1 video codec. It compresses better than JPG and WebP and is increasingly served by websites, yet many desktop programs still cannot open it.",
    rows: { Compression: "Lossy or lossless (AV1)", Transparency: "Yes", Animation: "Possible", "Best for": "Next-generation web images", "Opens in": "Recent browsers; few desktop apps" },
  },
  GIF: {
    label: "GIF", group: "image", exts: ".gif",
    about: "GIF is an old, universally supported format limited to 256 colours per frame. It is still used for simple animations and small graphics, but it is a poor fit for photos.",
    rows: { Compression: "Lossless, 256 colours", Transparency: "On/off (1-bit)", Animation: "Yes", "Best for": "Short animations, simple graphics", "Opens in": "Practically everything" },
  },
  BMP: {
    label: "BMP", group: "image", exts: ".bmp",
    about: "BMP is the classic Windows bitmap format. Files are usually uncompressed, so they are large, but almost any Windows program can read them.",
    rows: { Compression: "Usually none", Transparency: "Rarely supported", Animation: "No", "Best for": "Legacy Windows software", "Opens in": "Windows apps; large to share" },
  },
  TIFF: {
    label: "TIFF", group: "image", exts: ".tif, .tiff",
    about: "TIFF is a high-quality format used by scanners, print shops and archives. Files are large and can hold several pages, but browsers and phones generally cannot display them.",
    rows: { Compression: "Usually lossless", Transparency: "Supported", Animation: "No (can hold multiple pages)", "Best for": "Scans, print, archiving", "Opens in": "Photo/print software; not browsers" },
  },
  SVG: {
    label: "SVG", group: "image", exts: ".svg",
    about: "SVG is a vector format: shapes are stored as XML instructions, so the image stays sharp at any size. Many apps and upload forms only accept raster images such as PNG or JPG.",
    rows: { Compression: "Text (vector)", Transparency: "Yes", Animation: "Possible (CSS/SMIL)", "Best for": "Logos, icons, illustrations", "Opens in": "Browsers and vector editors" },
  },
  ICO: {
    label: "ICO", group: "image", exts: ".ico",
    about: "ICO is the Windows icon format. One .ico file can bundle the same icon at several sizes, which Windows picks from depending on where the icon is shown.",
    rows: { Compression: "Container of small bitmaps", Transparency: "Yes", Animation: "No", "Best for": "Windows app and shortcut icons, favicons", "Opens in": "Windows; few image editors" },
  },

  PDF: {
    label: "PDF", group: "document", exts: ".pdf",
    about: "PDF is a fixed-layout format: it looks the same everywhere, which makes it the standard for sharing and printing — and awkward to edit. Scanned PDFs are just pictures of pages and contain no selectable text.",
    rows: { "What it holds": "Laid-out pages: text, images, vector graphics", Editable: "Not easily", "Best for": "Sharing, printing, archiving", "Opens in": "Any browser or PDF reader" },
  },
  DOCX: {
    label: "DOCX", group: "document", exts: ".docx",
    about: "DOCX is the Microsoft Word document format (Office Open XML). It is editable and widely supported by Word, LibreOffice and Google Docs. The older binary .doc format is a different file type.",
    rows: { "What it holds": "Formatted text, tables, images", Editable: "Yes", "Best for": "Writing and editing documents", "Opens in": "Word, LibreOffice, Google Docs" },
  },
  PPTX: {
    label: "PPTX", group: "document", exts: ".pptx",
    about: "PPTX is the PowerPoint presentation format (Office Open XML). Slides combine text boxes, images and layouts; opening them requires PowerPoint or a compatible viewer.",
    rows: { "What it holds": "Slides with text, images, layouts", Editable: "Yes", "Best for": "Presentations", "Opens in": "PowerPoint, LibreOffice Impress, Google Slides" },
  },
  TXT: {
    label: "TXT", group: "document", exts: ".txt",
    about: "TXT is plain text with no formatting. It opens in every editor on every system, which makes it the safest format for logs, notes and copying text between programs.",
    rows: { "What it holds": "Unformatted text", Editable: "Yes", "Best for": "Notes, logs, raw text", "Opens in": "Every editor" },
  },
  RTF: {
    label: "RTF", group: "document", exts: ".rtf",
    about: "RTF (Rich Text Format) is an older cross-platform document format with basic formatting. WordPad and many legacy programs save RTF by default.",
    rows: { "What it holds": "Text with basic formatting", Editable: "Yes", "Best for": "Exchanging simple formatted text", "Opens in": "Word, WordPad, LibreOffice" },
  },
  HTML: {
    label: "HTML", group: "document", exts: ".html, .htm",
    about: "HTML is the markup language of web pages. A saved .html file contains the text plus tags for headings, links and layout; styles and images usually live in separate files.",
    rows: { "What it holds": "Text marked up with tags", Editable: "Yes (in any text editor)", "Best for": "Web pages, e-mail templates", "Opens in": "Any browser" },
  },
  MD: {
    label: "Markdown", group: "document", exts: ".md, .markdown",
    about: "Markdown is a lightweight plain-text syntax (# headings, **bold**, - lists) used for README files, wikis, documentation sites and note apps such as Obsidian.",
    rows: { "What it holds": "Plain text with simple markup", Editable: "Yes (in any text editor)", "Best for": "Docs, READMEs, notes", "Opens in": "Text editors, GitHub, note apps" },
  },

  XLSX: {
    label: "XLSX", group: "data", exts: ".xlsx",
    about: "XLSX is the Excel workbook format. It can hold several worksheets with formulas and formatting; many tools that import data only accept CSV or JSON instead.",
    rows: { Structure: "Workbook of worksheets (rows and columns)", "Best for": "Spreadsheets, reports", "Opens in": "Excel, LibreOffice Calc, Google Sheets" },
  },
  CSV: {
    label: "CSV", group: "data", exts: ".csv",
    about: "CSV (comma-separated values) is plain text with one record per line. Almost every database, CRM, e-shop and analytics tool can import it.",
    rows: { Structure: "One table, comma-separated, header row", "Best for": "Imports/exports between systems", "Opens in": "Any spreadsheet or text editor" },
  },
  JSON: {
    label: "JSON", group: "data", exts: ".json",
    about: "JSON is the data format of web APIs and JavaScript. Tabular data is usually represented as an array of objects, one object per row.",
    rows: { Structure: "Nested objects and arrays", "Best for": "APIs, web apps, configuration", "Opens in": "Code editors, browsers, developer tools" },
  },

  MP4: {
    label: "MP4", group: "video", exts: ".mp4",
    about: "MP4 is the most compatible video container: phones, TVs, browsers, editors and social networks all play it.",
    rows: { "App output": "H.264 video + AAC audio", "Best for": "Sharing and playback anywhere", Compatibility: "Universal" },
  },
  MOV: {
    label: "MOV", group: "video", exts: ".mov",
    about: "MOV is Apple's QuickTime container — the format iPhones and many cameras record. Recent iPhones often store HEVC video inside it, which some Windows apps and older devices cannot play.",
    rows: { "App output": "H.264 video + AAC audio", "Best for": "Apple devices, editing", Compatibility: "Good on Apple; mixed on Windows/Android" },
  },
  MKV: {
    label: "MKV", group: "video", exts: ".mkv",
    about: "MKV (Matroska) is a flexible open container that can hold many audio and subtitle tracks. Media players love it; phones, TVs and editing apps often do not.",
    rows: { "App output": "H.264 video + AAC audio", "Best for": "Archiving, media players", Compatibility: "PC media players; limited on TVs/phones" },
  },
  AVI: {
    label: "AVI", group: "video", exts: ".avi",
    about: "AVI is an old Microsoft container from the 1990s. It is still found on camcorders and old downloads, but it handles modern codecs poorly and files tend to be large.",
    rows: { "App output": "MPEG-4 Part 2 video + MP3 audio", "Best for": "Legacy players and software", Compatibility: "Old Windows software" },
  },
  WEBM: {
    label: "WebM", group: "video", exts: ".webm",
    about: "WebM is an open web video format used by browsers, YouTube and screen recorders. Editors, phones and messaging apps frequently refuse it.",
    rows: { "App output": "VP8 video + Vorbis audio", "Best for": "Web pages, browser playback", Compatibility: "Browsers; limited in editors" },
  },
  WMV: {
    label: "WMV", group: "video", exts: ".wmv",
    about: "WMV (Windows Media Video) was Microsoft's video format for Windows Media Player. Modern phones, Macs and web platforms rarely support it.",
    rows: { "App output": "WMV2 video + WMA2 audio", "Best for": "Legacy Windows playback", Compatibility: "Older Windows software" },
  },

  MP3: {
    label: "MP3", group: "audio", exts: ".mp3",
    about: "MP3 is the most compatible audio format — every phone, car stereo, player and website plays it.",
    rows: { Compression: "Lossy", "App output": "MP3 (LAME), 192 kbps", "Best for": "Music and voice anywhere" },
  },
  WAV: {
    label: "WAV", group: "audio", exts: ".wav",
    about: "WAV stores uncompressed audio. It is the safe choice for editing and for software that only accepts PCM audio, at the cost of large files (about 10 MB per stereo minute).",
    rows: { Compression: "None (PCM)", "App output": "16-bit PCM", "Best for": "Editing, DAWs, legacy software" },
  },
  FLAC: {
    label: "FLAC", group: "audio", exts: ".flac",
    about: "FLAC is lossless compressed audio: about half the size of WAV with bit-identical sound. Audiophiles and music archives use it, but many phones, cars and apps do not play it.",
    rows: { Compression: "Lossless", "App output": "FLAC (lossless)", "Best for": "Archiving music without loss" },
  },
  AAC: {
    label: "AAC", group: "audio", exts: ".aac",
    about: "AAC is a lossy codec that sounds better than MP3 at the same bitrate. Raw .aac files (ADTS streams) are less widely supported than AAC inside .m4a or .mp4.",
    rows: { Compression: "Lossy", "App output": "AAC, 192 kbps", "Best for": "Streaming, Apple devices" },
  },
  OGG: {
    label: "OGG", group: "audio", exts: ".ogg",
    about: "OGG usually contains Vorbis or Opus audio. It is common in games, Linux software and some messengers, but many devices and editors do not accept it.",
    rows: { Compression: "Lossy", "App output": "Vorbis, 192 kbps", "Best for": "Games, open-source software" },
  },
  M4A: {
    label: "M4A", group: "audio", exts: ".m4a",
    about: "M4A is AAC audio in an MPEG-4 container. iPhone voice memos, iTunes purchases and many recorders use it.",
    rows: { Compression: "Lossy (AAC)", "App output": "AAC 192 kbps in an iPod-compatible container", "Best for": "Apple devices, voice memos" },
  },
  OPUS: {
    label: "OPUS", group: "audio", exts: ".opus",
    about: "Opus is a modern, very efficient audio codec used for voice messages (for example WhatsApp), Discord and web calls. Many older players, editors and transcription tools do not open .opus files.",
    rows: { Compression: "Lossy", "App output": "Opus, 128 kbps", "Best for": "Voice messages, streaming" },
  },
  WMA: {
    label: "WMA", group: "audio", exts: ".wma",
    about: "WMA (Windows Media Audio) was Microsoft's music format for Windows Media Player. Phones, car stereos and Apple devices often refuse it.",
    rows: { Compression: "Usually lossy", "App output": "— (input only)", "Best for": "Old Windows music libraries" },
  },
  AIFF: {
    label: "AIFF", group: "audio", exts: ".aif, .aiff",
    about: "AIFF is Apple's uncompressed audio format, the Mac counterpart of WAV. Files are large and some Windows apps do not support them.",
    rows: { Compression: "None (PCM)", "App output": "— (input only)", "Best for": "Mac audio production" },
  },
  AMR: {
    label: "AMR", group: "audio", exts: ".amr",
    about: "AMR is a speech codec used for call recordings and voice notes on older phones. Most music players and editors cannot open it.",
    rows: { Compression: "Lossy (speech)", "App output": "— (input only)", "Best for": "Voice recordings" },
  },
  MPG: {
    label: "MPG", group: "video", exts: ".mpg, .mpeg",
    about: "MPG/MPEG files use the MPEG-1 or MPEG-2 video standards from the 1990s — typical for DVD-era recordings, old camcorders and TV captures. They are large, and many phones and editors no longer play them.",
    rows: { "App output": "— (input only)", "Best for": "Legacy recordings", Compatibility: "Desktop players; poor on phones" },
  },
  VOB: {
    label: "VOB", group: "video", exts: ".vob",
    about: "VOB files hold the video of a DVD (the VIDEO_TS folder): MPEG-2 video with the disc's audio tracks, split into chunks of about 1 GB. Most phones, TVs and editors will not open them directly.",
    rows: { "App output": "— (input only)", "Best for": "DVD video", Compatibility: "DVD players, VLC" },
  },
  FLV: {
    label: "FLV", group: "video", exts: ".flv",
    about: "FLV (Flash Video) was the web video format of the Flash era. Flash is gone, so FLV files from old downloads, webcams and recorders rarely play in modern apps.",
    rows: { "App output": "— (input only)", "Best for": "Old web downloads", Compatibility: "Few modern apps" },
  },
  TS: {
    label: "TS", group: "video", exts: ".ts, .mts, .m2ts",
    about: "TS (MPEG transport stream) files come from TV recordings, AVCHD camcorders (.mts/.m2ts) and stream downloads. Editing apps and phones often struggle with them.",
    rows: { "App output": "— (input only)", "Best for": "TV and camcorder recordings", Compatibility: "Media players; patchy elsewhere" },
  },
  THREEGP: {
    label: "3GP", group: "video", exts: ".3gp",
    about: "3GP is the video format of older mobile phones. The files are small and low-resolution, and many current devices and apps cannot play them.",
    rows: { "App output": "— (input only)", "Best for": "Old phone videos", Compatibility: "Old phones, VLC" },
  },
  M4V: {
    label: "M4V", group: "video", exts: ".m4v",
    about: "M4V is Apple's variant of MP4 used by iTunes and some video exports. Unprotected M4V files are essentially MP4; copy-protected iTunes purchases cannot be converted.",
    rows: { "App output": "— (input only)", "Best for": "Apple exports", Compatibility: "Apple devices; most players" },
  },
};

// Format groups and the order they are listed in.
const GROUPS = {
  image: ["JPG", "PNG", "WEBP", "HEIC", "AVIF", "GIF", "BMP", "TIFF", "SVG", "ICO"],
  document: ["PDF", "DOCX", "PPTX", "TXT", "RTF", "HTML", "MD"],
  data: ["XLSX", "CSV", "JSON"],
  video: ["MP4", "MOV", "MKV", "AVI", "WEBM", "WMV", "MPG", "VOB", "FLV", "TS", "THREEGP", "M4V"],
  audio: ["MP3", "WAV", "FLAC", "AAC", "OGG", "M4A", "OPUS", "WMA", "AIFF", "AMR"],
};

// ---------------------------------------------------------------------------
// Converter model — mirrors src/FileForge.Converters (registration order in App.xaml.cs),
// checked against app commit f05fc42 (2026-12-03). JPEG is folded into JPG; legacy XLS is left out
// on purpose (ClosedXML cannot read it). "40+" formats: 42 counted here (the app's own count is 43).
// ---------------------------------------------------------------------------
const RASTER = ["PNG", "JPG", "WEBP", "BMP", "TIFF", "GIF"];
const VIDEO_OUT = ["MP4", "AVI", "MKV", "MOV", "WEBM", "WMV"];
const VIDEO_IN = GROUPS.video;
const AUDIO_OUT = ["MP3", "WAV", "FLAC", "AAC", "OGG", "M4A", "OPUS"];
const AUDIO_IN = GROUPS.audio;
// Same format as source and target = recompress/resize (ConverterViewModel.RefreshTargets).
const RECOMPRESS = ["JPG", "PNG", "WEBP", "BMP", "TIFF", "AVIF"];
const CONVERTERS = [
  { route: "image", src: RASTER, dst: RASTER },
  { route: "magick", src: ["HEIC", "AVIF", ...RASTER], dst: [...RASTER, "AVIF", "ICO"], can: (s, t) => s === "HEIC" || s === "AVIF" || t === "AVIF" || t === "ICO" },
  { route: "vector", src: ["SVG", "ICO"], dst: ["PNG", "JPG", "BMP", "ICO", "WEBP"] },
  { route: "text", src: ["MD", "HTML", "TXT"], dst: ["MD", "HTML", "TXT"] },
  { route: "text2pdf", src: ["TXT", "MD", "HTML"], dst: ["PDF"] },
  { route: "img2pdf", src: [...RASTER, "HEIC", "AVIF"], dst: ["PDF"] },
  { route: "pdf", src: ["PDF"], dst: ["TXT", "MD", "HTML", "DOCX", "PNG", "JPG", "XLSX", "PPTX"] },
  { route: "rtf", src: ["RTF", "TXT", "HTML", "MD"], dst: ["RTF", "TXT", "HTML", "MD"] },
  { route: "docx", src: ["DOCX"], dst: ["TXT", "HTML", "MD", "PDF"] },
  { route: "pptx", src: ["PPTX"], dst: ["TXT", "HTML", "MD", "PDF"] },
  { route: "data", src: ["XLSX", "CSV", "JSON"], dst: ["XLSX", "CSV", "JSON"] },
  { route: "video", src: [...VIDEO_IN, "GIF"], dst: [...VIDEO_OUT, "GIF"], can: (s, t) => !(s === "GIF" && t === "GIF") },
  { route: "audio", src: [...AUDIO_IN, ...VIDEO_IN], dst: AUDIO_OUT },
];

function routeFor(from, to) {
  if (from === to) return RECOMPRESS.includes(from) ? "recompress" : null;
  for (const c of CONVERTERS) {
    if (!c.src.includes(from) || !c.dst.includes(to)) continue;
    if (c.can && !c.can(from, to)) continue;
    return c.route;
  }
  return null;
}

// Every format-changing conversion path (same-format recompress/resize is counted separately).
function allConversions() {
  const seen = new Set();
  const out = [];
  for (const c of CONVERTERS) {
    for (const s of c.src) for (const t of c.dst) {
      if (s === t) continue;
      const r = routeFor(s, t);
      if (!r) continue;
      const k = s + ">" + t;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ from: s, to: t, route: r });
    }
  }
  return out;
}

// Tiers as implemented in FileForge.Core/Licensing/ProFeatures.cs:
//   "free"  — image, document and data conversions (incl. PDF -> text/images, images -> PDF, ICO, recompress)
//   "daily" — video/audio (incl. video <-> GIF) and PDF -> Word/Excel/PowerPoint: 3 free per day, unlimited with Pro
// Batch size (3 files at a time free, unlimited with Pro) is not a per-conversion tier.
function tierFor(from, to) {
  const g = (k) => FORMATS[k].group;
  if (g(from) === "video" || g(from) === "audio" || g(to) === "video" || g(to) === "audio") return "pro";
  if (from === "PDF" && ["DOCX", "XLSX", "PPTX"].includes(to)) return "pro";
  return "free";
}

// ---------------------------------------------------------------------------
// What the app really does per route (shown under "What you get").
// ---------------------------------------------------------------------------
const FFMPEG_NOTE = "The first video or audio conversion downloads FFmpeg, the free open-source codec pack, once (internet needed for that download only). After that, conversions run offline and your files never leave your PC.";
const IMAGE_OPTIONS = "Optional settings: quality (default 90) for JPG/WebP/AVIF, a new width or height (one value keeps the proportions) and black & white.";
const ICO_FACT = "The .ico contains six sizes — 256, 128, 64, 48, 32 and 16 px — which Windows uses for the taskbar, Explorer and shortcuts and browsers use for favicons. Start from a square image for the sharpest icon.";

const ROUTE_FACTS = {
  image: (f, t) => [
    `Converted with the ImageSharp library inside the app; the result is saved next to the original as <code>name_converted.${ext(t)}</code>.`,
    t === "JPG" || t === "WEBP" ? `${FORMATS[t].label} is a lossy format: files get much smaller in exchange for a small, usually hard-to-see loss of detail.` : t === "PNG" ? "PNG output is lossless, so no detail is lost — files are larger than JPGs." : `${FORMATS[t].label} output keeps the full pixel resolution of the original unless you resize.`,
    t === "JPG" || t === "BMP" ? `${FORMATS[t].label} has no transparency, so transparent areas of the source are not preserved.` : f === "GIF" ? "An animated GIF becomes a still image (its first frame). To keep the animation, convert GIF to MP4 instead." : "Dimensions stay the same unless you enter a new size.",
    IMAGE_OPTIONS,
  ],
  magick: (f, t) => t === "ICO"
    ? [
        ICO_FACT,
        f === "JPG" || f === "BMP" ? `${FORMATS[f].label} has no transparency, so the icon keeps the image's background.` : "Transparent areas of the source stay transparent in the icon.",
        `The result is saved next to the original as <code>name_converted.ico</code>.`,
      ]
    : [
        f === "HEIC" || f === "AVIF"
          ? `${FORMATS[f].label} is decoded by a codec built into the app (libheif via Magick.NET), so you do not need the HEIF/AV1 extensions from the Microsoft Store or iCloud for Windows.`
          : "AVIF is encoded by a codec built into the app (libheif via Magick.NET) — no extra Windows extensions needed.",
        t === "JPG" || t === "WEBP" || t === "AVIF" ? `${FORMATS[t].label} is lossy, so the file is compact; the full resolution of the photo is kept unless you resize.` : t === "PNG" ? "PNG output is lossless — every decoded pixel is kept." : `${FORMATS[t].label} output keeps the full resolution of the original unless you resize.`,
        `The result is saved next to the original as <code>name_converted.${ext(t)}</code>.`,
        IMAGE_OPTIONS,
      ],
  recompress: (f) => [
    `Pick ${FORMATS[f].label} as both source and target: the image is saved again as ${FORMATS[f].label} with the quality and size you set.`,
    IMAGE_OPTIONS,
    `The original stays untouched; the result is saved next to it as <code>name_converted.${ext(f)}</code>.`,
  ],
  vector: (f, t) => f === "SVG"
    ? [
        "By default the SVG is rasterised onto a 1024 × 1024 pixel canvas, so square artwork such as logos and icons gives the best result.",
        t === "ICO" ? ICO_FACT : `The result is saved next to the original as <code>name_converted.${ext(t)}</code>.`,
      ]
    : [
        "An .ico file can hold several sizes; the app exports one of them — the standard size Windows selects, usually 32 × 32 px — not every size inside.",
        `The result is saved next to the original as <code>name_converted.${ext(t)}</code>.`,
      ],
  img2pdf: (f) => [
    "The image is placed on a single A4 page with a 1 cm margin and scaled to fit, keeping its proportions.",
    "Each conversion turns one image into one PDF; combining several images into a single PDF is not supported.",
    f === "TIFF" ? "For multi-page TIFF files only the first page is converted." : f === "HEIC" || f === "AVIF" ? `${FORMATS[f].label} is decoded by the codec built into the app — no extra Windows extensions needed.` : "The output is saved next to the original as <code>name_converted.pdf</code>.",
  ],
  pdf: (f, t) => {
    if (t === "JPG" || t === "PNG") return [
      `Every page is rendered (with PDFium) to its own ${t} image, at up to 1920 × 2560 pixels.`,
      `A one-page PDF gives <code>name_converted.${ext(t)}</code>; longer PDFs give <code>name_converted_1.${ext(t)}</code>, <code>name_converted_2.${ext(t)}</code> and so on, in the same folder.`,
      t === "PNG" ? "PNG pages are lossless — best for text and diagrams you want to keep crisp." : "JPG pages are compressed — smaller files, ideal for previews and sharing.",
    ];
    if (t === "DOCX") return [
      "Works with text-based PDFs: each line of text becomes a paragraph, with font size, bold and italic kept, and a page break after every page.",
      "Images and table structures are not rebuilt. Scanned PDFs without a text layer produce empty pages — there is no OCR.",
      "Optional exact-layout mode: tick the option to keep the page layout and each page goes into the Word file as a picture — it looks exactly like the PDF but the text is not editable.",
    ];
    if (t === "XLSX") return [
      "Each PDF page becomes its own worksheet (Page 1, Page 2, …), with one line of text per row in column A.",
      "Table columns are not split into separate cells, so tables usually need tidying afterwards (for example with Excel's Text to Columns).",
      "Text-based PDFs only — scanned pages without a text layer come out empty (no OCR).",
    ];
    if (t === "PPTX") return [
      "Creates one slide per PDF page containing that page's text.",
      "Layout, images and fonts are not carried over — it is a quick way to get editable text into PowerPoint, not a visual copy.",
      "Text-based PDFs only — scanned pages without a text layer come out empty (no OCR).",
    ];
    return [
      "Extracts the text layer of every page (with PdfPig) in reading order.",
      "Images, fonts and layout are not part of the output. Scanned PDFs without a text layer give no text — there is no OCR.",
      `The result is saved next to the original as <code>name_converted.${ext(t)}</code>.`,
    ];
  },
  docx: (f, t) => t === "PDF"
    ? [
        "The app reads the paragraph and table text from the .docx file and typesets it as a clean A4 PDF in Arial 11 pt.",
        "Fonts, colours, images, headers/footers and the original page layout are not copied — this suits text documents, not designed layouts.",
        "Only .docx is supported; convert legacy .doc files to .docx in Word or LibreOffice first.",
      ]
    : [
        `Paragraph and table text from the .docx file is written to ${FORMATS[t].label}; images and styling are not included.`,
        `The result is saved next to the original as <code>name_converted.${ext(t)}</code>.`,
        "Only .docx is supported — legacy .doc files need to be re-saved as .docx first.",
      ],
  pptx: (f, t) => [
    `The app reads the text of every slide, in slide order, and writes it to ${t === "PDF" ? "an A4 PDF (Arial 11 pt)" : FORMATS[t].label}.`,
    "Slide design, images, charts and animations are not reproduced — the output is the slide text.",
    `The result is saved next to the original as <code>name_converted.${ext(t)}</code>.`,
  ],
  text2pdf: (f) => [
    "The text is typeset on A4 pages in Arial 11 pt, with blank lines starting new paragraphs.",
    f === "HTML" ? "HTML tags, CSS and images are removed — the PDF contains the page's text, not a rendering of the web page." : f === "MD" ? "Markdown symbols are removed; headings, lists and links become plain text in the PDF." : "The PDF is saved next to the original as <code>name_converted.pdf</code>.",
  ],
  text: (f, t) => [
    f === "MD" && t === "HTML" ? "Markdown is converted with Markdig, a CommonMark-compliant engine (tables and other common extensions included)."
      : f === "HTML" && t === "MD" ? "Headings (h1–h3), paragraphs, bold, italic, code, links and lists are converted to Markdown syntax; scripts and styles are dropped."
      : f === "HTML" ? "Tags are stripped and the visible text is kept." : t === "HTML" ? "The text is HTML-escaped and line breaks become <code>&lt;br&gt;</code> tags in a minimal HTML page." : t === "MD" ? "The text is saved as Markdown paragraphs." : "Markdown symbols are removed and the plain text is kept.",
    `The result is saved next to the original as <code>name_converted.${ext(t)}</code>.`,
  ],
  rtf: (f, t) => [
    f === "RTF" ? "RTF control codes are stripped and the document text is kept." : "The text is wrapped in a minimal RTF document.",
    `The result is saved next to the original as <code>name_converted.${ext(t)}</code>.`,
  ],
  data: (f, t) => [
    f === "XLSX" ? "The first worksheet is read and its first used row becomes the column headers. Known limitation: empty cells in the middle of a row are skipped, which shifts the following values one column to the left — fill gaps before converting."
      : f === "CSV" ? "The CSV must be comma-separated and start with a header row."
      : "The JSON must be an array of flat objects; the keys of the first object become the columns.",
    t === "CSV" ? "CSV output is comma-separated and saved as UTF-8."
      : t === "JSON" ? "JSON output is an indented array of objects, one per row, keyed by the column headers. Every value is written as a string (for example \"42\")."
      : "XLSX output has one sheet named Sheet1 with a bold header row. Values are stored as text cells, so Excel may flag numbers as “stored as text”.",
    `The result is saved next to the original as <code>name_converted.${ext(t)}</code>.`,
  ],
  video: (f, t) => t === "GIF"
    ? [
        "FFmpeg turns the video into a looping animated GIF at 12 frames per second, at most 640 px wide (smaller videos keep their size), with a two-pass colour palette for clean colours.",
        "GIF has no sound, and long clips make large GIFs — use short clips (the app has no trimming).",
        FFMPEG_NOTE,
      ]
    : [
        f === "GIF" ? `The animation is encoded with FFmpeg as ${FORMATS[t].rows["App output"].split(" video")[0]} video (no sound — GIF has none), with even dimensions so every player accepts it.` : `The video is re-encoded with FFmpeg to ${FORMATS[t].rows["App output"]}.`,
        "Re-encoding takes time on long videos and is limited by your CPU; the source file is left untouched.",
        FFMPEG_NOTE,
      ],
  audio: (f, t) => {
    const fromVideo = FORMATS[f].group === "video";
    const lossless = ["WAV", "FLAC"];
    return [
      fromVideo ? `The audio track is extracted from the video and encoded as ${FORMATS[t].rows["App output"]}; the picture is discarded and the video file is left untouched.` : `The audio is converted with FFmpeg to ${FORMATS[t].rows["App output"]}.`,
      !fromVideo && lossless.includes(f) && !lossless.includes(t) ? "Converting lossless audio to a lossy format makes the file much smaller but cannot be undone — keep the original if you may edit it later."
        : !fromVideo && !lossless.includes(f) && lossless.includes(t) ? "The output is larger but cannot restore detail removed by the original lossy compression."
        : `The result is saved next to the original as <code>name_converted.${ext(t)}</code>.`,
      FFMPEG_NOTE,
    ];
  },
};

function ext(k) {
  // Output extension = app enum name lowercased (GenerateOutputPath in ConverterViewModel).
  return { JPG: "jpg", PNG: "png", WEBP: "webp", BMP: "bmp", TIFF: "tiff", GIF: "gif", AVIF: "avif", ICO: "ico", PDF: "pdf", DOCX: "docx", PPTX: "pptx", TXT: "txt", RTF: "rtf", HTML: "html", MD: "md", XLSX: "xlsx", CSV: "csv", JSON: "json", MP4: "mp4", MOV: "mov", MKV: "mkv", AVI: "avi", WEBM: "webm", WMV: "wmv", MP3: "mp3", WAV: "wav", FLAC: "flac", AAC: "aac", OGG: "ogg", M4A: "m4a", OPUS: "opus" }[k];
}

// How to get the file into the app. Wording is deliberately label-agnostic: the UI is being
// redesigned for the freemium release (drop zone + Browse button + From/To + Convert + queue
// exist in both the current and the new build).
function addStep(f, slug) {
  if (slug === "video-to-mp3") return { name: "Add your video", text: "Drag a video file (MP4, MOV, MKV, AVI, WebM, WMV, MPG, VOB, FLV, TS, 3GP or M4V) into the app window, or use the Browse button to pick it." };
  if (slug === "video-to-gif") return { name: "Add your video", text: "Drag an MP4, MOV, MKV, WebM, AVI, WMV, MPG, VOB, FLV, TS, 3GP or M4V file into the app window, or use the Browse button to pick it." };
  if (slug === "resize-image") return { name: "Add your image", text: "Drag a JPG, PNG, WebP, BMP, TIFF or AVIF image into the app window, or use the Browse button to pick it." };
  if (slug === "jfif-to-jpg") return { name: "Add the JFIF file", text: "Drag the .jfif file into the app window, or use the Browse button to pick it. The app opens JFIF as a JPEG image." };
  if (slug === "image-to-pdf") return { name: "Add your image", text: "Drag a JPG, PNG, HEIC, WebP, AVIF, TIFF, BMP or GIF file into the app window, or use the Browse button to pick it." };
  return { name: `Add the ${FORMATS[f].label} file`, text: `Drag the ${FORMATS[f].exts.split(",")[0].trim()} file into the app window, or use the Browse button to pick it.` };
}

// ---------------------------------------------------------------------------
// Categories (hub pages under /en/converters/)
// ---------------------------------------------------------------------------
const CATEGORIES = [
  {
    slug: "image-converter", name: "Image Converter", groupFilter: (c) => ["image", "magick", "vector"].includes(c.route),
    title: "Image Converter for Windows — HEIC, WebP, AVIF | File Converter Pro",
    h1: "Image Converter for Windows",
    descCore: "Convert, compress and resize HEIC, WebP, AVIF, PNG, JPG, GIF, BMP, TIFF, SVG and ICO images on Windows 10 & 11.",
    intro: [
      "File Converter Pro converts between 10 image formats on your own PC: everyday formats (JPG, PNG, GIF, BMP, TIFF), web formats (WebP, AVIF), iPhone photos (HEIC) and icon/vector files (SVG, ICO). It also creates multi-size Windows icons (16–256 px) from PNG, JPG, WebP, BMP, TIFF, GIF, HEIC and AVIF. Nothing is uploaded, so private photos and work screenshots stay on your computer.",
      "Every image conversion can set the quality, a new width or height and black & white; choosing the same format as source and target (JPG → JPG, PNG → PNG, WebP, BMP, TIFF or AVIF) simply compresses or resizes the image. HEIC and AVIF are decoded by a codec bundled with the app, so you do not need the HEIF or AV1 extensions from the Microsoft Store. SVG files are rasterised (1024 × 1024 px by default).",
    ],
    faq: [
      { q: "Which image formats can File Converter Pro read and write?", a: "It reads JPG (including .jpeg and .jfif), PNG, WebP, HEIC/HEIF, AVIF, GIF, BMP, TIFF, SVG and ICO. It writes JPG, PNG, WebP, AVIF, GIF, BMP, TIFF and ICO. HEIC is read-only; animated GIFs can also be turned into video on the video converter page." },
      { q: "Can I compress or resize images without changing the format?", a: "Yes. Pick the same format as the target (for example JPG → JPG) and set the quality and/or a new width or height; this works for JPG, PNG, WebP, BMP, TIFF and AVIF. If you set no size, the original dimensions are kept." },
    ],
    featured: ["heic-to-jpg", "webp-to-jpg", "png-to-jpg", "jpg-to-png", "compress-jpg", "resize-image", "avif-to-jpg", "heic-to-png", "webp-to-png", "jpg-to-webp", "png-to-webp", "png-to-ico", "jpg-to-ico", "jfif-to-jpg", "avif-to-png", "tiff-to-jpg", "bmp-to-jpg", "gif-to-jpg", "svg-to-png", "svg-to-jpg", "ico-to-png"],
  },
  {
    slug: "pdf-converter", name: "PDF Converter", groupFilter: (c) => c.from === "PDF" || c.to === "PDF",
    title: "Offline PDF Converter for Windows 10 & 11 | File Converter Pro",
    h1: "Offline PDF Converter for Windows",
    descCore: "Convert PDF to Word, Excel, JPG or text, and images or documents to PDF, on Windows 10 & 11 without uploading.",
    intro: [
      "File Converter Pro works with PDFs in both directions, entirely on your PC. From PDF it extracts text to Word (DOCX), Excel (XLSX), PowerPoint (PPTX), TXT, HTML and Markdown, and renders every page to JPG or PNG. To PDF it converts images (JPG, PNG, HEIC, WebP, AVIF, TIFF, BMP, GIF) and text documents (DOCX, PPTX, TXT, Markdown, HTML).",
      "Be aware of the limits: text extraction needs a real text layer — scanned PDFs are pictures and there is no OCR — and documents converted to PDF are typeset as clean text (A4, Arial 11 pt) rather than reproducing the original layout. Merging, splitting, compressing and password-protecting PDFs are not features of the app.",
    ],
    faq: [
      { q: "Can it convert scanned PDFs?", a: "Scanned PDFs can be rendered to JPG or PNG, but converting them to Word, Excel, PowerPoint or text gives empty output because the app has no OCR (text recognition)." },
      { q: "Can I merge several images or PDFs into one PDF?", a: "No. Each conversion turns one file into one PDF. Merging, splitting, compressing and password-protecting PDFs are not supported." },
    ],
    featured: ["pdf-to-word", "pdf-to-jpg", "pdf-to-excel", "pdf-to-png", "pdf-to-pptx", "pdf-to-txt", "jpg-to-pdf", "png-to-pdf", "heic-to-pdf", "image-to-pdf", "tiff-to-pdf", "word-to-pdf", "docx-to-pdf", "pptx-to-pdf", "txt-to-pdf", "markdown-to-pdf", "html-to-pdf"],
  },
  {
    slug: "document-converter", name: "Document Converter", groupFilter: (c) => FORMATS[c.from].group === "document" && FORMATS[c.to].group === "document" && c.from !== "PDF" && c.to !== "PDF",
    title: "DOCX, HTML & Markdown Converter for Windows | File Converter Pro",
    h1: "Document Converter for Windows",
    descCore: "Convert DOCX, PPTX, RTF, HTML, Markdown and TXT on Windows 10 & 11 — clean text from Word, HTML to Markdown.",
    intro: [
      "File Converter Pro moves text between document formats on your PC: Word (DOCX) and PowerPoint (PPTX) to TXT, HTML or Markdown, Markdown to HTML (Markdig engine), HTML to Markdown, RTF to and from text formats — plus conversions to PDF, covered on the PDF converter page.",
      "These conversions carry the text, not the design: images, fonts and page layouts are not copied. That makes them ideal for reusing content — publishing Word text on a website, moving notes into Markdown, or cleaning RTF into plain text.",
    ],
    faq: [
      { q: "Are legacy .doc files supported?", a: "No — only .docx. Open a .doc file in Word or LibreOffice and save it as .docx first." },
      { q: "Will the converted document look like the original?", a: "The text and paragraph structure come across; styling, images and layout do not. For Markdown to HTML and HTML to Markdown, headings, lists, links and emphasis are converted properly." },
      { q: "Which document conversions are there besides PDF?", a: "DOCX and PPTX to TXT, HTML or Markdown; Markdown, HTML and TXT to each other; and RTF to and from TXT, HTML and Markdown. Conversions to PDF are listed on the PDF converter page." },
    ],
    featured: ["docx-to-html", "docx-to-markdown", "html-to-markdown", "rtf-to-txt", "word-to-pdf", "docx-to-pdf", "pptx-to-pdf", "markdown-to-pdf"],
  },
  {
    slug: "data-converter", name: "Data Converter", groupFilter: (c) => FORMATS[c.from].group === "data",
    title: "Excel, CSV & JSON Converter for Windows — Offline | File Converter Pro",
    h1: "Excel, CSV and JSON Converter for Windows",
    descCore: "Convert between Excel (XLSX), CSV and JSON on Windows 10 & 11 — spreadsheets to JSON and back, no uploading.",
    intro: [
      "File Converter Pro converts tabular data between XLSX, CSV and JSON in every direction, on your PC. Customer lists, price lists and exports stay on your computer instead of being uploaded to a web converter.",
      "Conversions read the first worksheet of an XLSX file and treat the first row as column headers. JSON is read and written as an array of flat objects (one per row); CSV output is comma-separated UTF-8. Formulas, formatting and additional worksheets are not carried over.",
      "Typical jobs: exporting a product list from Excel to CSV for an online-shop import, turning a CSV export into JSON for a script or an API test, or opening a JSON API response in Excel to review it. Because the conversion runs locally, customer and sales data never pass through a third-party server.",
    ],
    faq: [
      { q: "Which worksheet is converted from an Excel file?", a: "The first worksheet. Its first used row is treated as the column headers. To convert another sheet, move it to the first position in Excel and save." },
      { q: "Can it convert nested JSON?", a: "It expects an array of flat objects, like an exported table. Nested objects or arrays inside a row are not flattened into separate columns." },
      { q: "Are numbers and dates kept as numbers?", a: "Values are carried over as text. JSON output writes every value as a string, and XLSX output stores values as text cells, so convert number or date columns in Excel or in your code before calculating with them." },
      { q: "Does it support legacy .xls files?", a: "No. Only .xlsx workbooks can be read; open old .xls files in Excel or LibreOffice and save them as .xlsx first." },
    ],
    featured: ["xlsx-to-csv", "csv-to-xlsx", "csv-to-json", "json-to-xlsx"],
  },
  {
    slug: "video-converter", name: "Video Converter", groupFilter: (c) => c.route === "video",
    title: "Video Converter for Windows — MP4, MOV, MKV, GIF | File Converter Pro",
    h1: "Offline Video Converter for Windows",
    descCore: "Convert MP4, MOV, MKV, AVI, WebM, WMV, MPG, VOB, FLV and more on Windows 10 & 11, or make GIFs. Stays on your PC.",
    intro: [
      "File Converter Pro converts video to MP4, MOV, MKV, AVI, WebM and WMV, and reads twelve video formats — those six plus MPG/MPEG, VOB (DVD), FLV, TS/MTS/M2TS, 3GP and M4V. It also turns any of them into a looping animated GIF, turns GIFs back into video, and extracts the soundtrack to MP3, WAV, FLAC, AAC, OGG, M4A or OPUS. Conversion is done by FFmpeg on your own computer, so large and private videos are never uploaded.",
      FFMPEG_NOTE + " Videos are re-encoded (MP4, MOV and MKV get H.264 video with AAC audio), so conversion time depends on the length of the video and the speed of your CPU. GIFs are made at 12 fps and at most 640 px wide. Trimming, merging and resolution changes are not available.",
    ],
    faq: [
      { q: "Do I need to install FFmpeg myself?", a: "No. On the first video or audio conversion the app downloads FFmpeg automatically, once. An internet connection is needed only for that download." },
      { q: "Is the video quality changed?", a: "Videos are re-encoded with FFmpeg's standard settings for the target format (for example H.264 + AAC for MP4). Resolution and frame rate are kept; there are no manual quality controls." },
      { q: "Can it convert copy-protected DVDs or iTunes videos?", a: "No. Encrypted DVDs and DRM-protected purchases cannot be converted; unprotected VOB and M4V files can." },
    ],
    featured: ["mp4-to-gif", "video-to-gif", "gif-to-mp4", "mov-to-mp4", "mkv-to-mp4", "webm-to-mp4", "avi-to-mp4", "wmv-to-mp4", "vob-to-mp4", "mpg-to-mp4", "flv-to-mp4", "mp4-to-webm", "video-to-mp3", "mp4-to-mp3"],
  },
  {
    slug: "audio-converter", name: "Audio Converter", groupFilter: (c) => c.route === "audio",
    title: "Audio Converter for Windows — MP3, WAV, FLAC, M4A | File Converter Pro",
    h1: "Offline Audio Converter for Windows",
    descCore: "Convert MP3, WAV, FLAC, M4A, OPUS, WMA and more on Windows 10 & 11, or extract the audio from videos — on your PC.",
    intro: [
      "File Converter Pro writes seven audio formats — MP3, WAV, FLAC, AAC, OGG, M4A and OPUS — and reads ten: those plus WMA, AIFF and AMR. It also extracts the audio track from MP4, MOV, MKV, AVI, WebM, WMV, MPG, VOB, FLV, TS, 3GP and M4V videos. Everything runs through FFmpeg on your own PC; recordings and music are not uploaded anywhere.",
      FFMPEG_NOTE + " Lossy outputs use 192 kbps (MP3 via LAME, AAC, OGG Vorbis, M4A) or 128 kbps (OPUS); WAV is 16-bit PCM and FLAC is lossless. There is no manual bitrate setting.",
    ],
    faq: [
      { q: "What bitrate does the MP3 output use?", a: "192 kbps, encoded with LAME. That is transparent for most listeners and a good size/quality balance; there is no option to change it." },
      { q: "Can it extract audio from a video?", a: "Yes. Choose an audio format (MP3, WAV, FLAC, AAC, OGG, M4A or OPUS) as the target for an MP4, MOV, MKV, AVI, WebM, WMV, MPG, VOB, FLV, TS, 3GP or M4V file and only the soundtrack is saved." },
    ],
    featured: ["mp4-to-mp3", "video-to-mp3", "mov-to-mp3", "webm-to-mp3", "mkv-to-mp3", "mp4-to-wav", "wav-to-mp3", "m4a-to-mp3", "wma-to-mp3", "opus-to-mp3", "flac-to-mp3", "aac-to-mp3", "ogg-to-mp3", "mp3-to-wav", "m4a-to-wav"],
  },
];

// ---------------------------------------------------------------------------
// Pair pages. `from`/`to` are FORMATS keys; `cat` is a CATEGORIES slug.
// desc: 100-122 chars (the generator appends a pricing tail and checks 140-160).
// ---------------------------------------------------------------------------
const PAIRS = [
  // ---------------- Images ----------------
  {
    slug: "heic-to-jpg", from: "HEIC", to: "JPG", cat: "image-converter",
    desc: "Convert iPhone HEIC photos to JPG on Windows 10 & 11 without iCloud or extra codecs. Photos never leave your PC.",
    lead: "Turn iPhone and iPad photos into JPGs that open everywhere — on your own PC, without iCloud, HEIF extensions or uploading private pictures.",
    why: [
      "iPhones save photos as HEIC by default. Copy them to a Windows PC and you quickly hit the limits: older Windows installs show no thumbnails, many photo editors refuse the files, and web forms, printers and online shops ask for JPG.",
      "Converting to JPG solves all of that in one step. JPG is a little larger than HEIC at the same quality, but every device, app and website opens it.",
    ],
    faq: [
      { q: "Do I need the HEIF Image Extensions or iCloud for Windows?", a: "No. File Converter Pro has its own HEIC decoder (libheif via Magick.NET), so it works on a clean Windows 10 or 11 install." },
      { q: "Will the JPG lose quality?", a: "JPG is lossy, like HEIC, so the photo is re-compressed; at normal viewing sizes the difference is hard to see. The full resolution of the photo is kept." },
    ],
  },
  {
    slug: "heic-to-png", from: "HEIC", to: "PNG", cat: "image-converter",
    desc: "Convert iPhone HEIC photos to lossless PNG on Windows 10 & 11 — no iCloud, no HEIF extension and no uploading.",
    lead: "Export iPhone HEIC photos as lossless PNG files for editing — decoded on your PC with a codec built into the app.",
    why: [
      "PNG is the better target when a photo is going into an editor, a design tool or a document where you will crop, annotate or re-save it several times: PNG is lossless, so repeated edits do not add compression artefacts.",
      "The trade-off is size — a 12-megapixel photo as PNG can be several times larger than the HEIC. For sharing, HEIC to JPG is usually the better choice.",
    ],
    faq: [
      { q: "Is HEIC to PNG lossless?", a: "The PNG stores every decoded pixel without further compression loss. HEIC itself is lossy, so the PNG is an exact copy of what the HEIC contained — not better than it." },
    ],
  },
  {
    slug: "avif-to-jpg", from: "AVIF", to: "JPG", cat: "image-converter",
    desc: "Convert AVIF images to JPG on Windows 10 & 11 so they open in any editor, viewer or upload form. Runs on your PC.",
    lead: "Saved an AVIF image from a website and your editor will not open it? Convert it to JPG on your PC in a few clicks.",
    why: [
      "More and more websites serve AVIF images because they are small. When you save one, you often get a file that photo editors, Office, older viewers and upload forms cannot read.",
      "JPG is the universal fallback. File Converter Pro decodes AVIF with a codec built into the app and writes a standard JPG.",
    ],
    faq: [
      { q: "Do I need the AV1 Video Extension from the Microsoft Store?", a: "No. The app includes its own AVIF decoder." },
      { q: "What happens to transparency?", a: "JPG has no transparency, so transparent areas are not preserved. Convert AVIF to PNG instead if you need transparency." },
    ],
  },
  {
    slug: "avif-to-png", from: "AVIF", to: "PNG", cat: "image-converter",
    desc: "Convert AVIF to PNG on Windows 10 & 11 and keep transparency. Lossless output for editing, converted on your own PC.",
    lead: "Turn AVIF images into lossless PNGs with transparency intact — ready for editors and design tools that do not support AVIF.",
    why: [
      "AVIF supports transparency, so logos, stickers and cut-out product shots saved from websites are often AVIF files with transparent backgrounds. PNG keeps that transparency and is accepted by every editor.",
      "PNG files are larger than AVIF, but they are lossless: you can edit and re-save them without adding new artefacts.",
    ],
    faq: [
      { q: "Is transparency kept when converting AVIF to PNG?", a: "Yes. PNG supports a full alpha channel, so transparent areas stay transparent." },
    ],
  },
  {
    slug: "webp-to-jpg", from: "WEBP", to: "JPG", cat: "image-converter",
    desc: "Convert WebP images to JPG on Windows 10 & 11 so they open in any app or upload form. Converted on your PC, not online.",
    lead: "Images saved from websites as .webp? Turn them into JPGs that every app, printer and upload form accepts.",
    why: [
      "Browsers download many images as WebP. That is great for page speed, but desktop editors, older Office versions, marketplaces and job portals often reject WebP files.",
      "Converting to JPG gives you the most compatible photo format. Because nothing is uploaded, it also works for screenshots or images you would rather not send to an online converter.",
    ],
    faq: [
      { q: "What happens to animated WebP files?", a: "JPG is a still-image format, so an animated WebP becomes a single still image." },
      { q: "Is transparency kept?", a: "No — JPG has no transparency. Use WebP to PNG to keep transparent backgrounds." },
    ],
  },
  {
    slug: "webp-to-png", from: "WEBP", to: "PNG", cat: "image-converter",
    desc: "Convert WebP to PNG on Windows 10 & 11 with transparency kept. Lossless images for editing and design, made on your PC.",
    lead: "Turn WebP graphics into lossless PNGs — transparency included — for editors, slides and documents.",
    why: [
      "Icons, logos and illustrations on websites are often WebP with transparent backgrounds. PNG keeps the transparency and is supported by every editor, presentation tool and document app.",
      "PNG is lossless, so the converted image is an exact copy of the decoded WebP and will not degrade when you edit it.",
    ],
    faq: [
      { q: "Will the PNG be larger than the WebP?", a: "Usually yes. WebP compresses more efficiently; PNG trades size for lossless quality and compatibility." },
    ],
  },
  {
    slug: "jpg-to-webp", from: "JPG", to: "WEBP", cat: "image-converter",
    desc: "Convert JPG photos to WebP on Windows 10 & 11 for smaller, faster-loading website images. Converted locally, no upload.",
    lead: "Make photos for your website smaller by converting JPG to WebP on your PC — no upload, no account.",
    why: [
      "WebP files are typically noticeably smaller than JPGs at similar visual quality, which helps page speed. Every current browser supports WebP.",
      "Set a new width under Resize in the same step if the photos are larger than they need to be — smaller dimensions save far more than any format change.",
    ],
    faq: [
      { q: "Should I keep the original JPGs?", a: "Yes. Both formats are lossy; keep the originals as masters and publish the WebP versions." },
    ],
  },
  {
    slug: "png-to-webp", from: "PNG", to: "WEBP", cat: "image-converter",
    desc: "Convert PNG to WebP on Windows 10 & 11 for lighter web graphics that keep transparency. Converted on your own PC.",
    lead: "Shrink PNG screenshots and graphics for the web by converting them to WebP — transparency is supported.",
    why: [
      "PNG screenshots and graphics are often large. WebP supports transparency like PNG but compresses much better, so converted images usually load faster on websites.",
      "The app writes lossy WebP, which suits photos and most graphics; keep the PNG if you need a pixel-perfect master.",
    ],
    faq: [
      { q: "Does WebP keep the transparent background of my PNG?", a: "Yes, WebP supports an alpha channel, so transparent areas stay transparent." },
    ],
  },
  {
    slug: "png-to-jpg", from: "PNG", to: "JPG", cat: "image-converter",
    desc: "Convert PNG to JPG on Windows 10 & 11 to make screenshots and photos much smaller to share. Done on your own PC.",
    lead: "Make PNG screenshots and photos small enough to e-mail or upload — convert them to JPG on your own PC.",
    why: [
      "Photos and screenshots saved as PNG can be many megabytes. As JPG they are usually a fraction of that size with little visible difference for photos — handy for e-mail attachments and upload limits.",
      "Keep PNG for images with text, sharp lines or transparency: JPG has no transparency and can blur fine text slightly.",
    ],
    faq: [
      { q: "What happens to a transparent background?", a: "JPG does not support transparency, so transparent areas are not preserved. Keep the image as PNG or convert it to WebP if transparency matters." },
    ],
  },
  {
    slug: "jpg-to-png", from: "JPG", to: "PNG", cat: "image-converter",
    desc: "Convert JPG to PNG on Windows 10 & 11 for lossless editing and apps that require PNG. Done on your PC, not online.",
    lead: "Need a PNG? Convert JPG photos and scans to lossless PNG files on your PC in a few clicks.",
    why: [
      "Some tools, templates and upload forms require PNG. PNG is also the better working format if you are going to edit an image repeatedly, because saving a PNG never adds compression artefacts.",
      "Converting does not restore detail that JPG compression already removed, and PNG files are larger — but further edits stay lossless.",
    ],
    faq: [
      { q: "Does converting JPG to PNG improve quality?", a: "No. It preserves the image exactly as it is now and prevents further loss, but it cannot recover detail lost in the original JPG." },
    ],
  },
  {
    slug: "tiff-to-jpg", from: "TIFF", to: "JPG", cat: "image-converter",
    desc: "Convert TIFF scans and photos to JPG on Windows 10 & 11 for e-mail and the web. Much smaller files, made on your PC.",
    lead: "Turn large TIFF scans and photos into compact JPGs you can e-mail, upload or open on any phone.",
    why: [
      "Scanners and print workflows produce TIFF files that are huge and that browsers and phones cannot display. A JPG is a fraction of the size and opens everywhere.",
      "Keep the TIFF as your archive master; use the JPG for sharing.",
    ],
    faq: [
      { q: "What about multi-page TIFF files?", a: "Only the first page/frame is written to the JPG. Split multi-page TIFFs in your scanner software first if you need every page." },
    ],
  },
  {
    slug: "bmp-to-jpg", from: "BMP", to: "JPG", cat: "image-converter",
    desc: "Convert BMP images to JPG on Windows 10 & 11 and cut file sizes dramatically. Simple, private, converted on your PC.",
    lead: "Old Windows bitmaps are huge. Convert BMP to JPG to make them small enough to share — without uploading them.",
    why: [
      "BMP files are usually uncompressed, so a single screenshot or scan can be many megabytes. JPG shrinks them dramatically and opens on every device.",
      "For screenshots with text, BMP to PNG keeps everything lossless while still saving space.",
    ],
    faq: [
      { q: "Will the image look different?", a: "For photos, the JPG is visually very close to the original. Sharp text and lines may show slight softening; use PNG for those." },
    ],
  },
  {
    slug: "gif-to-jpg", from: "GIF", to: "JPG", cat: "image-converter",
    desc: "Convert GIF images to JPG on Windows 10 & 11 when an app or form only accepts JPG. Converted on your PC, not online.",
    lead: "Need a JPG from a GIF? Convert it on your PC — animated GIFs become a single still image.",
    why: [
      "Some upload forms, print services and document tools only accept JPG. Converting a GIF gives you a standard JPG of the image.",
      "JPG is a still-image format, so animation is not kept — the result is one frame of the GIF.",
    ],
    faq: [
      { q: "Can I keep the animation?", a: "Not in a JPG. Convert the GIF to MP4 (or MOV, MKV, WebM, AVI, WMV) instead — the animation becomes a short video." },
    ],
  },
  {
    slug: "svg-to-png", from: "SVG", to: "PNG", cat: "image-converter",
    desc: "Convert SVG logos and icons to PNG on Windows 10 & 11. Rendered at 1024 × 1024 px with transparency, on your PC.",
    lead: "Turn SVG logos and icons into PNG images for documents, slides and apps that do not accept vector files.",
    why: [
      "Office documents, many social networks and lots of upload forms do not accept SVG. A PNG render with a transparent background drops into all of them.",
      "By default File Converter Pro renders the SVG onto a 1024 × 1024 px canvas — a good size for logos, avatars and icons.",
    ],
    faq: [
      { q: "How large is the PNG?", a: "1024 × 1024 px by default. Square artwork such as logos and icons gives the best results." },
    ],
  },
  {
    slug: "svg-to-jpg", from: "SVG", to: "JPG", cat: "image-converter",
    desc: "Convert SVG graphics to JPG on Windows 10 & 11 for forms and apps that only accept JPG. Rendered on your PC at 1024 px.",
    lead: "Get a JPG version of an SVG logo or illustration for places that only take JPG images.",
    why: [
      "JPG is the safest choice for upload forms, print shops and older software that do not understand vector graphics.",
      "JPG has no transparency, so transparent areas of the SVG are not kept; choose SVG to PNG if you need a transparent background.",
    ],
    faq: [
      { q: "What resolution is the JPG?", a: "1024 × 1024 px by default — the app renders SVGs on a square canvas of that size." },
    ],
  },
  {
    slug: "ico-to-png", from: "ICO", to: "PNG", cat: "image-converter",
    desc: "Extract the image from a Windows .ico icon file as a PNG on Windows 10 & 11 — transparency kept, converted on your PC.",
    lead: "Pull the picture out of a Windows .ico file and save it as a PNG you can edit or reuse.",
    why: [
      "ICO files are containers for Windows icons and favicons. Most editors and websites cannot open them directly, but they handle PNG perfectly.",
      "The app exports the icon's standard-size image (usually 32 × 32 px) with its transparency. It does not extract every size stored in the file.",
    ],
    faq: [
      { q: "Can I convert PNG to ICO?", a: "Yes — PNG, JPG, WebP, BMP, TIFF, GIF, HEIC and AVIF can be turned into a multi-size ICO (16–256 px). See PNG to ICO." },
    ],
  },

  // ---------------- To PDF ----------------
  {
    slug: "jpg-to-pdf", from: "JPG", to: "PDF", cat: "pdf-converter",
    desc: "Convert a JPG photo or scan to an A4 PDF on Windows 10 & 11 — fitted to the page and ready to print, made on your PC.",
    lead: "Turn a photo, receipt or scan into a tidy A4 PDF — fitted to the page with a margin, created on your own PC.",
    why: [
      "Many forms, employers and offices ask for documents as PDF. Converting a JPG of a receipt, ID or signed page gives you a PDF that prints and opens the same everywhere.",
      "The app places the image on one A4 page with a 1 cm margin and scales it to fit, keeping its proportions.",
    ],
    faq: [
      { q: "Can I combine several JPGs into one PDF?", a: "No — each conversion creates one single-page PDF from one image. Merging is not supported." },
    ],
  },
  {
    slug: "png-to-pdf", from: "PNG", to: "PDF", cat: "pdf-converter",
    desc: "Convert PNG screenshots and graphics to an A4 PDF on Windows 10 & 11. Image fitted to the page, created on your PC.",
    lead: "Save screenshots, diagrams and graphics as clean one-page A4 PDFs — locally, without an online tool.",
    why: [
      "A PDF is easier to attach to tickets, reports and e-mails than a loose image, and it prints predictably.",
      "Each PNG becomes a single A4 page with a 1 cm margin, scaled to fit while keeping its proportions.",
    ],
    faq: [
      { q: "Is the PNG compressed in the PDF?", a: "The image is embedded as PNG data, so it is not converted to a lossy format." },
    ],
  },
  {
    slug: "heic-to-pdf", from: "HEIC", to: "PDF", cat: "pdf-converter",
    desc: "Convert an iPhone HEIC photo straight to an A4 PDF on Windows 10 & 11 — no JPG step, no iCloud, no uploading.",
    lead: "Photographed a document with your iPhone? Turn the HEIC photo directly into an A4 PDF on your PC.",
    why: [
      "Phone photos of receipts, forms and letters are usually needed as PDF. Converting HEIC directly to PDF skips the intermediate JPG step.",
      "The HEIC is decoded by the codec built into the app and placed on one A4 page with a 1 cm margin, scaled to fit.",
    ],
    faq: [
      { q: "Does it straighten or crop the document photo?", a: "No. The photo is placed on the page as it is; there is no automatic cropping, deskewing or OCR." },
    ],
  },
  {
    slug: "tiff-to-pdf", from: "TIFF", to: "PDF", cat: "pdf-converter",
    desc: "Convert a TIFF scan to an A4 PDF on Windows 10 & 11, fitted to the page and ready to share. Created on your own PC.",
    lead: "Turn TIFF scans into A4 PDFs that anyone can open — without uploading scanned documents.",
    why: [
      "Scanners often save TIFF, which many people cannot open. PDF is the standard for sharing scanned documents.",
      "The first page of the TIFF is placed on an A4 page with a 1 cm margin and scaled to fit.",
    ],
    faq: [
      { q: "Are multi-page TIFFs converted to multi-page PDFs?", a: "No — only the first page of a multi-page TIFF is converted." },
    ],
  },
  {
    slug: "image-to-pdf", from: "JPG", to: "PDF", fromLabel: "Image", cat: "pdf-converter",
    title: "Convert Images to PDF on Windows — Offline | File Converter Pro",
    h1: "Convert Images to PDF on Windows",
    pill: "Image → PDF",
    desc: "Convert JPG, PNG, HEIC, WebP, AVIF, TIFF, BMP or GIF images to an A4 PDF on Windows 10 & 11, privately on your PC.",
    lead: "One tool for every image type: JPG, PNG, HEIC, WebP, AVIF, TIFF, BMP and GIF to a one-page A4 PDF.",
    why: [
      "Whatever format a picture arrives in — an iPhone HEIC, a WebP from a website, a TIFF scan — File Converter Pro can turn it into a PDF without a detour through another format.",
      "Each image is placed on one A4 page with a 1 cm margin, scaled to fit while keeping its proportions. One image makes one PDF; merging several images into one PDF is not supported.",
    ],
    steps: [
      { name: "Choose PDF as the target", text: "“From” shows the detected image format (JPG, PNG, HEIC, WebP, AVIF, TIFF, BMP or GIF). In the “To” box choose PDF." },
    ],
    faq: [
      { q: "Which image formats can be converted to PDF?", a: "JPG/JPEG, PNG, HEIC/HEIF, WebP, AVIF, TIFF, BMP and GIF. SVG and ICO cannot be converted to PDF." },
    ],
    facts: [
      "The image is placed on a single A4 page with a 1 cm margin and scaled to fit, keeping its proportions.",
      "One image makes one PDF — combining several images into a single PDF is not supported.",
      "HEIC and AVIF are decoded by the codec built into the app; for multi-page TIFFs only the first page is used.",
    ],
  },

  // ---------------- From PDF ----------------
  {
    slug: "pdf-to-word", from: "PDF", to: "DOCX", toLabel: "Word", cat: "pdf-converter",
    title: "PDF to Word Offline Converter for Windows | File Converter Pro",
    h1: "Convert PDF to Word Offline on Windows",
    pill: "PDF → Word (DOCX)",
    desc: "Convert text-based PDFs to editable Word (DOCX) files offline on Windows 10 & 11 — no upload, fonts sizes and bold kept.",
    lead: "Get the text of a PDF into an editable Word document without uploading contracts, CVs or reports to a website.",
    why: [
      "Online PDF-to-Word sites require uploading the document — not ideal for contracts, payslips or medical letters. File Converter Pro does the conversion on your PC.",
      "It works best on PDFs created from Word or other text documents: each line becomes a paragraph with its font size, bold and italic kept. Complex layouts, tables and images are not rebuilt, and scanned PDFs need OCR, which the app does not have.",
    ],
    steps: [
      { name: "Choose DOCX and the mode", text: "In the “To” box choose DOCX. Leave “Pages as images” unticked to get editable text, or tick it to get an exact visual copy of each page (not editable)." },
    ],
    faq: [
      { q: "Will the Word file look exactly like the PDF?", a: "In text mode you get the text with font sizes, bold and italic, but not the exact layout, tables or images. Tick “Pages as images” for an exact look — then the pages are pictures and cannot be edited." },
      { q: "Can it convert scanned PDFs to Word?", a: "No. Scanned PDFs are images without a text layer and the app has no OCR, so text mode returns empty pages." },
    ],
  },
  {
    slug: "pdf-to-excel", from: "PDF", to: "XLSX", toLabel: "Excel", cat: "pdf-converter",
    title: "Convert PDF to Excel on Windows — Offline | File Converter Pro",
    h1: "Convert PDF to Excel (XLSX) on Windows",
    pill: "PDF → Excel (XLSX)",
    desc: "Pull the text of a PDF into an Excel workbook on Windows 10 & 11 — one sheet per page, converted offline on your PC.",
    lead: "Copy the text of every PDF page into its own Excel worksheet — locally, without uploading financial documents.",
    why: [
      "Statements, price lists and reports often arrive as PDF. Getting their text into Excel is the first step to analysing it — and doing it offline keeps sensitive figures off third-party servers.",
      "Be realistic about the result: File Converter Pro puts each page's text into a worksheet with one line per row in column A. It does not detect table columns, so you will typically split the data with Excel's Text to Columns or Power Query afterwards.",
    ],
    faq: [
      { q: "Does it detect tables and put values in separate columns?", a: "No. Each text line goes into one cell in column A of the page's worksheet. Use Excel's Text to Columns or Power Query to split it into columns." },
      { q: "Does it work with scanned bank statements?", a: "Only if the PDF has a text layer. Scanned images without text give empty sheets because there is no OCR." },
    ],
  },
  {
    slug: "pdf-to-pptx", from: "PDF", to: "PPTX", toLabel: "PowerPoint", cat: "pdf-converter",
    title: "Convert PDF to PowerPoint (PPTX) on Windows | File Converter Pro",
    h1: "Convert PDF to PowerPoint on Windows",
    pill: "PDF → PowerPoint (PPTX)",
    desc: "Turn each page of a PDF into a PowerPoint slide with its text on Windows 10 & 11. Editable text, converted offline.",
    lead: "Start a presentation from a PDF: every page becomes a slide containing that page's text, ready to edit.",
    why: [
      "When you need to rework a PDF handout or report into slides, retyping is slow. File Converter Pro creates one slide per page with the page's text, so you can restructure and design from there.",
      "It is a text conversion, not a visual one: layout, images and fonts from the PDF are not carried over.",
    ],
    faq: [
      { q: "Will the slides look like the PDF pages?", a: "No — each slide contains the page's text only. Images, positions and fonts are not reproduced." },
    ],
  },
  {
    slug: "pdf-to-jpg", from: "PDF", to: "JPG", cat: "pdf-converter",
    desc: "Convert every page of a PDF to a JPG image on Windows 10 & 11 — one file per page, rendered offline with PDFium.",
    lead: "Render each PDF page as a JPG image — for slides, social posts, previews or apps that only accept pictures.",
    why: [
      "Images are easier to drop into chats, presentations and websites than PDFs. File Converter Pro renders every page with PDFium, the engine used by Chrome, so pages look like they do in your PDF reader.",
      "Multi-page PDFs produce one JPG per page, numbered in order, in the same folder as the PDF.",
    ],
    faq: [
      { q: "Does it convert all pages or just the first?", a: "All pages. A 10-page PDF gives ten JPGs named name_converted_1.jpg to name_converted_10.jpg." },
      { q: "Does it work with scanned PDFs?", a: "Yes — rendering does not need a text layer, so scanned PDFs convert to images just like any other PDF." },
    ],
  },
  {
    slug: "pdf-to-png", from: "PDF", to: "PNG", cat: "pdf-converter",
    desc: "Convert every PDF page to a lossless PNG image on Windows 10 & 11 — sharp text and diagrams, rendered offline.",
    lead: "Render PDF pages as lossless PNGs — the best choice for text, charts and diagrams that must stay crisp.",
    why: [
      "PNG keeps text edges and line art sharp, which matters for documentation, slides and diagrams. Pages are rendered with PDFium at up to 1920 × 2560 px.",
      "Each page becomes its own PNG, numbered in page order. Scanned PDFs work too because rendering does not need a text layer.",
    ],
    faq: [
      { q: "PNG or JPG for PDF pages?", a: "PNG for text and diagrams (lossless, crisp); JPG for photo-heavy pages where smaller files matter more." },
    ],
  },
  {
    slug: "pdf-to-txt", from: "PDF", to: "TXT", cat: "pdf-converter",
    desc: "Extract the text from a PDF into a plain TXT file on Windows 10 & 11 — every page, in reading order, without uploading.",
    lead: "Pull all the text out of a PDF into a plain .txt file for searching, quoting, translation or analysis.",
    why: [
      "Copying text from a PDF viewer page by page is tedious and often breaks lines. Converting to TXT extracts the text of every page at once (with PdfPig).",
      "It only works on PDFs that contain real text. Scanned documents are images; the app has no OCR, so they produce no text.",
    ],
    faq: [
      { q: "Is the layout kept in the TXT file?", a: "No — TXT is plain text. You get the words of each page in reading order, without columns, fonts or images." },
    ],
  },

  // ---------------- Documents to PDF ----------------
  {
    slug: "docx-to-pdf", from: "DOCX", to: "PDF", cat: "pdf-converter",
    desc: "Convert the text and tables of a DOCX file into a clean A4 PDF on Windows 10 & 11 without Word or uploading the file.",
    lead: "Create a clean, text-only PDF from a .docx file — no Word licence and no upload needed.",
    why: [
      "If you just need the content of a Word document as a PDF — notes, letters, plain reports — File Converter Pro produces one on your PC without opening Word.",
      "Know the limit before you use it: the app re-typesets the paragraph and table text in Arial 11 pt on A4. Images, fonts, colours and the original layout are not copied. For a PDF that looks exactly like the Word file, use Word's own Save as PDF.",
    ],
    faq: [
      { q: "Does the PDF keep my Word formatting and images?", a: "No. It keeps the text and table content and typesets it cleanly, but fonts, images, colours and layout are not reproduced." },
      { q: "Do I need Microsoft Word installed?", a: "No. The app reads .docx files itself." },
    ],
  },
  {
    slug: "word-to-pdf", from: "DOCX", to: "PDF", fromLabel: "Word", cat: "pdf-converter",
    title: "Convert Word to PDF Without Word — Windows | File Converter Pro",
    h1: "Convert Word Documents to PDF Without Word",
    pill: "Word → PDF",
    desc: "No Word licence? Turn Word (.docx) documents into simple text PDFs on Windows 10 & 11 — offline, nothing uploaded.",
    lead: "No Office licence on this PC? Get the text of a Word document into a PDF anyway — offline and free of uploads.",
    why: [
      "On a PC without Microsoft Word, a .docx you received can still be turned into a PDF to print, sign or forward. File Converter Pro reads the document itself — no Office installation required.",
      "The result is a clean, text-focused PDF (Arial 11 pt, A4) with the document's paragraphs and table text. It does not reproduce fonts, images or layout, so it suits letters, notes and text documents rather than designed brochures.",
    ],
    faq: [
      { q: "Can it convert old .doc files?", a: "No, only .docx. Re-save .doc files as .docx (for example in LibreOffice) first." },
      { q: "Will the PDF look like the Word document?", a: "It contains the same text and table content but uses its own simple layout. Images and fonts are not carried over." },
    ],
  },
  {
    slug: "pptx-to-pdf", from: "PPTX", to: "PDF", cat: "pdf-converter",
    desc: "Turn the text of PowerPoint (PPTX) slides into a simple A4 PDF handout on Windows 10 & 11, without PowerPoint.",
    lead: "Create a text handout from a presentation: the text of every slide, in order, as an A4 PDF.",
    why: [
      "Sometimes you only need what the slides say — for notes, review or a printable handout. File Converter Pro extracts the text of every slide and typesets it as a PDF, no PowerPoint needed.",
      "It is not a slide export: designs, images and charts are not included. For a visual PDF of the slides, use PowerPoint's own export.",
    ],
    faq: [
      { q: "Does the PDF include slide images and design?", a: "No. Only the slide text is included, one slide after another." },
    ],
  },
  {
    slug: "txt-to-pdf", from: "TXT", to: "PDF", cat: "pdf-converter",
    desc: "Convert plain TXT files into clean, printable A4 PDFs on Windows 10 & 11 — Arial 11 pt, created on your own PC.",
    lead: "Turn notes, logs and plain-text files into tidy A4 PDFs that are easy to print, archive or attach.",
    why: [
      "Text files print badly from Notepad and look odd on phones. A PDF fixes the layout: the app typesets the text on A4 pages in Arial 11 pt, with blank lines starting new paragraphs.",
      "Everything happens on your PC, which matters for logs and notes that may contain internal data.",
    ],
    faq: [
      { q: "Can I choose the font or page size?", a: "No — the PDF uses Arial 11 pt on A4 with 2 cm margins." },
    ],
  },
  {
    slug: "markdown-to-pdf", from: "MD", to: "PDF", cat: "pdf-converter",
    desc: "Turn Markdown (.md) notes and READMEs into plain-text A4 PDFs on Windows 10 & 11. Markdown symbols removed, offline.",
    lead: "Get a printable PDF of a Markdown note or README — with the Markdown symbols cleaned out.",
    why: [
      "Sharing a .md file with someone who does not use Markdown is awkward. Converting to PDF gives them a readable document; the app removes the Markdown syntax and typesets the text on A4.",
      "Headings, lists and links become plain text in the PDF — styling is not rendered. If you need formatted output, convert Markdown to HTML first.",
    ],
    faq: [
      { q: "Are headings and code blocks styled in the PDF?", a: "No. Markdown markup is removed and the content is set as plain text." },
    ],
  },
  {
    slug: "html-to-pdf", from: "HTML", to: "PDF", cat: "pdf-converter",
    desc: "Save the text of an HTML file as a clean A4 PDF on Windows 10 & 11 — tags, scripts and styles removed, done offline.",
    lead: "Keep a readable PDF copy of the text in a saved web page or HTML export — without the clutter.",
    why: [
      "Saved web pages and HTML exports are messy to share. The app strips the tags, scripts and styles and typesets the remaining text as an A4 PDF.",
      "This is not a browser-style rendering: images, CSS layout and colours are not included. For a pixel-faithful copy of a web page, use your browser's Print to PDF.",
    ],
    faq: [
      { q: "Does it render the page like a browser?", a: "No. It produces a text PDF from the HTML content; styling and images are not rendered." },
    ],
  },

  // ---------------- Documents ----------------
  {
    slug: "docx-to-html", from: "DOCX", to: "HTML", cat: "document-converter",
    desc: "Extract the text of a Word (DOCX) document into clean, simple HTML on Windows 10 & 11, ready to paste into a website.",
    lead: "Get the text of a Word document into simple HTML for a website or CMS — without Word's bloated markup.",
    why: [
      "Copy-pasting from Word into a CMS drags along hidden styles. Converting to HTML gives you plain paragraphs wrapped in clean tags that you can style yourself.",
      "Images and Word styling are not included — only the paragraph and table text.",
    ],
    faq: [
      { q: "Are headings converted to h1/h2 tags?", a: "No. The text comes through as paragraphs; add heading tags in your CMS or editor." },
    ],
  },
  {
    slug: "docx-to-markdown", from: "DOCX", to: "MD", cat: "document-converter",
    desc: "Convert Word (DOCX) text to Markdown on Windows 10 & 11 for wikis, Git repos and note apps — converted on your PC.",
    lead: "Move the text of Word documents into Markdown for documentation, wikis and note apps like Obsidian.",
    why: [
      "Teams moving documentation from Word into Git, wikis or Markdown note apps need the text in Markdown. File Converter Pro extracts the paragraphs and table text into a Markdown file.",
      "It is a starting point rather than a finished conversion: Word styles are not mapped to Markdown syntax, so plan a quick editing pass.",
    ],
    faq: [
      { q: "Are Word headings turned into # headings?", a: "No. The text comes through as paragraphs; add Markdown headings and emphasis where you need them." },
    ],
  },
  {
    slug: "html-to-markdown", from: "HTML", to: "MD", cat: "document-converter",
    desc: "Convert HTML to Markdown on Windows 10 & 11 — headings, lists, links, bold and code become clean Markdown, offline.",
    lead: "Turn HTML pages and exports into clean Markdown with headings, lists, links and emphasis preserved.",
    why: [
      "Migrating blog posts or documentation from HTML to a Markdown-based site or wiki is a classic chore. The app converts h1–h3 headings, paragraphs, bold, italic, inline code, code blocks, links and lists into Markdown syntax.",
      "Scripts and styles are dropped. Tables and images may need manual touch-up.",
    ],
    faq: [
      { q: "Are links preserved?", a: "Yes — HTML links become Markdown [text](url) links." },
    ],
  },
  {
    slug: "rtf-to-txt", from: "RTF", to: "TXT", cat: "document-converter",
    desc: "Strip the formatting from RTF documents and save plain TXT text on Windows 10 & 11 — quick, private and offline.",
    lead: "Clean the formatting codes out of RTF files and keep just the text.",
    why: [
      "RTF files from WordPad, old programs or e-mail exports contain control codes that make the raw file unreadable. Converting to TXT keeps only the text so you can reuse it anywhere.",
      "Bold, fonts and colours are dropped by design — the result is plain text.",
    ],
    faq: [
      { q: "Can I convert TXT back to RTF?", a: "Yes. TXT, HTML and Markdown can also be converted to RTF." },
      { q: "Can I convert RTF to HTML or Markdown instead?", a: "Yes. RTF can also be converted to HTML or Markdown; as with TXT, the text is kept and the RTF formatting is dropped." },
    ],
  },

  // ---------------- Data ----------------
  {
    slug: "xlsx-to-csv", from: "XLSX", to: "CSV", toLabel: "CSV", cat: "data-converter",
    desc: "Export the first sheet of an Excel (XLSX) workbook to UTF-8 CSV on Windows 10 & 11 — no Excel needed, no uploading.",
    lead: "Export an Excel sheet to CSV for imports into shops, CRMs and databases — without Excel and without uploading data.",
    why: [
      "Most systems import CSV, not XLSX. File Converter Pro reads the first worksheet and writes a comma-separated UTF-8 CSV, using the first row as headers.",
      "Formulas are exported as their resulting values; formatting and other sheets are not included.",
    ],
    faq: [
      { q: "Which sheet is exported?", a: "The first worksheet. Move the sheet you need to the first position before converting." },
      { q: "Is the CSV UTF-8?", a: "Yes, the CSV is written as UTF-8 with comma separators." },
    ],
  },
  {
    slug: "csv-to-xlsx", from: "CSV", to: "XLSX", toLabel: "Excel", cat: "data-converter",
    title: "Convert CSV to Excel (XLSX) on Windows — Offline | File Converter Pro",
    h1: "Convert CSV to Excel (XLSX) on Windows",
    pill: "CSV → Excel (XLSX)",
    desc: "Convert CSV exports into Excel (XLSX) workbooks on Windows 10 & 11 — header row kept, data never uploaded.",
    lead: "Turn a CSV export into an Excel workbook without the import wizard — on your PC, nothing uploaded.",
    why: [
      "Double-clicking a CSV in Excel lets Excel guess the data types, which can strip leading zeros from IDs and phone numbers. Converting to XLSX writes every value as a text cell, exactly as it appears in the CSV, under a bold header row.",
      "The flip side: numbers are stored as text too, so convert number columns in Excel (Data → Text to Columns, or the “Convert to Number” hint) before calculating with them.",
    ],
    faq: [
      { q: "Does it support semicolon-separated CSV files?", a: "No — it expects commas as separators, as produced by most English-locale exports." },
      { q: "Can I sum the numbers right away?", a: "Not immediately: all values are stored as text cells. Use Excel's “Convert to Number” or Text to Columns on numeric columns first." },
    ],
  },
  {
    slug: "csv-to-json", from: "CSV", to: "JSON", cat: "data-converter",
    desc: "Convert CSV files to a JSON array of objects on Windows 10 & 11 — headers become keys. Data stays on your PC.",
    lead: "Turn CSV exports into JSON for APIs, scripts and web apps — headers become object keys.",
    why: [
      "Developers and analysts often need a CSV as JSON for a script, a seed file or an API request. The app turns each row into an object whose keys are the CSV headers.",
      "Customer and order exports stay on your machine instead of being pasted into an online converter.",
    ],
    faq: [
      { q: "What does the JSON look like?", a: "An indented array of objects, one per CSV row, keyed by the header row — e.g. [{\"name\": \"Ann\", \"city\": \"Oslo\"}, …]." },
      { q: "Are numbers written as JSON numbers?", a: "No. Every value is written as a string (\"42\" rather than 42), so cast types in your code if needed." },
    ],
  },
  {
    slug: "json-to-xlsx", from: "JSON", to: "XLSX", toLabel: "XLSX", cat: "data-converter",
    desc: "Convert a JSON array of objects into an Excel (XLSX) sheet on Windows 10 & 11 — keys become columns, converted locally.",
    lead: "Open API responses and JSON exports in Excel: each object becomes a row and each key a column.",
    why: [
      "JSON is hard to review by eye. Converting it to XLSX lets you sort, filter and share the data in Excel.",
      "The JSON must be an array of flat objects. Nested objects are not split into separate columns.",
    ],
    faq: [
      { q: "What if my JSON is nested?", a: "Nested objects or arrays inside a row are not flattened. Flatten the data first or export a flat array." },
    ],
  },

  // ---------------- Video ----------------
  {
    slug: "mov-to-mp4", from: "MOV", to: "MP4", cat: "video-converter",
    desc: "Convert iPhone and camera MOV videos to MP4 (H.264 + AAC) on Windows 10 & 11 with FFmpeg — no upload, no watermark.",
    lead: "Make iPhone and camera MOV clips play everywhere by converting them to MP4 — on your PC, without uploading.",
    why: [
      "MOV files from iPhones often contain HEVC video that older PCs, TVs, editors and some messengers cannot play. Converting to MP4 with H.264 video and AAC audio gives you the most compatible combination.",
      "Large videos are the worst thing to upload to an online converter; here they never leave your PC.",
    ],
    faq: [
      { q: "Is there a watermark or length limit?", a: "No watermark and no length limit — conversion time depends on the video length and your CPU." },
    ],
  },
  {
    slug: "mkv-to-mp4", from: "MKV", to: "MP4", cat: "video-converter",
    desc: "Convert MKV videos to MP4 (H.264 + AAC) on Windows 10 & 11 so they play on TVs, phones and editors. Runs locally.",
    lead: "Turn MKV files into MP4s that TVs, phones and video editors accept — converted with FFmpeg on your PC.",
    why: [
      "MKV is great for media players but many smart TVs, phones and editing apps refuse it. MP4 with H.264 and AAC is accepted almost everywhere.",
      "The app re-encodes the video, so expect conversion to take a while for long files.",
    ],
    faq: [
      { q: "Are subtitles and extra audio tracks kept?", a: "Do not count on it. The app uses FFmpeg's default stream selection — one video and one audio track — so additional audio tracks are dropped and subtitles are not reliably preserved. Keep the MKV if you need them." },
    ],
  },
  {
    slug: "webm-to-mp4", from: "WEBM", to: "MP4", cat: "video-converter",
    desc: "Convert WebM screen recordings and web videos to MP4 on Windows 10 & 11 for editors and phones. Converted locally.",
    lead: "Screen recordings and browser downloads in WebM? Convert them to MP4 for editing apps, phones and messengers.",
    why: [
      "Browser screen recorders and many web downloads produce WebM, which video editors and phones often reject. MP4 with H.264 + AAC fixes that.",
      "Recordings of your screen can contain private information — converting locally avoids uploading them.",
    ],
    faq: [
      { q: "Can I convert MP4 back to WebM?", a: "Yes — MP4 to WebM is supported as well (VP8 video + Vorbis audio)." },
    ],
  },
  {
    slug: "mp4-to-webm", from: "MP4", to: "WEBM", cat: "video-converter",
    desc: "Convert MP4 videos to WebM (VP8 + Vorbis) for web pages on Windows 10 & 11 — open format, converted on your PC.",
    lead: "Prepare MP4 clips for websites that prefer open formats by converting them to WebM.",
    why: [
      "Some sites and open-source projects prefer WebM. The app encodes VP8 video with Vorbis audio, which plays in all major browsers.",
      "VP8 encoding is slower than H.264; allow extra time for long videos.",
    ],
    faq: [
      { q: "Is it VP9 or AV1?", a: "The app writes VP8 video and Vorbis audio, the classic WebM combination." },
    ],
  },
  {
    slug: "avi-to-mp4", from: "AVI", to: "MP4", cat: "video-converter",
    desc: "Convert old AVI videos to MP4 (H.264 + AAC) on Windows 10 & 11 so they play on modern devices. Runs on your PC.",
    lead: "Bring old camcorder and download AVI files into the modern world by converting them to MP4.",
    why: [
      "AVI files from old cameras and downloads often use codecs that phones, TVs and browsers cannot play. Re-encoding to MP4 with H.264 and AAC makes them play almost anywhere.",
      "Family videos stay on your PC — no upload to a web service.",
    ],
    faq: [
      { q: "Will the MP4 be smaller than the AVI?", a: "Often yes, because H.264 is more efficient than older AVI codecs, but it depends on the source." },
    ],
  },
  {
    slug: "wmv-to-mp4", from: "WMV", to: "MP4", cat: "video-converter",
    desc: "Convert WMV videos to MP4 (H.264 + AAC) on Windows 10 & 11 for phones, Macs and the web. Converted locally with FFmpeg.",
    lead: "Convert Windows Media Video files to MP4 so they play on phones, Macs, TVs and websites.",
    why: [
      "WMV was the default for Windows Movie Maker and Windows Media Player, but modern devices and platforms rarely support it. MP4 with H.264 and AAC is the universal replacement.",
      "Conversion runs through FFmpeg on your PC.",
    ],
    faq: [
      { q: "Can it convert DRM-protected WMV files?", a: "No. Copy-protected (DRM) files cannot be converted." },
    ],
  },

  // ---------------- Audio (incl. extraction from video) ----------------
  {
    slug: "mp4-to-mp3", from: "MP4", to: "MP3", cat: "audio-converter",
    desc: "Extract the audio from MP4 videos as 192 kbps MP3 on Windows 10 & 11 — lectures, podcasts and music, no upload.",
    lead: "Save the soundtrack of an MP4 video as an MP3 — lectures, interviews, podcasts or music — on your own PC.",
    why: [
      "Often you only need the audio of a video: a lecture to listen to on the go, an interview to transcribe or a recording for a podcast. Extracting MP3 gives a far smaller file that plays on any device.",
      "The app takes the audio track and encodes it with LAME at 192 kbps; the picture is discarded.",
    ],
    faq: [
      { q: "Can I download audio from YouTube with it?", a: "No. The app converts files that are already on your PC; it does not download from websites." },
    ],
  },
  {
    slug: "video-to-mp3", from: "MP4", to: "MP3", fromLabel: "Video", cat: "audio-converter",
    title: "Convert Video to MP3 on Windows — Extract Audio | File Converter Pro",
    h1: "Convert Video to MP3 on Windows",
    pill: "Video → MP3",
    desc: "Extract MP3 audio from MP4, MOV, MKV, AVI, WebM, WMV, VOB and other videos on Windows 10 & 11 — 192 kbps, offline.",
    lead: "Whatever the video format — MP4, MOV, MKV, AVI, WebM, WMV, MPG, VOB, FLV, TS, 3GP or M4V — save its soundtrack as an MP3.",
    why: [
      "Phone videos, screen recordings, downloaded lectures and old camcorder clips come in different containers. File Converter Pro extracts the audio from twelve video formats and encodes it as 192 kbps MP3.",
      "Besides MP3 you can also choose WAV, FLAC, AAC, OGG, M4A or OPUS as the target.",
    ],
    steps: [
      { name: "Choose MP3 as the target", text: "“From” shows the detected video format. In the “To” box choose MP3 (or WAV, FLAC, AAC, OGG, M4A or OPUS)." },
    ],
    faq: [
      { q: "Which video formats can I extract audio from?", a: "MP4, MOV, MKV, AVI, WebM, WMV, MPG, VOB, FLV, TS, 3GP and M4V." },
    ],
    facts: [
      "The audio track is extracted and encoded as MP3 (LAME) at 192 kbps; the picture is discarded.",
      "Works with MP4, MOV, MKV, AVI, WebM, WMV, MPG, VOB, FLV, TS, 3GP and M4V sources; the video file is left untouched.",
      FFMPEG_NOTE,
    ],
  },
  {
    slug: "mov-to-mp3", from: "MOV", to: "MP3", cat: "audio-converter",
    desc: "Extract the audio from iPhone and camera MOV videos as 192 kbps MP3 on Windows 10 & 11. Videos stay on your PC.",
    lead: "Pull the sound out of iPhone or camera MOV videos and save it as an MP3.",
    why: [
      "iPhone videos are MOV files. If you need just the audio — a speech, a performance, a voice note filmed on video — extracting MP3 gives a small file that plays anywhere.",
      "Encoding is done by FFmpeg on your PC at 192 kbps.",
    ],
    faq: [
      { q: "Does it work with HEVC iPhone videos?", a: "Yes — the audio track is extracted regardless of the video codec." },
    ],
  },
  {
    slug: "mkv-to-mp3", from: "MKV", to: "MP3", cat: "audio-converter",
    desc: "Extract the audio track from MKV videos to 192 kbps MP3 on Windows 10 & 11 — converted with FFmpeg on your PC.",
    lead: "Save the soundtrack of an MKV video — a concert, a talk, a recording — as an MP3.",
    why: [
      "MKV files often carry high-quality audio. Extracting it to MP3 makes it playable on phones, car stereos and music players.",
      "If an MKV has several audio tracks, the default track is used.",
    ],
    faq: [
      { q: "Can I pick which audio track to extract?", a: "No — FFmpeg's default audio track is used." },
    ],
  },
  {
    slug: "webm-to-mp3", from: "WEBM", to: "MP3", cat: "audio-converter",
    desc: "Convert WebM audio or video files to 192 kbps MP3 on Windows 10 & 11 for any music player. Converted on your PC.",
    lead: "Turn WebM files — browser recordings or web downloads — into MP3s that every player understands.",
    why: [
      "WebM files from browser recorders and downloads often contain the audio you actually want. MP3 plays everywhere, including car stereos and older players.",
      "The app extracts the audio and encodes it at 192 kbps with LAME.",
    ],
    faq: [
      { q: "Does it work for audio-only WebM files?", a: "WebM files are handled as video sources; the audio track is extracted to MP3." },
    ],
  },
  {
    slug: "mp4-to-wav", from: "MP4", to: "WAV", cat: "audio-converter",
    desc: "Extract uncompressed WAV audio from MP4 videos on Windows 10 & 11 for editing and transcription. Runs on your PC.",
    lead: "Get the audio of an MP4 as uncompressed WAV — the format audio editors and transcription tools prefer.",
    why: [
      "Audio editors, DAWs and some speech-to-text tools work best with uncompressed PCM audio. Extracting WAV avoids an extra lossy step.",
      "WAV files are large — roughly 10 MB per stereo minute.",
    ],
    faq: [
      { q: "What WAV format is produced?", a: "16-bit PCM WAV." },
    ],
  },
  {
    slug: "wav-to-mp3", from: "WAV", to: "MP3", cat: "audio-converter",
    desc: "Convert large WAV recordings to 192 kbps MP3 on Windows 10 & 11 and save around 85% of the space. Done on your PC.",
    lead: "Shrink big WAV recordings into MP3s you can share, stream or keep on a phone.",
    why: [
      "WAV is uncompressed: a one-hour stereo recording is about 600 MB. The same audio as 192 kbps MP3 is roughly 85 MB, which is easy to e-mail or upload.",
      "MP3 is lossy, so keep the WAV if you will edit the recording further.",
    ],
    faq: [
      { q: "Can I choose 320 kbps?", a: "No — MP3 output is fixed at 192 kbps." },
    ],
  },
  {
    slug: "flac-to-mp3", from: "FLAC", to: "MP3", cat: "audio-converter",
    desc: "Convert lossless FLAC music to 192 kbps MP3 on Windows 10 & 11 for phones, cars and players. Converted on your PC.",
    lead: "Make your FLAC music library playable on phones, car stereos and older players by converting to MP3.",
    why: [
      "FLAC is perfect for archiving, but many cars, players and apps cannot play it and the files are large. MP3 at 192 kbps is compact and plays everywhere.",
      "Keep your FLAC files as the lossless master copy.",
    ],
    faq: [
      { q: "Are tags such as artist and album copied?", a: "Tag handling is left to FFmpeg's defaults; check the result in your player, as the app has no tag editor." },
    ],
  },
  {
    slug: "aac-to-mp3", from: "AAC", to: "MP3", cat: "audio-converter",
    desc: "Convert raw AAC audio files to MP3 on Windows 10 & 11 for devices that do not play .aac. 192 kbps, converted locally.",
    lead: "Convert .aac audio into MP3 for players, cars and programs that do not accept AAC files.",
    why: [
      "Raw .aac files are produced by some recorders and exports but are not supported everywhere. MP3 is the safest format for playback.",
      "Both formats are lossy, so the conversion re-encodes the audio at 192 kbps.",
    ],
    faq: [
      { q: "Will quality drop?", a: "Slightly, since one lossy format is re-encoded into another. At 192 kbps the difference is hard to hear for most material." },
    ],
  },
  {
    slug: "m4a-to-mp3", from: "M4A", to: "MP3", cat: "audio-converter",
    desc: "Convert M4A voice memos and iTunes audio to 192 kbps MP3 on Windows 10 & 11 for any player. Converted on your PC.",
    lead: "Turn iPhone voice memos and M4A recordings into MP3s that any device or website accepts.",
    why: [
      "iPhone Voice Memos and many recorders save M4A. Some websites, older players and transcription services want MP3 instead.",
      "Copy-protected iTunes purchases (DRM) cannot be converted; normal M4A files can.",
    ],
    faq: [
      { q: "Is the MP3 smaller than the M4A?", a: "Not necessarily — both are lossy formats and the MP3 is written at 192 kbps. Convert for compatibility, not to save space." },
    ],
  },
  {
    slug: "m4a-to-wav", from: "M4A", to: "WAV", cat: "audio-converter",
    desc: "Convert M4A recordings to uncompressed WAV on Windows 10 & 11 for editors and transcription tools. Done on your PC.",
    lead: "Convert M4A voice memos and recordings into WAV for audio editors, DAWs and transcription software.",
    why: [
      "Editing software and some transcription tools prefer uncompressed WAV. Converting M4A to 16-bit PCM WAV avoids compatibility problems.",
      "The WAV will be much larger than the M4A, but no further quality is lost.",
    ],
    faq: [
      { q: "Does WAV improve the sound quality?", a: "No — it keeps the decoded audio as it is and prevents further loss, but cannot restore what M4A compression removed." },
    ],
  },
  {
    slug: "ogg-to-mp3", from: "OGG", to: "MP3", cat: "audio-converter",
    desc: "Convert OGG audio to 192 kbps MP3 on Windows 10 & 11 for phones, cars and apps that reject OGG. Converted on your PC.",
    lead: "Convert OGG files from games, messengers or open-source apps into universally playable MP3s.",
    why: [
      "OGG is common in games and some messengers but many devices and editors do not support it. MP3 plays everywhere.",
      "Both formats are lossy; conversion re-encodes the audio at 192 kbps.",
    ],
    faq: [
      { q: "Does it convert Opus-in-OGG voice messages?", a: "FFmpeg decodes both Vorbis and Opus OGG files, so typical voice messages convert to MP3." },
    ],
  },
  {
    slug: "mp3-to-wav", from: "MP3", to: "WAV", cat: "audio-converter",
    desc: "Convert MP3 to uncompressed 16-bit WAV on Windows 10 & 11 for editors, DAWs and legacy software. Converted locally.",
    lead: "Need WAV for an editor, a DAW, a phone system or old software? Convert MP3 to 16-bit PCM WAV on your PC.",
    why: [
      "Some software — DAWs, phone systems, older tools — only accepts WAV. Converting gives you 16-bit PCM audio they understand.",
      "The WAV is larger but sounds the same as the MP3; it cannot restore detail lost in MP3 compression.",
    ],
    faq: [
      { q: "Is the WAV better quality than the MP3?", a: "No. It is an uncompressed copy of the decoded MP3 — same sound, bigger file." },
    ],
  },

  // ---------------- Added 2026-12 (app commit f05fc42) ----------------
  {
    slug: "mp4-to-gif", from: "MP4", to: "GIF", cat: "video-converter",
    desc: "Turn MP4 clips into looping animated GIFs on Windows 10 & 11 — 12 fps, up to 640 px wide, made on your own PC.",
    lead: "Make a looping GIF from an MP4 clip for chats, docs and websites — converted with FFmpeg on your own PC.",
    why: [
      "GIFs play automatically and loop everywhere — in Slack, Discord, e-mail, wikis and slide decks — with no player needed. Turning a short MP4 clip into a GIF is the quickest way to share a screen recording or a reaction.",
      "File Converter Pro builds the GIF with a two-pass colour palette for clean colours, at 12 frames per second and at most 640 px wide, so files stay a reasonable size. Long clips still make big GIFs, and the app has no trimming — start from a short clip.",
    ],
    faq: [
      { q: "Can I choose the frame rate or size of the GIF?", a: "Not at the moment: the app uses 12 fps and limits the width to 640 px (smaller videos keep their size). That suits short clips and screen recordings." },
      { q: "Does the GIF keep the sound?", a: "No — GIF has no audio. Convert the video to MP3 separately if you need the sound." },
    ],
  },
  {
    slug: "video-to-gif", from: "MP4", to: "GIF", fromLabel: "Video", cat: "video-converter",
    title: "Convert Video to GIF on Windows — Offline | File Converter Pro",
    h1: "Convert Video to GIF on Windows",
    pill: "Video → GIF",
    desc: "Turn MP4, MOV, MKV, WebM, AVI or WMV videos and screen recordings into animated GIFs on Windows 10 & 11, offline.",
    lead: "Any common video — MP4, MOV, MKV, WebM, AVI, WMV and more — into a looping animated GIF, made on your PC.",
    why: [
      "Phone clips, screen recordings and downloaded videos come in many containers. File Converter Pro turns twelve video formats into GIFs, so you don't need a different tool for each.",
      "GIFs are made at 12 frames per second, at most 640 px wide and with a two-pass colour palette. GIF has no sound and grows quickly with length, so keep clips short.",
    ],
    steps: [
      { name: "Choose GIF as the target", text: "“From” shows the detected video format. In the “To” list choose GIF." },
    ],
    faq: [
      { q: "Which video formats can be turned into a GIF?", a: "MP4, MOV, MKV, WebM, AVI, WMV, MPG, VOB, FLV, TS, 3GP and M4V." },
    ],
  },
  {
    slug: "gif-to-mp4", from: "GIF", to: "MP4", cat: "video-converter",
    desc: "Convert animated GIFs to MP4 video on Windows 10 & 11 — much smaller files that play in any app. Done on your PC.",
    lead: "Turn heavy animated GIFs into compact MP4 videos for websites, social posts and messengers.",
    why: [
      "Animated GIFs are inefficient: a few seconds can weigh many megabytes. The same animation as H.264 MP4 is usually far smaller and plays in every browser, phone and editor.",
      "The app encodes the GIF frames as H.264 video with even dimensions and a standard pixel format, so every player accepts the file. GIF has no sound, so the video is silent.",
    ],
    faq: [
      { q: "Will the MP4 loop like the GIF?", a: "A video file does not loop by itself; whether it repeats depends on the player or website. Many social platforms loop short videos automatically." },
      { q: "Can I convert a GIF to other video formats?", a: "Yes — MOV, MKV, WebM, AVI and WMV as well." },
    ],
  },
  {
    slug: "png-to-ico", from: "PNG", to: "ICO", cat: "image-converter",
    desc: "Turn a PNG logo into a multi-size Windows .ico icon (16–256 px) on Windows 10 & 11 — transparency kept, no upload.",
    lead: "Make a proper Windows icon or favicon from a PNG: one .ico file with every size from 16 to 256 px.",
    why: [
      "Windows app icons, shortcuts and website favicons use the .ico format, and a good .ico contains several sizes so the icon stays sharp in the taskbar, in Explorer and in a browser tab.",
      "File Converter Pro writes the six standard sizes — 256, 128, 64, 48, 32 and 16 px — into one .ico and keeps the PNG's transparency. Start from a square PNG of at least 256 × 256 px for the sharpest result.",
    ],
    faq: [
      { q: "Which sizes does the ICO contain?", a: "256, 128, 64, 48, 32 and 16 pixels — the sizes Windows and browsers use." },
      { q: "Can I make an ICO from other formats?", a: "Yes: JPG, WebP, BMP, TIFF, GIF, HEIC, AVIF and SVG can be converted to ICO too." },
    ],
  },
  {
    slug: "jpg-to-ico", from: "JPG", to: "ICO", cat: "image-converter",
    desc: "Create a multi-size Windows .ico icon (16 to 256 px) from a JPG image on Windows 10 & 11 — made on your own PC.",
    lead: "Turn a photo or logo saved as JPG into a Windows icon or favicon with all the standard sizes.",
    why: [
      "Shortcuts, folders, app installers and websites need icons in .ico format. Converting a JPG creates one .ico with 256, 128, 64, 48, 32 and 16 px versions in a single step.",
      "JPG has no transparency, so the icon keeps the JPG's background. For a cut-out icon, start from a PNG with a transparent background instead.",
    ],
    faq: [
      { q: "Should my JPG be square?", a: "Yes, ideally — icons are square, so a square image of at least 256 × 256 px gives the best result." },
    ],
  },
  {
    slug: "jfif-to-jpg", from: "JPG", to: "JPG", fromLabel: "JFIF", cat: "image-converter",
    title: "Convert JFIF to JPG on Windows — Offline | File Converter Pro",
    h1: "Convert JFIF to JPG on Windows",
    pill: "JFIF → JPG",
    desc: "Turn .jfif images into regular .jpg files on Windows 10 & 11 so upload forms and apps accept them. Converted on your PC.",
    lead: "Browsers sometimes save pictures as .jfif. Re-save them as standard .jpg files that every upload form accepts.",
    why: [
      "JFIF is not really a different format — it is a JPEG image with a .jfif extension, which some browsers use when saving pictures. Many websites and apps still reject the unfamiliar extension.",
      "File Converter Pro opens .jfif files as JPG. Choose JPG as the target and the picture is saved as a fresh .jpg file; you can lower the quality or the size in the same step if you also want a smaller file.",
    ],
    steps: [
      { name: "Choose JPG as the target", text: "“From” shows JPG because the app opens JFIF as a JPEG image. Choose JPG in the “To” list (optionally set quality or size)." },
    ],
    faq: [
      { q: "Can't I just rename .jfif to .jpg?", a: "Usually yes, because JFIF is JPEG. Converting writes a fresh JPEG file, which also helps with programs that still refuse the renamed file." },
    ],
    facts: [
      "The .jfif file is opened as a JPEG image and saved again as JPG; the original stays untouched.",
      "The result is saved next to the original as <code>name_converted.jpg</code>.",
      IMAGE_OPTIONS,
    ],
  },
  {
    slug: "compress-jpg", from: "JPG", to: "JPG", cat: "image-converter", label: "Compress JPG", topic: "compress JPG images",
    title: "Compress JPG Images on Windows — Offline | File Converter Pro",
    h1: "Compress JPG Images on Windows",
    pill: "JPG → smaller JPG",
    desc: "Compress JPG photos on Windows 10 & 11: set the quality and size and get smaller files without uploading them anywhere.",
    lead: "Make JPG photos small enough for e-mail, upload limits and websites — on your own PC, nothing uploaded.",
    why: [
      "Phone and camera photos are often several megabytes each. Re-saving them at a lower JPG quality and, if needed, a smaller size makes them much smaller — handy for e-mail attachments, forms with upload limits and web pages.",
      "In File Converter Pro you pick JPG as both the source and the target, then set the quality (default 90) and optionally a new width or height. The original stays untouched; the smaller copy is saved next to it.",
    ],
    steps: [
      { name: "Choose JPG again as the target", text: "“From” shows JPG. Choose JPG in the “To” list, then lower the quality (smaller file) and, if you like, enter a width or height under Resize." },
    ],
    faq: [
      { q: "How much smaller will my photo get?", a: "It depends on the photo. A quality around 70–80 combined with scaling a large phone photo down to about 1600–2000 px wide usually makes it much smaller with little visible difference." },
      { q: "Can I compress PNG, WebP or other formats too?", a: "Yes — the same works for PNG, WebP, BMP, TIFF and AVIF. PNG is lossless, so for PNG the size (resize) setting is what makes the file smaller." },
    ],
  },
  {
    slug: "resize-image", from: "JPG", to: "JPG", fromLabel: "Image", cat: "image-converter", label: "Resize images", topic: "resize images",
    title: "Resize Images on Windows — Offline, No Upload | File Converter Pro",
    h1: "Resize Images on Windows",
    pill: "Resize JPG, PNG, WebP…",
    desc: "Resize JPG, PNG, WebP, BMP, TIFF or AVIF images on Windows 10 & 11 — set a width or height, keep proportions, offline.",
    lead: "Make images smaller in pixels — for websites, documents or upload limits — without uploading them anywhere.",
    why: [
      "Large photos and screenshots are often far bigger than needed. Scaling them down makes files smaller and pages faster, and many forms ask for a maximum width or height.",
      "Pick the same format as the target (for example PNG → PNG) and enter a width or a height in the Resize option; the other side follows the original proportions. You can also convert to another image format and resize in the same step.",
    ],
    steps: [
      { name: "Choose the target and the size", text: "Choose the same format in the “To” list (or another image format), then enter a width or a height under Resize. One value keeps the proportions." },
    ],
    faq: [
      { q: "Does resizing keep the aspect ratio?", a: "Yes, when you enter only a width or only a height. If you enter both, the image is fitted inside that box without distortion." },
      { q: "Which formats can be resized in place?", a: "JPG, PNG, WebP, BMP, TIFF and AVIF. The resize option is also available whenever you convert to an image format." },
    ],
    facts: [
      "Same-format resizing works for JPG, PNG, WebP, BMP, TIFF and AVIF; the Resize option is also there when converting to another image format.",
      "Enter a width or a height and the other side follows the proportions; with both values the image is fitted inside that box.",
      "Quality and black & white options are available too. The original stays untouched; the result is saved next to it as <code>name_converted.ext</code>.",
    ],
  },
  {
    slug: "wma-to-mp3", from: "WMA", to: "MP3", cat: "audio-converter",
    desc: "Convert WMA music and recordings to 192 kbps MP3 on Windows 10 & 11 so phones, cars and Macs can play them. Offline.",
    lead: "Free an old Windows Media Audio library: convert WMA files to MP3 that plays on every device.",
    why: [
      "WMA was Windows Media Player's default format for years, so many music libraries and voice recordings are still WMA. Phones, car stereos and Apple devices often refuse it; MP3 plays everywhere.",
      "The app converts with FFmpeg to MP3 at 192 kbps. WMA files with DRM copy protection cannot be converted.",
    ],
    faq: [
      { q: "Can it convert protected WMA files?", a: "No. Files with DRM copy protection can't be converted; normal WMA files can." },
    ],
  },
  {
    slug: "opus-to-mp3", from: "OPUS", to: "MP3", cat: "audio-converter",
    desc: "Convert OPUS voice messages and audio to 192 kbps MP3 on Windows 10 & 11 for any player or editor — converted locally.",
    lead: "Turn .opus voice messages and recordings into MP3s you can play, edit or transcribe anywhere.",
    why: [
      "Opus is excellent for voice and streaming, which is why messengers use it — but many players, editors and transcription tools still don't accept .opus files.",
      "The app decodes the Opus audio with FFmpeg and encodes MP3 at 192 kbps. MP3 can also be converted back to OPUS (128 kbps) if you need it.",
    ],
    faq: [
      { q: "Will the MP3 be larger than the OPUS file?", a: "Usually yes — Opus is very efficient and the MP3 is written at 192 kbps. Convert for compatibility, not to save space." },
    ],
  },
  {
    slug: "vob-to-mp4", from: "VOB", to: "MP4", cat: "video-converter",
    desc: "Convert DVD VOB files to MP4 (H.264 + AAC) on Windows 10 & 11 so they play on phones, TVs and PCs. Done offline.",
    lead: "Turn the VOB files from a DVD's VIDEO_TS folder into MP4 videos that play anywhere.",
    why: [
      "A DVD stores its video as VOB files: MPEG-2 video in chunks of about 1 GB. Converting them to H.264 MP4 makes them much smaller and playable on phones, smart TVs and editing apps.",
      "Copy the VOB files from an unprotected DVD (or a DVD folder on your PC) and convert each file. Copy-protected commercial DVDs cannot be converted.",
    ],
    faq: [
      { q: "Does a DVD split into several VOB files become one MP4?", a: "No — each VOB file is converted separately; merging isn't supported." },
      { q: "Which audio track is used?", a: "FFmpeg's default track. If the DVD has several languages, the others are not included." },
    ],
  },
  {
    slug: "flv-to-mp4", from: "FLV", to: "MP4", cat: "video-converter",
    desc: "Convert old Flash Video (FLV) files to MP4 (H.264 + AAC) on Windows 10 & 11 so modern players open them. Offline.",
    lead: "Rescue Flash-era FLV downloads and recordings by converting them to MP4.",
    why: [
      "FLV was the standard web video format while Flash existed. Now that Flash is gone, FLV files from old downloads, webcams and screen recorders don't open in most apps or on phones.",
      "Re-encoding to MP4 with H.264 video and AAC audio makes them play everywhere again.",
    ],
    faq: [
      { q: "Is quality lost?", a: "The video is re-encoded, so there is a small generation loss, but the resolution and frame rate are kept." },
    ],
  },
  {
    slug: "mpg-to-mp4", from: "MPG", to: "MP4", cat: "video-converter",
    desc: "Convert MPG/MPEG videos to MP4 (H.264 + AAC) on Windows 10 & 11 — smaller files that play on any device. Offline.",
    lead: "Make old MPEG-1/MPEG-2 videos from camcorders, DVDs and TV recordings play anywhere as MP4.",
    why: [
      "MPG files use MPEG-1 or MPEG-2, codecs from the 1990s. They are large, and some phones, TVs and editing apps no longer support them.",
      "Converting to H.264 MP4 typically makes the files much smaller at similar visual quality and fixes compatibility.",
    ],
    faq: [
      { q: "Are .mpeg files supported too?", a: "Yes — both .mpg and .mpeg are recognised." },
    ],
  },
];

// Retired URLs: pages that promised conversions the app cannot do.
const RETIRED = [
  { slug: "epub-to-pdf", to: "/en/converters/pdf-converter/", reason: "EPUB is not supported by the app." },
  { slug: "pdf-to-epub", to: "/en/converters/pdf-converter/", reason: "EPUB is not supported by the app." },
  { slug: "svg-to-pdf", to: "/en/convert/svg-to-png/", reason: "SVG can be converted to PNG, JPG, WebP, BMP or ICO, but not to PDF." },
];

// Shown on the home page grid, the footer and the hub.
const POPULAR = ["heic-to-jpg", "png-to-jpg", "webp-to-jpg", "jpg-to-pdf", "pdf-to-jpg", "pdf-to-word", "docx-to-pdf", "mp4-to-mp3", "mp4-to-gif", "compress-jpg", "mov-to-mp4", "avif-to-jpg", "jpg-to-png", "mkv-to-mp4", "webp-to-png", "png-to-pdf", "png-to-ico", "xlsx-to-csv"];

module.exports = { FORMATS, GROUPS, CONVERTERS, routeFor, allConversions, tierFor, ROUTE_FACTS, FFMPEG_NOTE, ext, addStep, CATEGORIES, PAIRS, RETIRED, POPULAR };
