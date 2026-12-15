PROVINCE OUTLINES FOR THE 3D MAP

The map needs public/data/calabarzon-provinces.json. It is generated from official boundary data, never drawn by hand:

  node scripts/prepare-map-data.mjs                 # downloads the CALABARZON (Region IV-A) low-resolution boundaries
  node scripts/prepare-map-data.mjs path/to/file    # or use your own GeoJSON / TopoJSON (GADM, PSA, OpenStreetMap exports)

The script prints a report: each outline's area against the published province area, and whether every destination coordinate falls inside
its province. Read it before trusting the map. Items marked CHECK usually mean the file is not the province-level data you expected.

Credit the boundary source on the site (the map shows the "source" text stored in the file).
Terrain: the map extrudes the real outline. Real elevation needs a DEM (for example SRTM); none is used here, so no mountains are drawn.
