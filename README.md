# Steph Krueger Creative

An interactive, responsive portfolio for Steph Krueger Creative.

## Preview

Serve this directory with any static web server. For example, run `python -m http.server 8765` and open `http://localhost:8765`.

Use the start button, mouse wheel, arrow keys, touch swipes, or the on-screen arrows to explore the meadow. Project links open the corresponding detail pages. The sound control enables optional meadow audio.

## Content and assets

The WebGPU scene is bundled from the runtime under `assets/reference/runtime`. It provides the animated 3D flowers, meadow, lighting, and cinematic introduction. Browsers without a WebGPU adapter use the 2D fallback in `meadow.js`.

Each project has a distinct flower in `flower-designs.js`. That file defines the scene geometry, colors, and matching 2D fallback. Add a project slug and a flower design there when adding a project. Append `?renderer=canvas` to the site URL to preview the fallback.

Cormorant Garamond, Pinyon Script, and Jost are bundled locally under `assets/brand-fonts`, with their SIL Open Font Licenses. Interface icons are Lucide SVGs under `assets/lucide`, with the ISC license. Run `npm ci` followed by `npm run build:assets` to rebuild the font, icon, and scene assets.

The meadow uses the scene's procedural flowers. The separate Blender peony files remain in the project for future use and are not loaded by the portfolio.

Project content is configured in `portfolio-projects.js`, with artwork under `assets/steph-projects`. These nine projects were imported from Steph's portfolio ZIP. To repeat the import, run `python tools/import-portfolio.py path/to/StephKrueger-main.zip`. The importer reads the project copy and images without running the ZIP's scripts. Confirm permission to publish the reused scene runtime.

The `#contact` popup submits inquiries to the Formspree endpoint in `index.html`. It also links to the privacy page and `hello@stephkrueger.com` for direct email. Form submissions require a working Formspree account.
