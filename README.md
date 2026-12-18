# Four Pillars — Eastern Birth Chart & Five Elements (Web App / PWA)

A refined, hanji-and-ink English web app that reads your **Four Pillars (四柱)** — Day Master, Five Elements balance, the **2027 Ding-Wei (丁未) Yin Fire Goat** forecast and **compatibility** — entirely in the browser. An optional **name** (and a partner's name on the Match tab) personalizes the Chart header, Grandma's opening line and her word on 2027, without being required. An optional **“What is your wish?”** field (up to 100 characters) is saved on-device only, carried in the sync link, and answered at the very end of Grandma's reading with a warm closing blessing — *“Your wish will come true.”* Your Year Pillar's branch gives your **12 Zodiac Animal** badge (Year of the Horse · 午 and onward, all twelve), and with an optional **MBTI** and **blood type**, **Grandma's Crystal-Ball Reading** weaves all four — zodiac animal, Day Master/element, MBTI and blood type — into her warm, teasing oracle voice (with a brief crystal-ball shimmer on first reveal).

**Private by design:** your name, birth details, MBTI, blood type, wish and any compatibility entry stay strictly on your device — nothing is ever sent to or stored on any server.

**Works on phone, tablet and PC.** Phones get the crisp single-column reading; from 800 px wide the app becomes a 1040 px two-column editorial spread (Chart: summary · zodiac · pillars · five elements on the left, Grandma's Crystal-Ball Reading and 2027 on the right; 2027, Match and About also spread into two columns). **Sync Devices** (top-bar Sync button, Chart “Sync”, or the About tab) offers a `#sync=…` link and an inline QR code so your own phone, tablet and PC can pick up the same reading — no server involved.

- **Files:** `index.html` (self-contained app: HTML + CSS + JS + vector emblems, including the flat-vector Oracle Grandma illustration, 12 Zodiac Animal emblems and a tiny built-in QR code generator), `manifest.json`, `sw.js` (offline cache `four-pillars-v4`), `icons/`.
- **No build step, no server, no account.** Everything is computed client-side and kept in `localStorage`. Syncing moves a profile only through the `#sync=` URL fragment / QR code between the user's own devices.

---

## 1. Try it locally

```bash
# from inside this folder
python3 -m http.server 8080
# open http://localhost:8080/index.html
```

(Opening `index.html` directly from disk also works, except that the service worker only registers on `http(s)`.)

## 2. Publish it (2 minutes, free)

Drag this whole folder onto any static HTTPS host:

- **Netlify Drop** — https://app.netlify.com/drop
- **Cloudflare Pages** — direct upload
- **GitHub Pages** — push the folder to a public repo and enable Pages

Add the resulting link to your Gumroad listing as the demo / hosted URL.

## 3. Connect your Gumroad product

At the very top of the `<script>` block in `index.html`:

```js
var GUMROAD_PRODUCT_ID = 'O_1taMA3Rn4i8IsIaKlwnw=='; // ← your Gumroad Pro product ID
var GUMROAD_PRODUCT_URL = 'https://tndyd1749.gumroad.com/l/four-pillars-pro'; // ← your Pro product URL
var PDF_PRODUCT_ID = '75VI0z0kvI_jADB6m6rItQ=='; // ← the $3 Keepsake PDF Add-On product ID
var PDF_PRODUCT_URL = 'https://tndyd1749.gumroad.com/l/four-pillars-pdf'; // ← the $3 add-on product URL
var ENABLE_DEMO_PRO = false; // keep false in production
```

- Replace `GUMROAD_PRODUCT_ID` with the product ID from your Gumroad product (the value sent as `product_id` to `https://api.gumroad.com/v2/licenses/verify`). Until you do, the license field shows a clear "not connected yet" message.
- `GUMROAD_PRODUCT_URL` is where the **Get Four Pillars Pro — $5** button points.
- Leave `ENABLE_DEMO_PRO = false` for production.

### How licensing works

1. The customer buys on Gumroad and receives a license key.
2. In the app they open the Pro sheet (banner, top pill or the About tab) and paste the key.
3. The app POSTs `product_id`, `license_key` and `increment_uses_count=false` to `https://api.gumroad.com/v2/licenses/verify`.
4. On `success: true` (and not refunded / disputed / chargebacked) the key is saved in `localStorage` (`fourpillars.v1`) and Pro unlocks on that device: the four-pillar matrix, Ten Gods summary, 2027 deep forecast and the Match tab.
5. Pro **removes `#ad-banner` from the DOM entirely**.

> Pro is stored locally and verified at activation time; it is not re-checked on every load (so the app keeps working offline). Verification always sends `increment_uses_count=false`, so one $5 key works on the buyer's phone, tablet and PC without hitting a single-use lock.

### Keepsake PDF Export — $3 one-time add-on

- A separate Gumroad product (`PDF_PRODUCT_ID` / `PDF_PRODUCT_URL`) unlocks **Download Keepsake PDF**: the button sits right below Grandma's Crystal-Ball Reading (and in the Chart actions and About tab) with a **+$3** badge until unlocked.
- Clicking it while locked opens the **Keepsake PDF sheet** (`#sheet-pdf`): what's inside, the privacy note (“Generated 100% on your device — never uploaded to any server”), the **Get PDF Unlock Key · $3** link and a license-key field verified against Gumroad with `increment_uses_count=false`.
- Once unlocked (`state.pdfPro` + `state.pdfKey`, saved in `localStorage`), clicking the button builds a real **A4 PDF 1.4** entirely in the browser — warm parchment header, vermilion accent, ink typography, clean word-wrapping and multi-page flow — and downloads it as `Four-Pillars-[Name]-Reading.pdf` (or `Four-Pillars-Reading.pdf`).
- The PDF carries your name and birth details, 12 Zodiac Animal, Day Master & Five Elements, the 4-Pillar Matrix (when Pro is active), Grandma's Crystal-Ball Reading, your 2027 Word and Your Wish Blessing.
- The add-on key travels inside the `#sync=` link / QR code (`p` field) and is re-verified on the new device without counting extra uses.

### Sync Devices (Phone · Tablet · PC, zero server)

- The sync link looks like `https://…/four-pillars/#sync=…` — a base64url JSON payload carrying `name`, `dob`, `time` / `unknownTime`, `mbti`, `blood`, `wish`, `match` (partner) and the `licenseKey` when Pro.
- Opening that link on another device auto-imports it: the state is applied, the `#sync=` fragment is stripped with `history.replaceState`, and a toast says **“Synced from your other device”**.
- If the payload carries a license key it is re-verified against Gumroad (`increment_uses_count=false`). Success unlocks Pro; a refunded/invalid key revokes it; if the network is unreachable the restored Pro reading is kept until Gumroad can be reached.
- The Sync sheet renders an inline SVG QR code from a small built-in pure-JS encoder (ECC level L, byte mode, versions 1–40) — no external library or network request — next to a **Copy Sync Link** button.
- **Privacy:** the payload lives only in the URL hash fragment and the QR code. Browsers never send URL fragments to a server, so sync is purely device-to-device and nothing is ever uploaded to a cloud or stored on a server.

## 4. QA hook

`window.__fourPillars` is exposed for automated tests:

| member | purpose |
| --- | --- |
| `parseChart('YYYY-MM-DD', 'HH:MM' \| null)` | build a full chart object from a date/time |
| `compute(y, m, d, hh, mm)` | same, with numbers (`hh = null` for unknown time) |
| `computeMatch(chartA, chartB)` | compatibility result (score, tiers, rows, chemistry, advice) |
| `getState()` / `isPro()` | current state (`birth`, `name`, `license`, `tab`, `match`) and Pro flag |
| `activatePro(key, source)` / `deactivatePro()` / `reset()` | simulate Pro for QA, turn it off again, or clear all data |
| `openSheet()` / `closeSheet()` / `openSyncSheet()` / `renderAll()` / `verifyLicense()` / `verifyKeyWithGumroad(key, productId?)` | UI controls and Gumroad verification promise |
| `openPdfSheet()` / `verifyPdfKey()` / `isPdfPro()` / `activatePdfPro(key, source)` / `deactivatePdfPro()` / `buildKeepsakePdf()` / `pdfFileName()` / `pdfReadingParts(ch)` | Keepsake PDF add-on: sheet, Gumroad verify, unlock state, pure-JS PDF blob builder and file name |
| `buildSyncData()` / `buildSyncCode()` / `buildSyncLink()` / `decodeSyncData(code)` / `applySyncData(data)` / `importSyncCode(code)` / `consumeSyncFromLocation()` | cross-device sync payload, link and import helpers |
| `qrSvg(text)` / `qrEncode(text)` | built-in QR code generator (SVG string / module matrix) |
| `setOracleDelay(ms)` / `finishOracle()` / `oracleReading(ch, pro)` / `mbtiTypes` / `zodiac` / `zodiacOf(ch)` | crystal-ball reveal timing (0 skips it for QA), skip the gaze overlay, render the oracle card, MBTI table, the 12 Zodiac Animal table |

Example (DevTools console):

```js
__fourPillars.activatePro('QA-TEST-KEY', 'qa'); // unlocks Pro & removes the banner
__fourPillars.reset();                          // back to a clean first run
```

## 5. Calculation notes

- **Year pillar** — turns at Li Chun (立春, solar longitude 315°), not 1 January. 60-cycle anchored so 1984 = 甲子, 2026 = 丙午, 2027 = 丁未.
- **Month pillar** — 12 solar-term boundaries located by solving the Sun's apparent longitude (Meeus low-precision formula, accurate to a few minutes), read in UTC+9 standard time. Month stems by the Five Tigers rule.
- **Day pillar** — Julian Day Number, anchored to 2000-01-01 = 戊午 (and 1900-01-01 = 甲戌).
- **Hour pillar** — 2-hour branches + Five Rats rule. Optional: unknown time leaves the hour pillar open and counts 6 characters instead of 8.
- **Ten Gods** — relation of every stem and branch (main hidden stem) to the Day Master.
- **Compatibility** — Day Master element relation (max 40), Day branch chemistry incl. 六合 / 三合 / 六沖 (max 30) and combined Five-Element completion (max 30) → score out of 100 with three tiers of advice.
- Solar-term boundaries are computed for UTC+9; births on the edge of a term date far from that time zone can shift by one pillar. The day changes at midnight (some traditions change it at 23:00 for the late Rat hour).

## 6. Privacy & network

- **Private by design:** your name, birth details, MBTI, blood type, wish and compatibility entries stay strictly on your device — nothing is ever sent to or stored on any server.
- Birth details, wish and compatibility entries live only in this browser's `localStorage` — no accounts, no cloud backup, no analytics, no ads.
- Syncing between your own devices happens only through the `#sync=` URL fragment / QR code, which browsers never transmit to any server.
- The only outbound requests are **Google Fonts** (typography) and the **Gumroad license verification** when the customer presses Verify (or when a synced Pro key is re-checked). The service worker never intercepts cross-origin requests.
- The **Keepsake PDF** is drawn and assembled entirely in the browser (canvas → JPEG pages → PDF 1.4) — the PDF file never leaves the device except as the user's own download.

## 7. Browser support

Modern iOS Safari, Android Chrome, desktop Chrome / Safari / Firefox / Edge. Phones run the single-column reading (< 800 px); tablets and desktop PCs get the two-column editorial spread (≥ 800 px wide and ≥ 560 px tall). PWA install ("Add to Home Screen" / desktop install) and offline caching need HTTPS (or localhost).
