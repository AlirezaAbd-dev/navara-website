<div align="center">
  <img src="assets/branding/og-banner-en.png" alt="Navara — Studio-Grade Offline Android Music Player" width="100%" />

  <br />
  <br />

  <h1>Navara (نوارا) — Official Website</h1>

  <p>
    Bilingual marketing, interactive audio demo, showcase gallery, and Cafe Bazaar-compliant privacy/support site for the <strong>Navara</strong> Android music player.
  </p>

  <p>
    <a href="https://navara.alireza-abedi.ir">
      <img src="https://img.shields.io/badge/Live%20(FA)-navara.alireza--abedi.ir-34D399?style=for-the-badge&labelColor=0B0D11" alt="Live Persian Site" />
    </a>
    <a href="https://navara.alireza-abedi.ir/en">
      <img src="https://img.shields.io/badge/Live%20(EN)-navara.alireza--abedi.ir%2Fen-2DD4BF?style=for-the-badge&labelColor=0B0D11" alt="Live English Site" />
    </a>
    <a href="https://cafebazaar.ir/app/com.navara.player">
      <img src="https://img.shields.io/badge/Store-Cafe%20Bazaar-0EA960?style=for-the-badge&labelColor=0B0D11" alt="Download on Cafe Bazaar" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5" />
    <img src="https://img.shields.io/badge/Tailwind%20CSS%20v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Vanilla%20JS-F7DF1E?style=flat-square&logo=javascript&logoColor=0B0D11" alt="Vanilla JS" />
    <img src="https://img.shields.io/badge/Web%20Audio%20API-10B981?style=flat-square&labelColor=13161C" alt="Web Audio API" />
    <img src="https://img.shields.io/badge/Deployed%20on-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
  </p>
</div>

---

## Visual Showcase

Store-style promotional posters generated directly from real Navara app screens, styled with the **Navara Emerald** palette and frosted glassmorphism:

| Now Playing | 10-Band EQ & 32-bit DSP | 60 FPS FFT Visualizer | Bedside Standby |
| :---: | :---: | :---: | :---: |
| <img src="assets/showcase/en/01-now-playing.webp" width="190" alt="Navara Now Playing screen" /> | <img src="assets/showcase/en/02-equalizer-dsp.webp" width="190" alt="Navara 10-Band Parametric EQ screen" /> | <img src="assets/showcase/en/03-fft-visualizer.webp" width="190" alt="Navara 60 FPS FFT Visualizer screen" /> | <img src="assets/showcase/en/06-standby-mode.webp" width="190" alt="Navara Bedside Standby mode" /> |

> Both **Persian (`assets/showcase/fa/`)** and **English (`assets/showcase/en/`)** sets include 6 optimized WebP posters (`900×1500`) plus `1200×630` OpenGraph banners.

---

## Highlights

- **Bilingual RTL & LTR Architecture** — Persian main landing page (`/`, `dir="rtl"`) and English version (`/en`, `dir="ltr"`) with smooth language switching and proper `hreflang` alternates.
- **Zero-CDN Self-Hosted Typography** — Local `Vazirmatn` font files (`Regular`, `Medium`, `Bold`, `ExtraBold`) and a pre-built minified Tailwind CSS bundle ensure fast, reliable loading without external CDNs.
- **Navara Emerald Glassmorphism** — Matches the app's exact dark (`#0B0D11`, `#13161C`, `#1B2028`, `#34D399`, `#10B981`, `#2DD4BF`) and light (`#F5F7F8`, `#EDF1F3`, `#FFFFFF`, `#047857`, `#059669`, `#0D9488`) palettes with Dark mode by default and a persistent Dark/Light toggle.
- **Interactive Real-Audio Hero Player** — Built with the **Web Audio API**:
  - 3 original, royalty-free stereo ambient MP3 tracks (`44.1 kHz`, `128 kbps`, `32s` each)
  - Real 10-band peaking `BiquadFilterNode` equalizer (`31 Hz`–`16 kHz`) wired to live preset buttons (**Emerald**, **Flat**, **Deep Bass**, **Vocal**)
  - Live `AnalyserNode` FFT spectrum bars & time-domain waveform canvas
  - Synced lyric preview, seek scrubber, mute/unmute, and auto-advance
- **App Showcase Carousel & Lightbox** — RTL-aware horizontal scroll-snap gallery with Prev/Next controls and a native `<dialog>` fullscreen viewer supporting arrow keys, backdrop click, and `Escape`.
- **Cafe Bazaar Compliant** — Official local Cafe Bazaar vector icon across every store mention, transparent offline-first Privacy Policy (explicitly disclosing on-demand `RECORD_AUDIO` usage strictly for the optional live audio visualizer), and zero direct APK or rival store links.
- **Search Console & SEO Ready** — Canonical tags, `hreflang`, `WebSite` + `MobileApplication` (with all 6 `screenshot` entries) + `FAQPage` JSON-LD schemas, Google Image Sitemap (`sitemap.xml`), `robots.txt`, `site.webmanifest`, and custom `1200×630` OpenGraph/Twitter banners.

---

## Project Structure

```text
.
├── index.html                  # Persian (fa, RTL) landing page
├── en/
│   └── index.html              # English (en, LTR) landing page
├── src/
│   └── input.css               # Tailwind CSS v4 source + Navara Emerald tokens & components
├── assets/
│   ├── audio/                  # 3 royalty-free ambient stereo MP3 tracks
│   ├── branding/               # App icon, logos, Cafe Bazaar icon, OG banners
│   ├── css/
│   │   └── styles.css          # Pre-built minified Tailwind CSS bundle (zero build step on Vercel)
│   ├── fonts/                  # Self-hosted Vazirmatn TTF weights (400–800)
│   ├── js/
│   │   └── main.js             # Theme toggle, Web Audio 10-band EQ, FFT canvas, carousel & lightbox
│   └── showcase/
│       ├── fa/                 # 6 Persian WebP showcase posters (900×1500)
│       └── en/                 # 6 English WebP showcase posters (900×1500)
├── robots.txt
├── sitemap.xml                 # Bilingual + Google Image Sitemap
├── site.webmanifest
└── vercel.json                 # Clean URLs, security headers, and immutable asset caching
```

---

## Local Development

### Preview Locally
No build step is required to preview the site:

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Then open:
- Persian: `http://127.0.0.1:4173/`
- English: `http://127.0.0.1:4173/en/`

### Rebuild Tailwind CSS (Optional)
If you edit `src/input.css`, `index.html`, `en/index.html`, or `assets/js/main.js` and add new Tailwind utility classes:

```bash
npx -y @tailwindcss/cli -i src/input.css -o assets/css/styles.css --minify
```

---

## Deploying to Vercel

1. Import this repository into **Vercel**.
2. Set **Framework Preset** to **`Other`**.
3. Leave **Root Directory** as `./` and leave **Build Command** and **Output Directory** empty.
4. Deploy — `vercel.json` handles clean URLs (`/` and `/en`), security headers, and long-lived caching for fonts, audio, and showcase assets.
5. Add your custom domain (`navara.alireza-abedi.ir`) in **Project Settings → Domains**.

### Google Search Console Checklist
1. Add `https://navara.alireza-abedi.ir` in Google Search Console.
2. Uncomment the `<meta name="google-site-verification" ...>` tag in `index.html` and `en/index.html` if using HTML tag verification.
3. Submit `https://navara.alireza-abedi.ir/sitemap.xml` under **Sitemaps**.
4. Request indexing for both `/` and `/en`.

---

## Support & Contact

- **Developer:** Alireza Abedi
- **Email:** [alireza.abedi9310@gmail.com](mailto:alireza.abedi9310@gmail.com)
- **Website:** [navara.alireza-abedi.ir](https://navara.alireza-abedi.ir)
- **Official Store Listing:** [Cafe Bazaar](https://cafebazaar.ir/app/com.navara.player)

<div align="center">
  <sub>© 2026 Navara (نوارا) — All rights reserved.</sub>
</div>
