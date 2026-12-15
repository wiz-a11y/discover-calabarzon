REAL EARTH TEXTURES (needed for the realistic look)

Without these files the globe shows a pale graticule globe with soft procedural clouds, so everything still works.

1. earth-day.jpg      (required for continents and oceans)
   - Equirectangular (2:1) Earth colour map, 2048x1024 (2k) is plenty; 4096x2048 for sharper close-ups (keep under ~1.5 MB)
   - NASA Visible Earth "Blue Marble" (public domain), or Solar System Scope's free Earth day map (credit required)
   - Prime meridian in the centre of the image, north at the top (the standard layout)

2. earth-clouds.jpg   (optional)
   - Grayscale equirectangular cloud map: white clouds on black, 2048x1024 or 1024x512
   - If absent, soft procedural clouds are used

Put both in: public/textures/
Check each license and add the credit to the site's footer/credits.

CLOUD LAYER NOTES
- earth-clouds.jpg is used only as an alpha mask on a separate sphere just above the Earth: white = cloud, black = fully transparent.
- Keep it grayscale and ideally 2048x1024 (4096x2048 max): large textures cost GPU memory.
- Tuning knobs are at the top of src/components/globe/GlobeScene.tsx: CLOUD_OPACITY (density), CLOUD_RADIUS (height above the surface), CLOUD_DRIFT (speed relative to the Earth).
- If clouds look inverted (clear patches instead of cloud), the image is black-on-white: invert it in any image editor.
