// scripts/legal_pages.js
// /privacy/ and /terms/ content (English only, so no hreflang). Rendered by
// scripts/generate_converter_pages_v3.js with the shared header/footer.
//
// Facts supplied by the app owner on 2026-12-03 and cross-checked against the app source
// (C:\pet\FileConverter). File-name scrubbing of error reports verified in commit f05fc42
// (PathScrubber.BareFileName + the error-report sub-logger enricher: "IMG_2041.HEIC" -> "<file>.HEIC").

const EMAIL = "support@fileconverter.store";
const UPDATED = "3 December 2026";
const mail = `<a href="mailto:${EMAIL}">${EMAIL}</a>`;

const PRIVACY = {
  slug: "privacy",
  title: "Privacy Policy | File Converter Pro",
  desc: "How File Converter Pro handles data: files are converted on your PC and never uploaded, error reports are anonymous and optional, Pro is sold via Paddle.",
  h1: "Privacy Policy",
  updated: UPDATED,
  sections: [
    {
      h: "Summary",
      html: `<ul>
                        <li>Your files are converted on your own PC and are <strong>never uploaded</strong>.</li>
                        <li>No accounts, no ads, and we never sell data.</li>
                        <li>The app sends anonymous error reports, which you can turn off at any time.</li>
                        <li>Pro purchases are processed by Paddle.com — we never see your card details.</li>
                    </ul>`,
    },
    {
      h: "Who we are",
      html: `<p>File Converter Pro is a Windows app published in the Microsoft Store by HorusL. For any privacy question or request, contact us at ${mail}.</p>`,
    },
    {
      h: "Your files",
      html: `<p>All conversions run locally on your Windows PC. The contents of your files are never uploaded to us or to anyone else, and converted files are saved on your PC next to the originals.</p>`,
    },
    {
      h: "Video and audio: one-time FFmpeg download",
      html: `<p>The first time you convert a video or audio file, the app downloads the free FFmpeg codec package from the internet, once. As with any download, the server providing the package sees your IP address; none of your files are sent. After that, video and audio conversions work offline.</p>`,
    },
    {
      h: "Anonymous error reports",
      html: `<p>To find and fix bugs, the app sends diagnostic logs: errors, the app version, the Windows version, a random install ID and the <em>types</em> of files involved. File paths and file names are removed before sending — a report only shows the file type, for example “&lt;file&gt;.heic” — and no user or machine names are included.</p>
                    <p>These reports are stored with Grafana Cloud (Grafana Labs) in the EU region. You can turn them off at any time in the app's ⋯ menu by unticking <strong>“Send anonymous error reports”</strong>.</p>`,
    },
    {
      h: "Feedback",
      html: `<p>Feedback you send from the app (the text you type, your star rating, the app and Windows version, a random install ID, and your email address only if you enter one) is stored in our support log system (Grafana Cloud, EU). If that can't be reached, the app opens an email to ${mail} instead.</p>`,
    },
    {
      h: "Purchases",
      html: `<p>Purchases are processed by <a href="https://www.paddle.com/legal/privacy" target="_blank" rel="noopener">Paddle.com</a> (Merchant of Record). We receive your email address, country and order details from Paddle to deliver and restore your Pro unlock; we never see your card details. The checkout links your purchase to the app's random install ID so Pro can unlock on your PC.</p>
                    <p>If you bought the app itself in the Microsoft Store, that purchase was processed by Microsoft under <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener">Microsoft's privacy statement</a>.</p>`,
    },
    {
      h: "Data stored on your PC",
      html: `<p>Settings, log files and the downloaded FFmpeg package are stored locally in the app's own folder under <code>%LOCALAPPDATA%</code>. They are removed when you uninstall the app.</p>`,
    },
    {
      h: "No accounts, no ads, no data sales",
      html: `<p>The app has no user accounts and shows no ads. We do not sell, rent or share personal data for advertising.</p>`,
    },
    {
      h: "This website",
      html: `<p>fileconverter.store is a static website hosted on GitHub Pages; like any web host, GitHub processes your IP address to deliver the pages. The home page and its language versions use <a href="https://yandex.com/legal/confidential/" target="_blank" rel="noopener">Yandex Metrica</a> to measure visits, which sets cookies and records interaction data such as clicks, scrolling and session replays. The demo video on the home page is embedded from YouTube (Google), and the checkout page (/buy/) loads Paddle.js from Paddle. The converter guides, blog and this page do not use analytics.</p>`,
    },
    {
      h: "Your choices and rights",
      html: `<p>You can switch off error reports in the app at any time. Error reports contain only a random install ID, so we cannot link them to you by name. You can ask us what data we hold about you, or ask us to delete feedback you sent (including any email address you entered), by writing to ${mail}.</p>`,
    },
    {
      h: "Changes to this policy",
      html: `<p>If the app or this website starts handling data differently, we will update this page and the date at the top.</p>`,
    },
  ],
};

const TERMS = {
  slug: "terms",
  title: "Terms of Use | File Converter Pro",
  desc: "Terms for File Converter Pro: app from the Microsoft Store, one-time Pro licence sold by Paddle.com as Merchant of Record, software provided as is.",
  h1: "Terms of Use",
  updated: UPDATED,
  sections: [
    {
      h: "Who we are",
      html: `<p>File Converter Pro is a Windows app published by HorusL. These terms apply to the app, the optional Pro upgrade and this website. Contact: ${mail}.</p>`,
    },
    {
      h: "The app",
      html: `<p>The app is distributed through the Microsoft Store and licensed to you, not sold, under Microsoft's Standard Application License Terms shown in the Store. These terms add the points specific to File Converter Pro.</p>`,
    },
    {
      h: "Pro licence",
      html: `<p>Pro is a one-time purchase, not a subscription. When you buy it you receive a personal, non-exclusive, non-transferable licence to use the Pro features of File Converter Pro for as long as the app is available. The purchase is linked to the PC you buy it from and can be restored with the email address on your receipt (⋯ menu → Restore purchase). You may not resell, share or circumvent the licence.</p>`,
    },
    {
      h: "Payments: Paddle is the seller",
      html: `<p>Pro purchases are processed by <a href="https://www.paddle.com" target="_blank" rel="noopener">Paddle.com</a>, our Merchant of Record and the reseller of the Pro licence. Paddle handles payment, invoicing and sales tax, and its <a href="https://www.paddle.com/legal/checkout-buyer-terms" target="_blank" rel="noopener">buyer terms</a> apply to the transaction. Prices are shown at checkout and include applicable taxes. If you bought the app itself in the Microsoft Store, that purchase was processed by Microsoft under its terms.</p>`,
    },
    {
      h: "Refunds",
      html: `<p>You can get a refund within 14 days of buying Pro, no questions asked — see the <a href="/refund/">Refund Policy</a>. A refund removes the Pro unlock.</p>`,
    },
    {
      h: "Your files",
      html: `<p>You decide which files you convert and you are responsible for having the right to use them. The app writes results as new files next to the originals and does not change the originals, but please keep backups of important files — no software is free of bugs.</p>`,
    },
    {
      h: "Third-party components",
      html: `<p>The app uses open-source components under their own licences. Video and audio conversion uses FFmpeg, which the app downloads separately on first use and which is licensed by its authors under the LGPL/GPL.</p>`,
    },
    {
      h: "No warranty",
      html: `<p>To the extent permitted by law, the app is provided “as is”, without warranties, and we are not liable for lost data or indirect damages arising from its use. Nothing in these terms limits rights you have under consumer law that cannot be excluded.</p>`,
    },
    {
      h: "Privacy",
      html: `<p>How the app and this website handle data is described in the <a href="/privacy/">Privacy Policy</a>.</p>`,
    },
    {
      h: "Contact",
      html: `<p>Questions about these terms: ${mail}.</p>`,
    },
  ],
};

const REFUND = {
  slug: "refund",
  title: "Refund Policy | File Converter Pro",
  desc: "14-day no-questions refund for the File Converter Pro one-time Pro unlock, processed by Paddle.com. Ask via your Paddle receipt or support@fileconverter.store.",
  h1: "Refund Policy",
  updated: UPDATED,
  sections: [
    {
      h: "14-day refund, no questions asked",
      html: `<p>If you are not happy with your Pro upgrade, you can get a full refund within 14 days of your purchase. You don't need to give a reason.</p>`,
    },
    {
      h: "How to request a refund",
      html: `<ul>
                        <li>Use the link in your Paddle receipt email, or</li>
                        <li>write to ${mail} from the email address you used at checkout (include your order number if you have it).</li>
                    </ul>
                    <p>Refunds are processed by <a href="https://www.paddle.com" target="_blank" rel="noopener">Paddle.com</a>, our Merchant of Record, back to your original payment method. How quickly the money appears depends on your bank or card provider.</p>`,
    },
    {
      h: "What happens after a refund",
      html: `<p>A refund revokes the Pro unlock: the app returns to the free version on your PC. Everything you converted stays on your computer.</p>`,
    },
    {
      h: "Purchases made in the Microsoft Store",
      html: `<p>If you bought the app itself in the Microsoft Store, that purchase was processed by Microsoft, and refunds follow the Microsoft Store refund policy through your Microsoft account.</p>`,
    },
    {
      h: "Your statutory rights",
      html: `<p>This policy does not limit any rights you have under consumer protection law. Questions: ${mail}. See also the <a href="/terms/">Terms of Use</a>.</p>`,
    },
  ],
};

module.exports = { PRIVACY, TERMS, REFUND };
