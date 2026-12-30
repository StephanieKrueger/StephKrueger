# Steph Krueger Creative

An interactive, responsive portfolio for Steph Krueger Creative.

## Preview

Serve this directory with any static web server. For example, run `python -m http.server 8765` and open `http://localhost:8765`.

Use the start button, mouse wheel, arrow keys, touch swipes, or the on-screen arrows to explore the meadow. Project links open the corresponding detail pages. The sound control enables optional meadow audio.

## Content and assets

The reference’s WebGPU scene is bundled from the public `_astro` runtime under `assets/reference/runtime`. It provides the animated 3D flowers, meadow, lighting, and cinematic introduction. Browsers without a WebGPU adapter use the 2D fallback in `meadow.js`. The scene bundle and embedded fonts can be rebuilt with `node tools/build-reference.cjs`.

The meadow uses the scene's procedural flowers. The separate Blender peony files remain in the project for future use and are not loaded by the portfolio.

Project content is configured in `portfolio-projects.js`, with artwork under `assets/steph-projects`. These nine projects were imported from Steph's portfolio ZIP. To repeat the import, run `python tools/import-portfolio.py path/to/StephKrueger-main.zip`. The importer reads the project copy and images without running the ZIP's scripts. The reference runtime and fonts remain under `assets/reference`. Confirm permission to publish those resources.

The contact action copies `hello@stephkrueger.com`, the address in the imported portfolio. Update the `email` value in `contact()` in `script.js` if needed.
