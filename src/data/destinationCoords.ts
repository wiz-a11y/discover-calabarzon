// Map positions for the destinations on the province pages (key = `${province}/${photo file name}`).
// precision: 'site' = the place itself has published coordinates; 'town' = the centre of the municipality it belongs to (no verified site coordinates
// were found, so the marker is NOT shown as exact); 'area' = an approximate point for a stretch of coast/offshore feature.
// Sources: Wikipedia and Wikimedia Commons infoboxes, PhilAtlas (municipal centres), Wikivoyage, waypoints.ph, OpenStreetMap wiki.
export type Precision = 'site' | 'town' | 'area'
export type Coord = { lat: number; lon: number; precision: Precision; note: string }
export const destCoords: Record<string, Coord> = {
  'cavite/dest-1': { lat: 14.4447, lon: 120.9067, precision: 'site', note: 'Aguinaldo Shrine, Kawit (14°26′41″N 120°54′24″E)' },
  'cavite/dest-2': { lat: 14.4297, lon: 120.9367, precision: 'town', note: 'Centre of Imus (Heritage Park position not verified)' },
  'cavite/dest-3': { lat: 14.38556, lon: 120.57306, precision: 'site', note: 'Corregidor Island, Manila Bay' },
  'cavite/dest-4': { lat: 14.1, lon: 120.93, precision: 'town', note: 'Centre of Tagaytay City (the ridge runs along its length)' },
  'laguna/dest-1': { lat: 14.2626, lon: 121.5, precision: 'site', note: 'Pagsanjan Falls, Cavinti (14°15′45″N 121°29′60″E)' },
  'laguna/dest-2': { lat: 14.07, lon: 121.326, precision: 'town', note: 'Centre of San Pablo City (the seven lakes lie around it)' },
  'laguna/dest-3': { lat: 14.1667, lon: 121.2167, precision: 'town', note: 'Centre of Los Baños (resorts are on the slopes of Mount Makiling)' },
  'laguna/dest-4': { lat: 14.185, lon: 121.5094, precision: 'town', note: 'Centre of Luisiana (falls position not verified)' },
  'batangas/dest-1': { lat: 14.01, lon: 120.9975, precision: 'site', note: 'Taal Volcano Island (14°00′36″N 120°59′51″E)' },
  'batangas/dest-2': { lat: 13.72, lon: 120.9, precision: 'town', note: 'Centre of Mabini (Anilao is a barangay on its coast)' },
  'batangas/dest-3': { lat: 13.797, lon: 121.4053, precision: 'area', note: 'Laiya, San Juan (approximate point on the Laiya road)' },
  'batangas/dest-4': { lat: 13.5497, lon: 121.0708, precision: 'site', note: 'Verde Island, Verde Island Passage' },
  'rizal/dest-1': { lat: 14.605, lon: 121.3386, precision: 'site', note: 'Masungi Georeserve, Baras (14°36′18″N 121°20′19″E)' },
  'rizal/dest-2': { lat: 14.5842, lon: 121.1763, precision: 'town', note: 'Centre of Antipolo (museum position not verified)' },
  'rizal/dest-3': { lat: 14.5842, lon: 121.1763, precision: 'town', note: 'Centre of Antipolo (falls position not verified)' },
  'rizal/dest-4': { lat: 14.6039, lon: 121.4293, precision: 'area', note: 'Barangay Daraitan, Tanay (the mountain rises beside it)' },
  'quezon/dest-1': { lat: 13.9226, lon: 121.8116, precision: 'area', note: 'Padre Burgos town centre (the island lies offshore in Tayabas Bay)' },
  'quezon/dest-2': { lat: 14.1133, lon: 121.5569, precision: 'town', note: 'Centre of Lucban (shrine position not verified)' },
  'quezon/dest-3': { lat: 13.9894, lon: 121.8164, precision: 'site', note: 'Quezon Protected Landscape (13°59′22″N 121°48′59″E)' },
  'quezon/dest-4': { lat: 13.9745, lon: 121.6854, precision: 'town', note: 'Centre of Pagbilao (the mangrove forest is in its Barangay Ibabang Pagsalbangon)' },
}
