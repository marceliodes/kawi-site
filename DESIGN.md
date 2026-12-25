# Kawi Design System & Specifications (`kawi.marcelio.web.id`)

## 1. Aesthetic Direction: Soft Editorial
- Philosophy: Quiet, distraction-free, print-inspired book craftsmanship. High-contrast typography over airy, tinted backgrounds.
- Borders & Surfaces: Crisp `1px` solid hairline borders (`var(--border-subtle)`), zero heavy drop shadows, flat or subtly elevated cards.
- Radius Tokens:
  - Base cards / containers: `6px` to `8px`
  - Control bars & segmented switchers: `9999px` (pill) or `6px`
  - Buttons: `6px` (soft rectangular)

---

## 2. Color System & Themes
The site supports **8 in-app reading themes**: default **Paper**, 5 additional curated themes, and **2 WCAG AAA (>= 7:1) High Contrast themes**. Theme state is controlled via `<html data-theme="...">` and persisted in `localStorage`.

### Curated Reader Themes (6):
- `paper` *(default)*: `#FAF8F5` background, `#231F20` ink, `#EBE5DD` borders.
- `oled-dark`: `#000000` background, `#121212` surface, `#E0E0E0` text, `#262626` borders.
- `cupertino-light`: `#F2F2F7` background, `#FFFFFF` cards, `#1C1C1E` text, `#D1D1D6` borders.
- `cupertino-dark`: `#1C1C1E` background, `#2C2C2E` cards, `#F2F2F7` text, `#3A3A3C` borders.
- `gruvbox-light`: `#FBF1C7` background, `#EBDBB2` surface, `#3C3836` text, `#D5C4A1` borders.
- `gruvbox-dark`: `#282828` background, `#3C3836` surface, `#EBDBB2` text, `#504945` borders.

### High Contrast Themes — WCAG AAA (2):
Both High Contrast themes disable backdrop blur (`backdrop-filter: none`) and use solid surfaces with crisp `1px` borders:
- `high-contrast-light`: `#FFFFFF` canvas/card/dock, `#000000` primary text, `#333333` muted text, `#003ECC` accent (white text on accent), `#FFF176` TTS highlight fill (`#000000` text), `#1A1A1A` subtle border.
- `high-contrast-dark`: `#000000` canvas, `#101010` card/dock, `#FFFFFF` primary text, `#D4D4D4` muted text, `#FFD600` accent (`#000000` text on accent), `#004B6E` TTS highlight fill (`#FFFFFF` text), `#E5E5E5` subtle border.

---

## 3. Typography Scale & Fonts
All **5 bundled fonts** are strictly self-hosted `.woff2` files located in `/public/assets/fonts/` with `font-display: swap` (zero external font CDNs):
- **Literata:** Primary editorial serif for reading views, headings, and mini-reader text.
- **Inter:** Primary clean sans-serif for UI chrome, navigation, tables, and buttons.
- **Atkinson Hyperlegible:** Accessible legibility font for low-vision and high-contrast reading.
- **Lexend** *(SIL OFL 1.1)*: Dyslexia-friendly reading sans-serif designed to reduce visual stress (Regular 400 & Bold 700, Latin subset).
- **OpenDyslexic** *(SIL OFL 1.1)*: Weighted-bottom dyslexia-friendly typeface (Regular 400 & Bold 700, compressed from verified OTF sources).
- Font switching applies to reading canvases via `data-font="literata | inter | atkinson | lexend | opendyslexic"`.

---

## 4. Asset References
- Logo: `/assets/icons/kawi-logo.svg`
- Favicon: `/assets/icons/favicon.ico`
- Social Banner: `/assets/images/preview/og-banner.webp`
- Audio Samples:
  - Kokoro: `/assets/audio/kokoro-tts-compressed.opus`
  * Piper: `/assets/audio/piper-tts-compressed.opus`
  * Cue Metadata: `/assets/audio/cues.json`
- Screenshots (Lazy loaded):
  - Desktop Shelf: `/assets/images/screenshots/screenshot-shelf-desktop.webp`
  - Desktop Reader: `/assets/images/screenshots/screenshot-reader-desktop.webp`
  - Mobile Shelf: `/assets/images/screenshots/screenshot-shelf-mobile.webp`
  - Mobile Reader: `/assets/images/screenshots/screenshot-reader-mobile.webp`