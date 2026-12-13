# tadaa! webdesign

Website und Brand für **tadaa! webdesign**: professionelle Websites für Selbstständige und kleine Betriebe in der Schweiz, zum Fixpreis.

- Onepager **tadaa! one**: CHF 999 einmalig
- **tadaa! plus** (bis 5 Seiten): CHF 1’490 einmalig
- **tadaa! care** (Hosting, Wartung, Support): CHF 29 pro Monat, optional

---

## Schnellstart

```bash
npm install
npm run dev        # http://localhost:4321
```

| Befehl | Was es macht |
| --- | --- |
| `npm run dev` | Entwicklungsserver mit Hot Reload |
| `npm run build` | Produktions-Build nach `dist/` (nur statische Seiten; `/api/*` läuft als Cloudflare Pages Function aus `functions/`) |
| `npm run preview` | Build + lokales Cloudflare Pages mit Functions und KV (`wrangler pages dev`, http://localhost:8788). Secrets in `.dev.vars` |
| `npm run check` | TypeScript- und Astro-Prüfung |
| `npm run brand` | Erzeugt aus den Sticker-SVGs in `brand/logo/` alle PNGs, Favicons, das Profilbild und kopiert das Brand-Kit nach `public/brand-kit/` |
| `npm run shots` | Erzeugt die Portfolio-Screenshots aus dem Designbeispiel (Dev-Server muss laufen, braucht Google Chrome) |
| `npm run social` | Exportiert Social-Media-Vorlagen und das Open-Graph-Bild als PNG (Dev-Server muss laufen) |

Node 22 oder neuer.

---

## Tech-Stack und Begründung

| Teil | Wahl | Warum |
| --- | --- | --- |
| Framework | **Astro 7** (`output: 'static'`) | Jede Seite ist vorgerendertes HTML. Sehr schnell, gutes SEO, kein Framework-JS im Browser. |
| Hosting | **Cloudflare Pages** + Pages Functions + KV | Statische Seiten am Edge, `/api/anfrage` und `/api/os/anfragen` als Functions, Anfragen in KV (`INQUIRIES`). Gratis-Plan reicht. |
| Sprache | **TypeScript** (strict) | |
| Styling | **Eigenes CSS-Token-System** (`src/styles/tokens.css`) + komponentenweise Scoped Styles | Keine Utility-Klassen-Abhängigkeit, die Marke steckt in den Tokens. |
| Validierung | **Zod 4**, ein Schema für Browser und Server (`src/lib/order-schema.ts`) | Identische Regeln und Fehlermeldungen auf beiden Seiten. |
| Interaktion | **Vanilla TS** (Formular, Menü, Rechner, Scroll-Reveal) | Für diese Interaktionen braucht es kein React. Der Formular-Code ist ca. 10 KB. |
| Animation | **CSS** (Keyframes, Transitions), IntersectionObserver | Keine Animations-Library nötig. `prefers-reduced-motion` wird überall respektiert. |
| Schriften | **Funnel Display** (Titel) und **Funnel Sans** (Text) von NORD ID, SIL OFL, lokal via Fontsource | Keine Anfragen an Google Fonts, datenschutzfreundlich. Das Designbeispiel bringt eigene, selbst gehostete OFL-Schriften mit (Anybody, Geist). |
| Sitemap | @astrojs/sitemap | |

Bewusst **nicht** verwendet: Tailwind, React, Tracking, externe CDNs. (Das eigenständige Designbeispiel Studio N°8 nutzt lokal eingebundenes GSAP.)

---

## Projektstruktur

```
brand/                    Brand-Assets (Quelle, generiert mit npm run brand / social)
  logo/                   Sticker-Logo als SVG (hell, dunkel, mit «webdesign», Icon) + png/
  logo-konzepte/          Die sechs Logo-Konzepte mit Inspiration (Entscheid: Sticker)
  social/                 Profilbilder, Post- und Story-Vorlagen als PNG
  icons/                  Favicon
docs/
  BRAND.md                Brand Guidelines (Text)
  INTEGRATIONS.md         Offene produktive Integrationen
references/               Referenzbild(er) aus dem Briefing
archive/                  Frühere sechs Demo-Seiten (nicht mehr eingebunden)
scripts/
  build-logo.mjs          PNG-, Favicon- und Profilbild-Export aus den Sticker-SVGs
  demo-shots.mjs          Screenshots der Demo-Seiten → public/work
  social-export.mjs       Social- und OG-Vorlagen → PNG
public/
  beispiele/studio-n8/    Designbeispiel «Studio N°8» (statisches HTML, Referenzprojekt von himbeerrot)
  work/                   Portfolio-Bilder (generiert)
  og/                     Open-Graph-Bild (generiert)
  brand-kit/              Downloadbare Logos/Social-Assets für /brand
src/
  styles/tokens.css       Design-Tokens: Farbe, Typo, Abstände, Radien, Motion
  styles/global.css       Reset, Typo-Primitive, Utilities
  layouts/                Base (SEO, OG, JSON-LD), Legal
  components/             Nav, Hero, PageHeader, Work, Compare, Pricing, PricingTeaser,
                          Process, Faq, FinalCta, Footer, Logo, Bang, Ring, Icon, Button,
                          SocialTemplate
  data/                   Inhalte: site.ts (Firmendaten!), packages.ts, faq.ts, demos.ts, schema.ts
  lib/                    order-schema.ts, inquiries.ts (Zustellung), payments.ts (Zahlungs-Schnittstelle)
  scripts/                order-form.ts, motion.ts
  pages/
    index.astro           Startseite (Hero, Beispiel, Vorteile, Pakete, CTA)
    beispiele/index.astro Beispiel-Übersicht (das Beispiel selbst liegt in public/, noindex)
    preise.astro          Vergleich, care, Kostenrechner, Preis-FAQ
    ablauf.astro          5 Schritte + Agentur-Vergleich
    fragen.astro          FAQ (mit FAQPage-JSON-LD)
    bestellen.astro       Mehrstufiges Anfrageformular
    bestellen/danke.astro Bestätigung (No-JS-Fallback)
    api/anfrage.ts        POST-Endpunkt
    impressum / datenschutz / agb   Rechtliches (mit Platzhaltern!)
    brand.astro           Brand Guidelines online (noindex)
    social/[kind].astro   Render-Ziel für Social-Exporte (noindex)
    robots.txt.ts, 404.astro
```

---

## Inhalte pflegen

- **Firmendaten:** `src/data/site.ts`. Alles mit `PLATZHALTER(...)` fehlt noch und erscheint auf der Seite sichtbar als `[PLATZHALTER: …]`. Suche im Projekt nach `PLATZHALTER`.
- **Preise und Leistungen:** `src/data/packages.ts`. Pricing-Tabelle, Rechner, Bestellformular und strukturierte Daten lesen alle von hier.
- **FAQ:** `src/data/faq.ts`
- **Designbeispiele:** statische Seite nach `public/beispiele/<slug>/` legen, Eintrag in `src/data/demos.ts`, danach `npm run shots`. Jede Beispielseite braucht `noindex` und einen sichtbaren Hinweis «Designbeispiel, fiktiv».

### Inhalte, die vor dem Launch bestätigt werden müssen

Diese Aussagen auf der Website sind sinnvolle Annahmen, aber Geschäftsentscheide:

1. **Zahlungsablauf** (FAQ «Wie und wann bezahle ich?», Bestellformular): Anfrage → Auftragsbestätigung mit Rechnung → Start nach Zahlungseingang.
2. **Ohne care** wird bei einem Hosting-Anbieter nach Wahl der Kundschaft veröffentlicht (FAQ «Brauche ich tadaa! care?»).
3. **Eigentum:** Domain auf Namen der Kundschaft, Inhalte gehören der Kundschaft, Details in den AGB.
4. **Inhaltliche Änderungen** nach Launch: auf Anfrage mit Preis vorab.
5. **Keine Lieferfrist** wird versprochen. Das ist bewusst so, bis der Produktionsprozess getestet ist.

---

## Bestell- und Anfrageprozess

`/bestellen`: sechs Schritte (Paket → Business → Inhalte → Look → Kontakt → Übersicht).

- Validierung pro Schritt mit dem gemeinsamen Zod-Schema, deutsche Fehlermeldungen, Fehlerzusammenfassung mit Sprunglinks, `aria-invalid`/`aria-describedby`.
- Entwurf in `sessionStorage` (bleibt bei Reload erhalten, wird nach dem Absenden gelöscht).
- Vorauswahl per URL: `/bestellen?paket=plus&care=ja` (vom Preisrechner genutzt).
- **Ohne JavaScript** funktioniert das Formular als normales Formular (alle Schritte sichtbar, POST, Weiterleitung auf `/bestellen/danke`).
- **Keine Zahlung.** Es wird klar als unverbindliche Anfrage kommuniziert. Zahlungen sind vorbereitet, nicht simuliert (siehe `docs/INTEGRATIONS.md`).

**Server (`functions/api/anfrage.ts`, Cloudflare):** Origin-Prüfung, Grössenlimit 20 KB, Honeypot, Mindest-Ausfüllzeit, Rate-Limit (5 pro 10 Min. pro IP, in KV), strikte Schema-Validierung. Zustellung in KV (`INQUIRIES`) und/oder per Webhook (`INQUIRY_WEBHOOK_URL`, optional HMAC-signiert). Ist kein Kanal eingerichtet, antwortet der Server mit 503 statt die Anfrage zu verlieren.

**Abholen (`functions/api/os/anfragen.ts`):** tadaa! OS holt die Anfragen mit `Authorization: Bearer OS_SYNC_TOKEN` ab (GET) und löscht sie danach (DELETE `?id=`). Ohne gültigen Token: 401.

---

## Qualität

- Responsive und mobile-first, getestet bei 390 px, 820 px und 1440 px
- Tastaturbedienbar: Skip-Link, sichtbarer Fokus, `<dialog>`-Menü mit Escape, `<details>`-FAQ
- Kontraste nach WCAG AA (Werte in `docs/BRAND.md`)
- `prefers-reduced-motion`: alle Animationen aus, Inhalte sofort sichtbar
- SEO: Title/Description pro Seite, Canonical, Open Graph, Sitemap, robots.txt, JSON-LD (`ProfessionalService` mit Angeboten, `FAQPage`)
- Designbeispiel und Brand-Seite sind `noindex` und nicht in der Sitemap
- Gestaltungsregeln: Inhalt in einer Box (max. 74rem), nur Navigation, Hero/Seitenköpfe und Footer laufen über die volle Breite. Ein Abstandsmass (`--section`) zwischen allen Blöcken, ein Radius für Flächen (`--r-box`) und einer für Karten (`--r-tile`).

---

## Veröffentlichung

Hosting: **Cloudflare Pages**, verbunden mit dem GitHub-Repo `tadaa-website`. Bis Impressum und Datenschutz vollständig sind, läuft die Seite als **Vorschau mit `noindex`** (`SITE_PREVIEW=true`: Meta-Robots auf allen Seiten, `robots.txt` sperrt alles).

1. Cloudflare Pages: Projekt aus GitHub-Repo, Build-Befehl `npm run build`, Ausgabe `dist`, Node 22.
2. Umgebungsvariablen: `SITE_PREVIEW=true`, `SITE_URL=https://<projekt>.pages.dev` (später die .ch-Domain).
3. KV-Namespace anlegen und als `INQUIRIES` an das Pages-Projekt binden (Production und Preview).
4. Secret `OS_SYNC_TOKEN` setzen (mind. 32 Zeichen, z. B. `openssl rand -hex 32`), denselben Wert in `tadaa-os/.env`.
5. Testanfrage über `/bestellen` absenden und in tadaa! OS unter «Anfragen» abholen.
6. Vor dem Livegang: Firmendaten in `src/data/site.ts`, Impressum/Datenschutz/AGB rechtlich prüfen, dann `SITE_PREVIEW=false`.
7. Domain (.ch) im Pages-Projekt unter «Custom domains» hinzufügen, `SITE_URL` anpassen, neu deployen.
8. Optional: Online-Zahlung (siehe `docs/INTEGRATIONS.md`).

Details: [`docs/INTEGRATIONS.md`](docs/INTEGRATIONS.md) · Brand: [`docs/BRAND.md`](docs/BRAND.md) · online unter `/brand`
