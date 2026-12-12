# DINGHE · Built to Shine.

[Showroom](https://richardhou-01.github.io/dinghe-atelier/) · [18 styles on model](https://richardhou-01.github.io/dinghe-atelier/collections.html?view=model) · [Campaign film](https://richardhou-01.github.io/dinghe-atelier/assets/films/campaign.mp4) · [Wholesale catalog](https://richardhou-01.github.io/dinghe-atelier/assets/Dinghe-Wholesale.pdf)

Dinghe Jewelry is a wholesale showroom for tennis chains, bracelets, Cuban links and pendants. Use **Product** and **On model** in Collections to compare catalog photography with AI styling references. Switch the finish to review the corresponding catalog photo or a comparison image. The model caption identifies the finish pictured. Confirm dimensions, finish and stone details with a sample.

## Inquiries

Choose a style, finish, length or pendant configuration, and quantity. Add it to the inquiry list. Matching selections merge. Use **Preview inquiry** to check the complete English message, then **Select all text** for manual copying if clipboard access is limited. The buyer can copy an English request, share it on supported devices or download CSV. The buyer sends the request to **taoj99999** in WeChat. No message is transmitted automatically. Copied style links preserve finish, length or configuration, and the on-model view. The CSV includes links to the selected variants. Saved styles and selected items remain in the current browser. Form drafts use session storage.

## Editing

The GitHub Pages edition serves the repository root. The hosted edition serves `dist/`. Use the directory containing `index.html` as the web root. There are 24 static pages. No package installation is required to serve the site. Run `node verify.mjs` inside the web root and `node --check app.js` to check local references and JavaScript.

- Product data and on-model image mappings live in `catalog.js`. Keep the three original product photos per style and a separate on-model image and thumbnail.
- Edit the contact and shared 1688 URL in `config.js`. The Contact page includes the supplier QR, a copyable search phrase and the full company name for buyers using the 1688 app. Rebuild the site after changing the URL so the QR code and static links stay consistent.
- To repoint the site, install Python packages `pymupdf>=1.24.2` and `reportlab`, then run `python3 production/retarget.py https://your-domain.example/` from the project root. Include the subpath for Pages deployments. This regenerates the HTML, the 1688 QR code, metadata, the sitemap, and all 21 catalog links.
- The opening loop plays silently inline. A lightweight animated version is available if the browser blocks playback. The campaign, vertical edit and archive start when in view. Visitors can turn on sound, scrub and expand each film. Reduced-motion preferences are respected.
- [Graphite, 5 seconds](https://richardhou-01.github.io/dinghe-atelier/assets/films/graphite.mp4) uses a fitted 3D portrait surface, a moving camera and separate ray-traced settings. It also opens the silver Tennis Chain 4 gallery. The other two portrait shots retain their original lighting animation. Run `bash production/renderer/graphite.sh` on Linux with AVX-512, Embree 4, OpenMP, g++ and FFmpeg to regenerate the silent take in `production/renderer/final/`.
- [Happy Wan shot list, reference frames and prompts](production/happy-wan/README.md) support a separate motion pass. Only the optimized assets in `assets/` are needed for playback.

[Happy Wan shot selector](https://richardhou-01.github.io/dinghe-atelier/production/happy-wan/) provides three matching pairs of landscape and portrait first frames. See the shot list for the editing instructions. Use render_web.py to preview replacement clips in the five web edits before publication.
