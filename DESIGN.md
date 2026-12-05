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
The application supports a default signature theme (**Serene Mist**) plus 6 in-app reading themes. Theme state is controlled via `<html data-theme="...">` and persisted in `localStorage`.

### Signature Default: `serene-mist`
- Background: Soft off-white base with gentle gradient mist (`#FAFBFD` base, washes of `#B9D8FF`, `#D8C5FF`, `#D8F8E7`)
- Surface / Cards: `#FFFFFF` / `#F0F3F8`
- Primary Text / Headings: `#1B2430` (Deep mountain indigo)
- Muted Text: `#5A677A`
- Border Subtle: `#DCE3ED`
- Accent / TTS Highlight: `#F5B842` (Logo warm amber) with deep ink text
- Button Primary: `#243356` with `#FFFFFF` text

### In-App Reader Themes:
- `paper`: `#FAF8F5` background, `#231F20` ink, `#EBE5DD` borders.
- `oled-dark`: `#000000` background, `#121212` surface, `#E0E0E0` text, `#262626` borders.
- `cupertino-light`: `#F2F2F7` background, `#FFFFFF` cards, `#1C1C1E` text, `#D1D1D6` borders.
- `cupertino-dark`: `#1C1C1E` background, `#2C2C2E` cards, `#F2F2F7` text, `#3A3A3C` borders.
- `gruvbox-light`: `#FBF1C7` background, `#EBDBB2` surface, `#3C3836` text, `#D5C4A1` borders.
- `gruvbox-dark`: `#282828` background, `#3C3836` surface, `#EBDBB2` text, `#504945` borders.

---

## 3. Typography Scale & Fonts
All fonts are strictly self-hosted `.woff2` files located in `/assets/fonts/`:
- **Literata:** Primary editorial serif for reading views, headings, and mini-reader text.
- **Inter:** Primary clean sans-serif for UI chrome, navigation, tables, and buttons.
- **Atkinson Hyperlegible:** Accessible legibility font for high-contrast reading.
- Font switching applies to reading canvases via `data-font="literata | inter | atkinson"`.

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