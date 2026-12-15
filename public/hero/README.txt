Drop your photos here (hero works without them and falls back to the SVG scene).

hero-bg.jpg  (required for the photo hero)
  - Wide landscape, 2400-2800px wide, ~250-400 KB (compress at squoosh.app, quality ~72)
  - Best subject: Taal Volcano and the lake seen from the Tagaytay ridge, bright daytime light
  - Leave the upper-middle area calm (sky) so the title stays readable

hero-fg.png  (optional, transparent PNG, ~2400px wide)
  - A foreground cut-out that sits along the bottom edge: palm fronds, ridge-line trees, or grass
  - Gives the real near/far depth. Cut it out of a second photo, or use a free tropical-foliage PNG

Where to find licensed photos (check each license; credit the photographer):
  - Wikimedia Commons: search "Taal Volcano Tagaytay", "Taal Lake panorama"
  - Unsplash / Pexels: search "Taal Volcano", "Tagaytay", "Batangas landscape"
  - Put the credit text in HERO_CREDIT inside HeroScene.tsx

NOTE: the depth bands reuse hero-bg.jpg (mountain/lake band and near shore scale at different rates on scroll).
Tweak the bands in Home.css (.ph-mid / .ph-near mask percentages) if your photo's horizon sits higher or lower.
