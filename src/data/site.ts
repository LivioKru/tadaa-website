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
    'Professionelle Websites für Selbstständige und kleine Betriebe in der Schweiz. Onepager ab CHF 499 zum Fixpreis, ohne Offerten-Pingpong und ohne Meeting-Marathon.',
  locale: 'de-CH',
  email: 'tadaa.webdesign@gmail.com',
  phone: PLACEHOLDER('Telefonnummer'),
  company: {
    legalName: PLACEHOLDER('Rechtsform und Firmenname, z. B. Einzelunternehmen / GmbH'),
    street: PLACEHOLDER('Strasse und Nr.'),
    city: PLACEHOLDER('PLZ und Ort'),
    uid: PLACEHOLDER('UID-Nummer / Handelsregister, falls vorhanden'),
    // Person name: legally required only in the Impressum (identity of the provider, UWG Art. 3
    // Abs. 1 lit. s). Shown nowhere else on the website. With a GmbH it can be set to null.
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
