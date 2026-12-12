# Dinghe Jewelry

The independent wholesale edition of the [Dinghe storefront](https://github.com/RichardHou-01/dinghe-jewelry/tree/4534ee912336acadb74a127a66307d9cf4fb74cc). This is a static, English-language site with self-hosted fonts and media. It needs no build step or server-side dependencies.

## Buyer experience

- Three collection covers with responsive art direction, animated highlights, pause and swipe controls, and reduced motion support.
- Eighteen searchable profiles with three photographs each. A buyer can save styles, select variants, magnify photographs and copy a direct link such as `#style-lionhead-xl`.
- The inquiry list combines matching variants and supports an email draft, clipboard copy and CSV export. Saved styles and selected product variants stay in the current browser. A buyer must send the draft from their own email app.
- A [three-page wholesale catalog](assets/Dinghe-Wholesale.pdf) and [15-second film](assets/video/light-and-form.mp4). The workshop turntable uses a prerendered optical simulation that can be scrubbed by touch, mouse or keyboard.

## Maintenance

Serve this directory at the root or under a project path. GitHub Pages can serve the root of the main branch. Run `node verify.mjs` to validate the catalog and asset references.

Edit `catalog.js` for the assortment and `index.html` for contact details. The downloadable PDF has its own email links. Update those links if the trade address changes. The site has no order-processing service, tracking scripts or payment collection.

## Assets

The collection covers are AI-assisted campaign compositions based on the original jewelry photographs. Refer to the product galleries for the individual styles. The film combines a custom ray-traced stone and original instrumental score with material from the original Lionhead XL clip. The optical renderer and sound synthesis source are in `production/`. Cormorant Garamond and DM Sans are distributed with their SIL Open Font Licenses in `assets/fonts/`.
