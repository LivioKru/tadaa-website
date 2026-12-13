/**
 * Packages & prices – fixed by the business. Do not change without approval.
 * The order form, pricing table, cost calculator and structured data all read from here.
 */
export type PackageId = 'one' | 'plus';

export interface Package {
  id: PackageId;
  name: string;
  price: number;
  tagline: string;
  forWhom: string;
  features: string[];
}

export const packages: Record<PackageId, Package> = {
  one: {
    id: 'one',
    name: 'tadaa! one',
    price: 999,
    tagline: 'Der Onepager',
    forWhom: 'Für alle, die schnell und sauber online sein wollen: alles Wichtige auf einer Seite.',
    features: [
      'Professioneller Onepager',
      'Bis zu 6 Inhaltssektionen',
      'Individuell abgestimmtes Design',
      'Perfekt auf Handy, Tablet und Computer',
      'Unterstützung bei den Texten',
      'Kontaktformular',
      'Grundlegende Google-Optimierung (SEO)',
      'Eine Korrekturrunde',
      'Veröffentlichung der Website',
    ],
  },
  plus: {
    id: 'plus',
    name: 'tadaa! plus',
    price: 1490,
    tagline: 'Die Website mit Unterseiten',
    forWhom: 'Für Betriebe mit mehr zu erzählen: mehrere Angebote, Team, Galerie, Preise.',
    features: [
      'Alles aus tadaa! one',
      'Bis zu 5 Inhaltsseiten',
      'Mehr Platz für Inhalte',
      'Individuell gestaltete Unterseiten',
      'Erweiterte Google-Optimierung (SEO)',
      'Zwei Korrekturrunden',
    ],
  },
};

/** Side-by-side comparison rows for the pricing table. */
export const comparison: { label: string; one: string | boolean; plus: string | boolean }[] = [
  { label: 'Umfang', one: 'Onepager mit bis zu 6 Sektionen', plus: 'Bis zu 5 Inhaltsseiten' },
  { label: 'Design', one: 'Individuell abgestimmt', plus: 'Individuell, inkl. eigener Unterseiten' },
  { label: 'Handy, Tablet, Computer', one: true, plus: true },
  { label: 'Hilfe bei den Texten', one: true, plus: 'Ja, für mehr Inhalt' },
  { label: 'Kontaktformular', one: true, plus: true },
  { label: 'Google-Optimierung (SEO)', one: 'Grundlagen', plus: 'Erweiterte Grundlagen' },
  { label: 'Korrekturrunden', one: '1', plus: '2' },
  { label: 'Veröffentlichung', one: true, plus: true },
];

export const care = {
  id: 'care',
  name: 'tadaa! care',
  price: 29,
  interval: 'Monat',
  features: [
    { icon: 'server', label: 'Hosting', text: 'Deine Website läuft auf schnellen Servern.' },
    { icon: 'lock', label: 'SSL-Zertifikat', text: 'Das Schloss im Browser. Sicher verschlüsselt.' },
    { icon: 'backup', label: 'Regelmässige Backups', text: 'Falls doch mal etwas schiefgeht.' },
    { icon: 'wrench', label: 'Technische Wartung', text: 'Updates und Technik halten wir aktuell.' },
    { icon: 'chat', label: 'Technischer Support', text: 'Du schreibst uns, ein Mensch antwortet.' },
    { icon: 'pulse', label: 'Verfügbarkeits­überwachung', text: 'Wir merken es, wenn deine Seite nicht erreichbar ist.' },
  ],
  notIncluded: 'Inhaltliche Änderungen wie neue Texte, Bilder oder Seiten sind nicht im Abo enthalten. Die machen wir gern auf Anfrage, mit Preis vorab.',
} as const;

export const chf = (n: number) => `CHF ${n.toLocaleString('de-CH').replace(/['\u2019]/g, '’')}`;
