# Four Pillars — Eastern Birth Chart & Five Elements (Web App / PWA)

A refined, hanji-and-ink English web app that reads your **Four Pillars (四柱)** — Day Master, Five Elements balance, the **2027 Ding-Wei (丁未) Yin Fire Goat** forecast and **compatibility** — entirely in the browser. Your Year Pillar's branch gives your **12 Zodiac Animal** badge (Year of the Horse · 午 and onward, all twelve), and with an optional **MBTI** and **blood type**, **Grandma's Crystal-Ball Reading** weaves all four — zodiac animal, Day Master/element, MBTI and blood type — into her warm, teasing oracle voice (with a brief crystal-ball shimmer on first reveal).

- **Files:** `index.html` (self-contained app: HTML + CSS + JS + vector emblems, including the flat-vector Oracle Grandma illustration and 12 Zodiac Animal emblems), `manifest.json`, `sw.js` (offline cache `four-pillars-v1`), `icons/`.
- **No build step, no server, no account.** Everything is computed client-side and kept in `localStorage`.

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
var GUMROAD_PRODUCT_ID = 'O_1taMA3Rn4i8IsIaKlwnw=='; // ← your Gumroad product ID
var GUMROAD_PRODUCT_URL = 'https://tndyd1749.gumroad.com/l/four-pillars-pro'; // ← your product URL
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

> Pro is stored locally and verified at activation time; it is not re-checked on every load (so the app keeps working offline).

## 4. QA hook

`window.__fourPillars` is exposed for automated tests:

| member | purpose |
| --- | --- |
| `parseChart('YYYY-MM-DD', 'HH:MM' \| null)` | build a full chart object from a date/time |
| `compute(y, m, d, hh, mm)` | same, with numbers (`hh = null` for unknown time) |
| `computeMatch(chartA, chartB)` | compatibility result (score, tiers, rows, chemistry, advice) |
| `getState()` / `isPro()` | current state (`birth`, `license`, `tab`, `match`) and Pro flag |
| `activatePro(key, source)` / `deactivatePro()` / `reset()` | simulate Pro for QA, turn it off again, or clear all data |
| `openSheet()` / `closeSheet()` / `renderAll()` / `verifyLicense()` | UI controls |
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

- Birth details and compatibility entries live only in this browser's `localStorage` — no accounts, no analytics, no ads.
- The only outbound requests are **Google Fonts** (typography) and the **Gumroad license verification** when the customer presses Verify. The service worker never intercepts cross-origin requests.

## 7. Browser support

Modern iOS Safari, Android Chrome, desktop Chrome / Safari / Firefox / Edge. PWA install ("Add to Home Screen") and offline caching need HTTPS (or localhost).
