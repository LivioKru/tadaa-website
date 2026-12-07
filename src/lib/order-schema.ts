/**
 * Order request schema – shared by the browser (step validation) and the
 * server (/api/anfrage). One schema, one set of error messages.
 */
import { z } from 'zod';

export const BRANCHEN = [
  'Barbershop / Coiffeur',
  'Kosmetik / Beauty',
  'Handwerk / Bau',
  'Autodetailing / Garage',
  'Reinigung',
  'Fitness / Personal Training',
  'Restaurant / Café',
  'Gesundheit / Therapie',
  'Kreativ / Freelance',
  'Beratung / Dienstleistung',
  'Andere',
] as const;

export const INHALTE = [
  { id: 'angebot', label: 'Angebot / Leistungen' },
  { id: 'preise', label: 'Preise' },
  { id: 'ueber', label: 'Über uns / Team' },
  { id: 'galerie', label: 'Galerie / Referenzen' },
  { id: 'oeffnungszeiten', label: 'Öffnungszeiten' },
  { id: 'kontakt', label: 'Kontakt & Anfahrt' },
  { id: 'buchung', label: 'Link zur Online-Buchung' },
  { id: 'faq', label: 'Häufige Fragen' },
  { id: 'jobs', label: 'Jobs' },
] as const;

export const STILE = [
  { id: 'ruhig', label: 'Ruhig & elegant' },
  { id: 'mutig', label: 'Mutig & laut' },
  { id: 'warm', label: 'Warm & persönlich' },
  { id: 'clean', label: 'Modern & reduziert' },
  { id: 'verspielt', label: 'Verspielt & bunt' },
  { id: 'edel', label: 'Edel & dunkel' },
] as const;

const optionalText = (max: number) =>
  z.string().trim().max(max, `Bitte höchstens ${max} Zeichen.`).optional().or(z.literal('').transform(() => undefined));

export const orderSchema = z.object({
  paket: z.enum(['one', 'plus'], { error: 'Bitte wähle ein Paket.' }),

  firma: z.string({ error: 'Wie heisst dein Unternehmen?' }).trim().min(2, 'Wie heisst dein Unternehmen?').max(120, 'Bitte höchstens 120 Zeichen.'),
  branche: z.enum(BRANCHEN, { error: 'Bitte wähle eine Branche.' }),
  brancheAndere: optionalText(80),
  website: optionalText(200).refine(
    (v) => !v || /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(v),
    'Das sieht nicht nach einer Web-Adresse aus, z. B. www.dein-business.ch',
  ),
  beschreibung: z
    .string({ error: 'Erzähl uns kurz, was du machst.' })
    .trim()
    .min(30, 'Erzähl uns noch etwas mehr, mindestens 30 Zeichen. Zwei, drei Sätze reichen.')
    .max(2000, 'Bitte höchstens 2000 Zeichen.'),

  inhalte: z
    .array(z.enum(INHALTE.map((i) => i.id) as [string, ...string[]]), { error: 'Wähle mindestens einen Inhalt aus.' })
    .min(1, 'Wähle mindestens einen Inhalt aus.'),
  inhalteNotiz: optionalText(1500),

  stil: z.array(z.enum(STILE.map((s) => s.id) as [string, ...string[]])).max(3, 'Wähle höchstens drei Stimmungen.').default([]),
  farben: optionalText(300),
  vorbilder: optionalText(500),
  logo: z.enum(['ja', 'nein'], { error: 'Hast du schon ein Logo?' }),
  bilder: z.enum(['ja', 'teilweise', 'nein'], { error: 'Hast du eigene Fotos?' }),

  name: z.string({ error: 'Wie dürfen wir dich ansprechen?' }).trim().min(2, 'Wie dürfen wir dich ansprechen?').max(120, 'Bitte höchstens 120 Zeichen.'),
  email: z.string({ error: 'Bitte gib deine E-Mail-Adresse ein.' }).trim().max(200).pipe(z.email('Bitte gib eine gültige E-Mail-Adresse ein, z. B. name@beispiel.ch')),
  telefon: optionalText(40).refine((v) => !v || /^[+\d][\d\s()/-]{6,}$/.test(v), 'Bitte gib eine gültige Telefonnummer ein, z. B. 079 123 45 67'),
  domain: z.enum(['habe', 'brauche', 'unsicher'], { error: 'Bitte wähle eine Option zur Domain.' }),
  domainName: optionalText(120),
  care: z.enum(['ja', 'nein', 'spaeter'], { error: 'Möchtest du tadaa! care dazu?' }),

  datenschutz: z.literal(true, { error: 'Bitte bestätige die Datenschutzerklärung.' }),
}).refine((v) => v.branche !== 'Andere' || !!v.brancheAndere, {
  path: ['brancheAndere'],
  message: 'Welche Branche? Ein Stichwort reicht.',
  // run even while other fields are still invalid, so step 2 can show it right away
  when: () => true,
});

export type OrderInput = z.input<typeof orderSchema>;
export type Order = z.output<typeof orderSchema>;

/**
 * Which fields belong to which form step. The client validates the full schema
 * and shows only the issues of the current step.
 */
export const STEP_FIELDS = [
  ['paket'],
  ['firma', 'branche', 'brancheAndere', 'website', 'beschreibung'],
  ['inhalte', 'inhalteNotiz'],
  ['stil', 'farben', 'vorbilder', 'logo', 'bilder'],
  ['name', 'email', 'telefon', 'domain', 'domainName', 'care'],
  ['datenschutz'],
] as const satisfies readonly (readonly (keyof Order)[])[];

/** Convert FormData (urlencoded or multipart) into the shape the schema expects. */
type FormLike = { keys(): IterableIterator<string>; getAll(name: string): (string | File)[] } | URLSearchParams;

export function formDataToInput(fd: FormLike): Record<string, unknown> {
  const arrays = new Set(['inhalte', 'stil']);
  const out: Record<string, unknown> = {};
  for (const key of new Set(fd.keys())) {
    const values = (fd.getAll(key) as (string | File)[]).map((v) => (typeof v === 'string' ? v : ''));
    out[key] = arrays.has(key) ? values : values[0];
  }
  for (const a of arrays) out[a] ??= [];
  out.datenschutz = out.datenschutz === 'on' || out.datenschutz === 'true' || out.datenschutz === true;
  return out;
}

/** Flatten zod issues to { field: firstMessage }. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    map[key] ??= issue.message;
  }
  return map;
}
