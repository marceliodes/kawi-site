# Agent Instructions & Project Guidelines (`kawi-site`)

## 1. Project Context & Objectives
- Site: Landing and download hub for **Kawi** (`kawi.marcelio.web.id`), an open-source, offline, typography-first e-reader (EPUB/PDF) with local neural TTS (Piper & Kokoro via ONNX Runtime).
- License: AGPLv3.
- Author: Marcelio D. Adivio (`marceliodes`).
- Deployment Target: Cloudflare Pages (multi-page static architecture).

---

## 2. Page Structure & Routes
1. **Homepage (`/`):**
   - Fixed minimal header: Logo, live theme switcher, font switcher, live GitHub stars pill, and quick links (`/download`, `/docs` placeholder, GitHub).
   - Hero Section: Headline ("A modern, offline e-reader built for your daily reading"), tagline, quick primary download CTA, secondary GitHub link.
   - Interactive Mini-Reader: Audio player for Kokoro & Piper (`preload="none"`), real-time sentence highlight synced via `cues.json`, responsive to active theme and font switches.
   - Core Pillars: Dual-engine rendering (MuPDF C/C++), private neural TTS (ONNX Runtime background isolate), local-first library (SQLite/Drift).
   - Visual Showcase: 2-column or tabbed split comparing Shelf views and Reader views across desktop and mobile.
   - Supporter Strip: Subtle Ko-fi / support badge.
   - Footer: License, GitHub repo link, developer portfolio link (`marcelio.web.id`).
2. **Download Hub (`/download`):**
   - Dynamic latest release tag and asset links auto-fetched from `https://api.github.com/repos/marceliodes/kawi/releases/latest`.
   - Direct download matrix: Linux (AppImage & tar.gz), Android (APK arm64-v8a), Windows (Portable .zip).
   - Integrity block: Copyable `sha256sum -c SHA256SUMS` command snippet.
   - Build-from-source summary and link to GitHub repository.

---

## 3. Engineering Constraints & Rules
- **Zero Heavy Runtimes:** Keep markup clean semantic HTML, lightweight scoped CSS custom properties, and minimal vanilla JavaScript.
- **No Cumulative Layout Shift (CLS):** Provide explicit `width` and `height` attributes on all images and media containers.
- **Audio Loading Rule:** Always set `preload="none"` on `<audio>` elements. Never fetch audio buffers before visitor interaction.
- **Flash of Incorrect Theme (FOIT) Prevention:** Theme check on `localStorage` must run synchronously inline in `<head>` before body paint.
- **GitHub API Graceful Fallback:** If GitHub API rate-limiting occurs, fallback to showing `v0.9.0` and hardcoded release URLs without breaking UI.
- **File Integrity:** Do not mutate paths in `/public/assets/`. All asset paths must remain relative or root-relative matching `DESIGN.md`.