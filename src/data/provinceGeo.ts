// Marker position = the geographic point Wikipedia lists for each province (its infobox coordinates, i.e. the province's centre),
// NOT its capital: the five capitals all sit close to Manila Bay and Laguna de Bay, which is what made the markers pile up.
//   Cavite    14°16′N 120°52′E (14.27, 120.87)   Laguna  14°10′N 121°20′E (14.17, 121.33)   Batangas 13°50′N 121°00′E (13.83, 121.00)
//   Rizal     14°40′N 121°15′E (14.67, 121.25)   Quezon  13°56′N 121°37′E (13.93, 121.62)
// Cross-checks: Calabarzon region point 14°00′N 121°30′E (Wikipedia), 14.171°N 121.608°E (OpenStreetMap wiki); BSWM provincial maps' graticules.
// Capitals (for reference, shown as text only): Imus, Santa Cruz, Batangas City, Antipolo, Lucena.
// Area and 2020-census population: Wikipedia's CALABARZON table (PSA). Quezon excludes Lucena City (a separate highly urbanized city).
export type ProvinceGeo = {
  lat: number; lon: number; areaKm2: number; pop2020: number; setting: string; note?: string
  label: [number, number]   // screen-space label offset (px) so the five labels fan out instead of overlapping
}
export const geo: Record<string, ProvinceGeo> = {
  cavite:   { lat: 14.27,   lon: 120.87,   areaKm2: 1526, pop2020: 4344829, label: [-96, -4],
    setting: 'Southern shore of Manila Bay, rising to the Tagaytay ridge above Taal Lake.' },
  laguna:   { lat: 14.17,   lon: 121.33,   areaKm2: 1928, pop2020: 3382193, label: [100, -14],
    setting: 'Wrapped around Laguna de Bay, the largest lake in the Philippines.' },
  batangas: { lat: 13.83,   lon: 121.00,   areaKm2: 3115, pop2020: 2908494, label: [-80, 52],
    setting: 'Facing Batangas Bay and the Verde Island Passage, with Taal Lake and Volcano inland.' },
  rizal:    { lat: 14.67,   lon: 121.25,   areaKm2: 1183, pop2020: 3330143, label: [8, -58],
    setting: 'Hills and Sierra Madre foothills east of Metro Manila, along the lake’s northern shore.' },
  quezon:   { lat: 13.93,   lon: 121.62,    areaKm2: 8744, pop2020: 1950459, label: [96, 46],
    setting: 'A long Pacific-facing coast, Tayabas Bay, the Sierra Madre, and the Polillo Islands.', note: 'Excludes Lucena City' },
}
export const REGION = { lat: 14.174, lon: 121.214 }   // mean of the five points
