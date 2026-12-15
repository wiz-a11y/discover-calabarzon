export interface Festival {
  id: string
  name: string
  provinceId: string
  town?: string
  when: string
  description: string
  fact: string
}

export const festivals: Festival[] = [
  {
    id: 'pahiyas',
    name: 'Pahiyas Festival',
    provinceId: 'quezon',
    town: 'Lucban',
    when: 'May 15',
    description:
      'Households in Lucban decorate their façades with kiping, colorful rice wafers, along with fruits, vegetables, and handicrafts, giving thanks for a good harvest.',
    fact: 'It honors San Isidro Labrador, the patron saint of farmers.',
  },
  {
    id: 'anilag',
    name: 'Anilag Festival',
    provinceId: 'laguna',
    when: 'Annual',
    description:
      'A festival of Laguna that celebrates the province\u2019s culture, history, and local products through street performances and community events.',
    fact: 'Like many provincial festivals, it pairs street performances with a showcase of local products.',
  },
  {
    id: 'parada-lechon',
    name: 'Parada ng Lechon',
    provinceId: 'batangas',
    town: 'Balayan',
    when: 'June 24',
    description:
      'Whole roasted pigs, dressed in costumes, are paraded through the streets as part of the feast of St. John the Baptist.',
    fact: 'Onlookers douse one another with water during the celebration, a custom linked to the saint\u2019s role as the baptizer.',
  },
  {
    id: 'higantes',
    name: 'Higantes Festival',
    provinceId: 'rizal',
    town: 'Angono',
    when: 'November',
    description:
      'Giant papier-m\u00e2ch\u00e9 figures, several times taller than the people carrying them, dance through the streets of Angono around the feast of San Clemente.',
    fact: 'Angono is widely called the Art Capital of the Philippines.',
  },
  {
    id: 'regada',
    name: 'Regada Festival',
    provinceId: 'cavite',
    when: 'Annual',
    description:
      'A water-splashing celebration in Cavite. The name comes from the Spanish word for watering.',
    fact: 'Water-splashing is a feature of several fiestas in Southern Luzon, including the Parada ng Lechon in Batangas.',
  },
]

export interface CultureTopic {
  id: string
  title: string
  text: string
}

export const cultureTopics: CultureTopic[] = [
  {
    id: 'architecture',
    title: 'Traditional architecture',
    text: 'Stone ancestral houses and Spanish-era churches, especially in Taal, Batangas, still line the streets of heritage towns.',
  },
  {
    id: 'craft',
    title: 'Local craftsmanship',
    text: 'Paete in Laguna is known for woodcarving, Lumban for embroidery, and Taal for its balisong knives.',
  },
  {
    id: 'clothing',
    title: 'Traditional clothing',
    text: 'The barong Tagalog and the baro\u2019t saya, often with fine local embroidery, are worn for fiestas and formal occasions.',
  },
  {
    id: 'dance',
    title: 'Local dances',
    text: 'Fiestas feature street dancing in which whole communities perform in costume.',
  },
  {
    id: 'music',
    title: 'Traditional music',
    text: 'String ensembles called rondallas and brass bands accompany processions and fiestas across the region.',
  },
  {
    id: 'religion',
    title: 'Religious celebrations',
    text: 'Pilgrims come to Antipolo, Rizal, every year, while Holy Week and patron saint feasts shape the calendar in every town.',
  },
  {
    id: 'community',
    title: 'Community traditions',
    text: 'Neighbors cook, decorate, and open their homes during fiestas, and visitors are expected to eat.',
  },
  {
    id: 'livelihood',
    title: 'Local livelihoods',
    text: 'Fishing along the coasts, farming and coconut in the lowlands, and coffee growing in Batangas support many families.',
  },
]
