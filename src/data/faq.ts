/**
 * FAQ content. Answers marked with "Annahme" in README (section "Inhalte prüfen")
 * reflect process decisions that the business should confirm before launch.
 */
export interface FaqItem { q: string; a: string }
export interface FaqGroup { title: string; items: FaqItem[] }

export const faq: FaqGroup[] = [
  {
    title: 'Preise & Bezahlung',
    items: [
      {
        q: 'Was kostet eine Website bei euch?',
        a: 'tadaa! one, der Onepager, kostet einmalig CHF 999. tadaa! plus mit bis zu fünf Seiten kostet einmalig CHF 1’490. Optional kommt tadaa! care für CHF 29 pro Monat dazu, mit Hosting, Wartung und Support.',
      },
      {
        q: 'Gibt es versteckte Kosten?',
        a: 'Nein. Der Paketpreis ist ein Fixpreis. Separat dazu kommt nur die Domain (also deine Adresse wie www.dein-name.ch). Deren Kosten weisen wir dir transparent aus, bevor etwas bestellt wird. Wünschst du später neue Inhalte, bekommst du vorher einen Preis.',
      },
      {
        q: 'Wie und wann bezahle ich?',
        a: 'Du schickst uns zuerst eine unverbindliche Anfrage. Wir prüfen sie und senden dir eine Auftragsbestätigung mit Rechnung. Sobald die Zahlung eingegangen ist, legen wir los. Eine Online-Zahlung mit Karte und TWINT ist in Vorbereitung.',
      },
    ],
  },
  {
    title: 'Ablauf & Lieferzeit',
    items: [
      {
        q: 'Wie lange dauert es, bis meine Website online ist?',
        a: 'Das hängt vor allem davon ab, wie schnell Texte, Bilder und Feedback bei uns sind. Sobald wir deine Angaben haben, nennen wir dir einen konkreten Termin. Lange Wartezeiten wegen Offerten oder Meetings gibt es bei uns nicht.',
      },
      {
        q: 'Muss ich zuerst ein Beratungsgespräch buchen?',
        a: 'Nein. Du wählst ein Paket und füllst unser Formular aus. Wenn wir eine Frage haben, melden wir uns persönlich per E-Mail oder Telefon. Du hast von Anfang bis Ende eine feste Ansprechperson.',
      },
      {
        q: 'Brauche ich technisches Wissen?',
        a: 'Überhaupt nicht. Hosting, Domain, Technik und Veröffentlichung übernehmen wir. Du erzählst uns von deinem Business, den Rest machen wir.',
      },
    ],
  },
  {
    title: 'Inhalte & Änderungen',
    items: [
      {
        q: 'Wer schreibt die Texte und woher kommen die Bilder?',
        a: 'Du lieferst die Infos, wir helfen dir, daraus gute Texte für deine Website zu machen. Am besten wirken deine eigenen Fotos: dein Laden, dein Team, deine Arbeit. Hast du noch keine, besprechen wir passende Alternativen, zum Beispiel lizenzfreie Bilder.',
      },
      {
        q: 'Was, wenn mir etwas nicht gefällt?',
        a: 'Dafür gibt es die Korrekturrunden: eine bei tadaa! one, zwei bei tadaa! plus. Du sammelst deine Wünsche, wir setzen sie um. Erst wenn du die Website freigibst, geht sie online.',
      },
      {
        q: 'Kann ich später noch etwas ändern lassen?',
        a: 'Ja. Neue Texte, Bilder oder Seiten machen wir gern auch nach der Veröffentlichung. Du bekommst vorher einen Fixpreis. Inhaltliche Änderungen sind nicht automatisch im Wartungspaket enthalten.',
      },
    ],
  },
  {
    title: 'Technik, Hosting & Domain',
    items: [
      {
        q: 'Brauche ich tadaa! care?',
        a: 'Nein, care ist optional. Es lohnt sich, wenn du dich nicht um Hosting, Sicherheit, Backups und Updates kümmern willst. Ohne care veröffentlichen wir deine Website bei einem Hosting-Anbieter deiner Wahl, und du bezahlst das Hosting direkt dort.',
      },
      {
        q: 'Ich habe schon eine Domain. Geht das?',
        a: 'Klar. Wir verbinden deine bestehende Domain mit der neuen Website. Hast du noch keine, helfen wir dir bei der Registrierung. Die Domain läuft auf deinen Namen.',
      },
      {
        q: 'Was ist im technischen Support enthalten?',
        a: 'Mit tadaa! care kümmern wir uns um alles Technische: Die Seite ist nicht erreichbar, das Formular funktioniert nicht, etwas sieht kaputt aus. Du schreibst uns, und ein Mensch antwortet.',
      },
      {
        q: 'Wem gehört die Website?',
        a: 'Dir. Deine Domain läuft auf deinen Namen, deine Texte und Bilder bleiben deine. Die Details zu Nutzungsrechten regeln unsere AGB.',
      },
    ],
  },
];
