// Style numbers and dimensions follow the original trade catalog. Model images are styling references.
const CATALOG = [
  {
    "id": "tennis-chain-4",
    "name": "Tennis Chain 4",
    "cat": "tennis",
    "spec": "4 mm tennis chain",
    "sizes": [
      "16\"",
      "18\"",
      "20\"",
      "22\""
    ],
    "colors": [
      "Silver",
      "Gold"
    ],
    "desc": "Round 4 mm cubic zirconia stones sit in a single, even row. The line stays the same width from the clasp to the center of the necklace.",
    "photos": [
      3,
      1,
      2
    ],
    "stone": "Cubic zirconia",
    "model": "assets/editorial/tailoring.webp",
    "modelFinish": "Silver"
  },
  {
    "id": "bubble-king-22",
    "name": "Bubble King 22",
    "cat": "chains",
    "spec": "22 mm bubble Cuban",
    "sizes": [
      "18\"",
      "20\"",
      "22\"",
      "24\""
    ],
    "colors": [
      "Silver",
      "Gold",
      "Rose"
    ],
    "desc": "Closely interlocked, rounded links with a dense face of hand-set cubic zirconia. The broadest silhouette in the Cuban collection.",
    "photos": [
      1,
      2,
      3
    ],
    "stone": "Cubic zirconia",
    "model": "assets/on-model/bubble-king-22.webp",
    "modelFinish": "Gold"
  },
  {
    "id": "lionhead-xl",
    "name": "Lionhead XL",
    "cat": "pendants",
    "spec": "Sculpted lion pendant",
    "sizes": [
      "Pendant only",
      "With 20\" chain",
      "With 24\" chain"
    ],
    "colors": [
      "Silver",
      "Gold",
      "Rose"
    ],
    "desc": "A sculpted mane, an oversized bail and individually set stones bring out the relief of the lion’s face.",
    "photos": [
      2,
      3,
      1
    ],
    "stone": "Cubic zirconia",
    "model": "assets/on-model/lionhead-xl.webp",
    "modelFinish": "Silver"
  },
  {
    "id": "core-cuban-14",
    "name": "Core Cuban 14",
    "cat": "chains",
    "spec": "14 mm diamond-cut Cuban",
    "sizes": [
      "18\"",
      "20\"",
      "22\"",
      "24\""
    ],
    "colors": [
      "Silver",
      "Gold",
      "Rose"
    ],
    "desc": "Beveled edges catch the light along a compact 14 mm link. A mid-width option for a layered range.",
    "photos": [
      3,
      1,
      2
    ],
    "stone": "Cubic zirconia",
    "model": "assets/on-model/core-cuban-14.webp",
    "modelFinish": "Silver"
  },
  {
    "id": "tennis-classic",
    "name": "Tennis Classic",
    "cat": "tennis",
    "spec": "3 mm tennis bracelet",
    "sizes": [
      "7\"",
      "8\"",
      "9\""
    ],
    "colors": [
      "Silver",
      "Gold"
    ],
    "desc": "A continuous row of cubic zirconia on a flexible bracelet with a double-lock box clasp.",
    "photos": [
      3,
      1,
      2
    ],
    "stone": "Cubic zirconia",
    "model": "assets/editorial/wrist.webp",
    "modelFinish": "Silver"
  },
  {
    "id": "dragon",
    "name": "Dragon",
    "cat": "pendants",
    "spec": "Coiled dragon pendant",
    "sizes": [
      "Pendant only",
      "With 20\" chain",
      "With 24\" chain"
    ],
    "colors": [
      "Silver",
      "Gold"
    ],
    "desc": "A coiled dragon pendant with colored accents. Specify a pendant on its own or a set with a chain.",
    "photos": [
      3,
      2,
      1
    ],
    "stone": "Cubic zirconia",
    "model": "assets/on-model/dragon.webp",
    "modelFinish": "Gold"
  },
  {
    "id": "fade-tennis",
    "name": "Fade Tennis",
    "cat": "tennis",
    "spec": "3–5 mm graduated tennis",
    "sizes": [
      "16\"",
      "18\"",
      "20\"",
      "22\""
    ],
    "colors": [
      "Silver",
      "Gold"
    ],
    "desc": "The stones graduate from 3 to 5 mm, bringing the largest facets to the center of the neckline.",
    "photos": [
      2,
      3,
      1
    ],
    "stone": "Cubic zirconia",
    "model": "assets/on-model/fade-tennis.webp",
    "modelFinish": "Silver"
  },
  {
    "id": "quad-ice-20",
    "name": "Quad Ice 20",
    "cat": "chains",
    "spec": "20 mm four-row Cuban",
    "sizes": [
      "18\"",
      "20\"",
      "22\"",
      "24\""
    ],
    "colors": [
      "Silver",
      "Gold",
      "Rose"
    ],
    "desc": "Four rows of brilliant-cut stones run across each squared link. A broad profile that sits flat at the collar.",
    "photos": [
      3,
      1,
      2
    ],
    "stone": "Cubic zirconia",
    "model": "assets/on-model/quad-ice-20.webp",
    "modelFinish": "Silver"
  },
  {
    "id": "clover-tennis",
    "name": "Clover Tennis",
    "cat": "tennis",
    "spec": "Clover tennis bracelet",
    "sizes": [
      "7\"",
      "8\""
    ],
    "colors": [
      "Silver",
      "Gold"
    ],
    "desc": "Enamel clovers interrupt a fine line of cubic zirconia. Choose a bracelet length for your assortment.",
    "photos": [
      1,
      2,
      3
    ],
    "stone": "Cubic zirconia",
    "model": "assets/on-model/clover-tennis.webp",
    "modelFinish": "Silver"
  },
  {
    "id": "starlite-tennis",
    "name": "Starlite Tennis",
    "cat": "tennis",
    "spec": "6 mm star tennis",
    "sizes": [
      "16\"",
      "18\"",
      "20\""
    ],
    "colors": [
      "Silver",
      "Gold"
    ],
    "desc": "Star-shaped settings alternate along this tennis chain, creating a pointed silhouette.",
    "photos": [
      1,
      2,
      3
    ],
    "stone": "Cubic zirconia",
    "model": "assets/on-model/starlite-tennis.webp",
    "modelFinish": "Gold"
  },
  {
    "id": "lionhead-mini",
    "name": "Lionhead Mini",
    "cat": "pendants",
    "spec": "Small lion pendant",
    "sizes": [
      "Pendant only",
      "With 20\" chain",
      "With 24\" chain"
    ],
    "colors": [
      "Silver",
      "Gold"
    ],
    "desc": "A compact interpretation of the Lionhead, with hand-set stones following the curves of the mane.",
    "photos": [
      2,
      3,
      1
    ],
    "stone": "Cubic zirconia",
    "model": "assets/on-model/lionhead-mini.webp",
    "modelFinish": "Gold"
  },
  {
    "id": "double-frost-10",
    "name": "Double Frost 10",
    "cat": "chains",
    "spec": "10 mm double-row bubble",
    "sizes": [
      "18\"",
      "20\"",
      "22\"",
      "24\""
    ],
    "colors": [
      "Silver",
      "Gold",
      "Rose"
    ],
    "desc": "Two rows of stones trace the curve of each rounded link. A narrower take on the bubble Cuban.",
    "photos": [
      2,
      1,
      3
    ],
    "stone": "Cubic zirconia",
    "model": "assets/on-model/double-frost-10.webp",
    "modelFinish": "Gold"
  },
  {
    "id": "moissanite-icon",
    "name": "Moissanite Icon",
    "cat": "pendants",
    "spec": "Moissanite portrait",
    "sizes": [
      "Pendant only",
      "With 20\" chain",
      "With 24\" chain"
    ],
    "colors": [
      "Silver",
      "Gold"
    ],
    "desc": "A sculpted portrait set with moissanite over plated brass. The oversized bail carries the pavé pattern into the chain.",
    "photos": [
      2,
      3,
      1
    ],
    "stone": "Moissanite",
    "model": "assets/on-model/moissanite-icon.webp",
    "modelFinish": "Silver"
  },
  {
    "id": "t-square-20",
    "name": "T-Square 20",
    "cat": "chains",
    "spec": "20 mm T-square link",
    "sizes": [
      "18\"",
      "20\"",
      "22\"",
      "24\""
    ],
    "colors": [
      "Silver",
      "Gold",
      "Rose"
    ],
    "desc": "A squared T-link with flush-set stones and a broad, geometric profile.",
    "photos": [
      3,
      1,
      2
    ],
    "stone": "Cubic zirconia",
    "model": "assets/on-model/t-square-20.webp",
    "modelFinish": "Silver"
  },
  {
    "id": "jet-set",
    "name": "Jet Set",
    "cat": "pendants",
    "spec": "Pavé plane on tennis chain",
    "sizes": [
      "18\"",
      "20\"",
      "22\""
    ],
    "colors": [
      "Silver",
      "Gold"
    ],
    "desc": "Pavé plane motifs spaced along a fine tennis chain, available in three lengths.",
    "photos": [
      3,
      2,
      1
    ],
    "stone": "Cubic zirconia",
    "model": "assets/on-model/jet-set.webp",
    "modelFinish": "Gold"
  },
  {
    "id": "diamond-cut-12",
    "name": "Diamond Cut 12",
    "cat": "chains",
    "spec": "12 mm diamond-cut Cuban",
    "sizes": [
      "18\"",
      "20\"",
      "22\"",
      "24\""
    ],
    "colors": [
      "Silver",
      "Gold",
      "Rose"
    ],
    "desc": "Mirrored facets and close prong work give this slimmer Cuban a crisp edge.",
    "photos": [
      1,
      2,
      3
    ],
    "stone": "Cubic zirconia",
    "model": "assets/on-model/diamond-cut-12.webp",
    "modelFinish": "Gold"
  },
  {
    "id": "heartline",
    "name": "Heartline",
    "cat": "tennis",
    "spec": "3–7 mm heart tennis",
    "sizes": [
      "16\"",
      "18\"",
      "20\""
    ],
    "colors": [
      "Silver",
      "Rose"
    ],
    "desc": "A graduation of heart-shaped links with continuous stone coverage, from 3 to 7 mm.",
    "photos": [
      2,
      3,
      1
    ],
    "stone": "Cubic zirconia",
    "model": "assets/on-model/heartline.webp",
    "modelFinish": "Silver"
  },
  {
    "id": "portrait",
    "name": "Portrait",
    "cat": "pendants",
    "spec": "Full pavé portrait",
    "sizes": [
      "Pendant only",
      "With 20\" chain",
      "With 24\" chain"
    ],
    "colors": [
      "Silver",
      "Gold"
    ],
    "desc": "A fully pavé portrait with a stone-set bail and fine detailing around the face.",
    "photos": [
      1,
      3,
      2
    ],
    "stone": "Cubic zirconia",
    "model": "assets/on-model/portrait.webp",
    "modelFinish": "Silver"
  }
];
