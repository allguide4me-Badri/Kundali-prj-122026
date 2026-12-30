# Grahaved

Domain: **grahaved.com**. Display name: **Grahaved**.

Brand line: **Vedic wisdom. A clearer view of your sky.**

The emblem combines a planetary orbit suggesting G, a central sun and a four-point star. The wordmark is set separately as real text for accessibility and legibility. The dashboard retains its existing cream, forest-green and antique-gold palette.

## Assets

- `frontend/public/brand/grahaved-mark.png`: generated transparent 1254 × 1254 logo symbol; used by the shared `Brand` component in the sidebar, mobile header and print footer.
- `frontend/public/icon.svg`: simplified vector companion for browser tabs; deliberately uses fewer details at small sizes.
- `frontend/app/opengraph-image.tsx`: 1200 × 630 social preview with the emblem, brand name, brand line and domain. The Next.js renderer produces the PNG at `/opengraph-image`.
- `frontend/components/brand.tsx` and `frontend/app/brand.css`: shared logo lockup and responsive styles.

Colors: forest green `#234c3e`, antique gold `#c8ac7b`, cream `#f7f7f2`. On dark backgrounds, place the green emblem on its cream tile. Preserve the transparent source and avoid stretching or cropping the mark.

Metadata points to `https://grahaved.com`; DNS, hosting and TLS deployment are a separate step. Local development remains at `http://127.0.0.1:3000`.

## Logo generation record

Method: built-in `image_gen` tool, transparent-background output. The original generated file was copied into the project without overwriting the source. The favicon is a separately authored simplified vector companion.

Prompt:

> Use case: logo-brand. Create a premium, extremely simple flat vector-style logomark for Grahaved, a Vedic astrology birth-chart application at grahaved.com. Symbol only, NO TEXT, NO LETTERING. A single elegantly geometric circular planetary orbit suggesting the letter G, with a small four-point star at the upper right and a small central sun. Forest green #234c3e with restrained antique gold #c8ac7b accent. Clean consistent bold line weight, recognizable at favicon size, generously centered with comfortable margins. Transparent background, no mockup, no shadows, no gradients, no textures, no ornate mandalas, no extra objects. Deliver one isolated square logo symbol.
