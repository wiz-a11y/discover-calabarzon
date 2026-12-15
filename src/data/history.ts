export interface HistoryEvent {
  id: string
  year: string
  suffix?: string
  era: string
  provinceId: string
  place: string
  title: string
  text: string
  /** Section background color while this entry is in focus */
  tone: string
}

/** Ordered chronologically. Keep facts conservative; verify before adding more. */
export const history: HistoryEvent[] = [
  {
    id: 'copperplate',
    year: '900',
    suffix: 'CE',
    era: 'Early history',
    provinceId: 'laguna',
    place: 'Lumban, Laguna',
    title: 'The Laguna Copperplate Inscription',
    text: 'Found in 1989 in Lumban, a copperplate inscription dated to the year 900 CE records the settling of a debt. It is among the earliest known written documents from the Philippines.',
    tone: '#f4e6cf',
  },
  {
    id: 'taal-1754',
    year: '1754',
    era: 'Spanish colonial period',
    provinceId: 'batangas',
    place: 'Taal, Batangas',
    title: 'Taal is rebuilt after the eruption',
    text: 'The 1754 eruption of Taal Volcano destroyed the original lakeshore town. The community was rebuilt farther away, and its Spanish-era church and ancestral houses still shape Taal Heritage Town today.',
    tone: '#f5e1d5',
  },
  {
    id: 'rizal-born',
    year: '1861',
    era: 'Birth of a national hero',
    provinceId: 'laguna',
    place: 'Calamba, Laguna',
    title: 'José Rizal is born in Calamba',
    text: 'The national hero was born on June 19, 1861. The Rizal Shrine, a reconstruction of the family home, now stands in Calamba.',
    tone: '#dfede7',
  },
  {
    id: 'revolution',
    year: '1896',
    era: 'The Philippine Revolution',
    provinceId: 'cavite',
    place: 'Cavite',
    title: 'The Revolution takes root in Cavite',
    text: 'As the Katipunan uprising spread in 1896, Cavite became one of the main centers of the Revolution, with local revolutionary councils and forces holding ground across the province.',
    tone: '#e5ecef',
  },
  {
    id: 'kawit',
    year: '1898',
    era: 'Independence',
    provinceId: 'cavite',
    place: 'Kawit, Cavite',
    title: 'Independence is proclaimed in Kawit',
    text: 'On June 12, 1898, independence was proclaimed from the home of Emilio Aguinaldo in Kawit. The Philippine flag was unfurled and the national anthem was first played. The house is now the Aguinaldo Shrine.',
    tone: '#f6e9d4',
  },
  {
    id: 'rizal-province',
    year: '1901',
    era: 'American colonial period',
    provinceId: 'rizal',
    place: 'Rizal',
    title: 'Rizal Province is created',
    text: 'The province was created in 1901 and named in honor of José Rizal.',
    tone: '#e3ece0',
  },
  {
    id: 'quezon-name',
    year: '1946',
    era: 'The new republic',
    provinceId: 'quezon',
    place: 'Quezon',
    title: 'Tayabas becomes Quezon',
    text: 'The province of Tayabas was renamed Quezon in 1946, in honor of Manuel L. Quezon, the former president of the Commonwealth.',
    tone: '#d9eded',
  },
  {
    id: 'petroglyphs',
    year: '1965',
    era: 'Rediscovering the deep past',
    provinceId: 'rizal',
    place: 'Angono, Rizal',
    title: 'The Angono Petroglyphs are discovered',
    text: 'Ancient figures carved into a rock shelter wall in Angono were discovered in 1965. They are believed to be thousands of years old and are among the oldest known rock art in the country.',
    tone: '#ecedde',
  },
]
