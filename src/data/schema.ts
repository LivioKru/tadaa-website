/** JSON-LD builders (schema.org) shared by the pages. */
import { packages, care } from './packages';
import { faq } from './faq';
import { site } from './site';

const offer = (name: string, price: number, description: string, unit?: string) => ({
  '@type': 'Offer',
  name,
  description,
  price: String(price),
  priceCurrency: 'CHF',
  ...(unit && { priceSpecification: { '@type': 'UnitPriceSpecification', price: String(price), priceCurrency: 'CHF', unitText: unit } }),
});

// Address/contact are added once real company data exists (see src/data/site.ts).
export const organization = (url: string) => ({
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: site.fullName,
  description: site.description,
  url,
  logo: new URL('/icon-512.png', url).toString(),
  image: new URL('/og/tadaa-og.png', url).toString(),
  areaServed: { '@type': 'Country', name: 'Schweiz' },
  knowsLanguage: 'de-CH',
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Website-Pakete',
    itemListElement: [
      offer(packages.one.name, packages.one.price, packages.one.forWhom),
      offer(packages.plus.name, packages.plus.price, packages.plus.forWhom),
      offer(care.name, care.price, 'Hosting, SSL, Backups, Wartung, Support und Überwachung', 'MON'),
    ],
  },
});

export const faqPage = () => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.flatMap((g) => g.items).map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
});
