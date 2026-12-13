/**
 * Company data.
 * Everything wrapped in PLACEHOLDER(...) is missing and must be replaced
 * before going live. Search the project for "PLATZHALTER" to find all spots.
 */
export const PLACEHOLDER = (label: string) => `[PLATZHALTER: ${label}]`;

export const site = {
  name: 'tadaa!',
  fullName: 'tadaa! webdesign',
  claim: 'Deine Website. Kein Drama.',
  description:
    'Professionelle Websites für Selbstständige und kleine Betriebe in der Schweiz. Onepager ab CHF 999 zum Fixpreis, ohne Offerten-Pingpong und ohne Meeting-Marathon.',
  locale: 'de-CH',
  email: 'hallo@tadaa-webdesign.ch',
  phone: null as string | null, // no public phone number (decided 2026-12-13)
  company: {
    // Einzelunternehmen, not in the commercial register (decided 2026-12-13).
    // Name and address appear ONLY in Impressum and Datenschutz (legally required:
    // UWG Art. 3 Abs. 1 lit. s, DSG Art. 19). Nowhere else on the website.
    legalName: 'tadaa! webdesign',
    legalForm: 'Einzelunternehmen (nicht im Handelsregister eingetragen)',
    street: 'Luzernstrasse 3',
    city: '6102 Malters',
    uid: null as string | null,
    owner: 'Samuel Krummenacher' as string | null,
  },
  social: {
    instagram: null as string | null, // e.g. 'https://instagram.com/…'
    linkedin: null as string | null,
  },
} as const;

export const nav = [
  { href: '/beispiele', label: 'Beispiele' },
  { href: '/preise', label: 'Preise' },
  { href: '/ablauf', label: 'Ablauf' },
  { href: '/fragen', label: 'Fragen' },
] as const;
