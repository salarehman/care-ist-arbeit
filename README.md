# Care ist Arbeit — JUSO Basel-Stadt

Kampagnen-Website zu unbezahlter Care-Arbeit im Kanton Basel-Stadt.
Ein feministisches Design für eine Mehrheit: farbig, warm, mutig — verankert im JUSO-Rot.

## Inhalte

- **Problem** — Care-Arbeit sichtbar machen (Hausarbeit, Kinderbetreuung, Pflege, Mental Load, Emotionsarbeit, Ehrenamt)
- **Zahlen** — echte Daten von BFS (Schweiz) & Statistisches Amt Basel-Stadt, jede Zahl mit klickbarer Quellenangabe
- **Ausprobieren** — Care-Rechner, Second-Shift-Simulator, Mental-Load-Quiz
- **Lösung** — Forderungen der JUSO Basel-Stadt (filterbar)
- **Events** — Demos und Treffen rund um Care-Arbeit in Basel (z. B. Care-Streik), datengetrieben aus `care-data.js`
- **Mitmachen** — Teilen & Kontakt zur JUSO Basel-Stadt

## Sprache & Inklusion

- Wo die Daten binär sind (Frauen/Männer aus BFS & Kanton Basel-Stadt), bleibt es bei der
  offiziellen Datenlage — die Diagramme und Statistik-Kacheln bilden die Quellen exakt ab.
- In allen übrigen Texten sprechen wir von **FLINTA\*** (Frauen, Lesben, inter, nicht-binäre,
  trans und agender Personen) statt von einem binären «sie/er» — z. B. im Mental-Load-Quiz
  und in den Forderungen.
- Im Footer steht ein **Hinweis**, dass die zweigeschlechtliche Datenlage (Frauen/Männer) vom
  Kanton Basel-Stadt stammt — wir übernehmen sie, weil es die offizielle Statistik ist.

## Mobile-Verhalten

- Die Seite ist **nicht horizontal wischbar**: `overflow-x: clip` auf `html`/`body` plus
  `touch-action: pan-y` verhindern seitliches Verschieben; das Marquee-Band steckt in einem
  `.marquee-wrap`, damit keine schiefen Kanten über den Viewport hinausragen.
- Der Header ist auf schmalen Screens kompakt (Logo + Sprachwahl + Burger, ohne CTA-Button),
  damit nichts überlappt; auf sehr schmalen Geräten (<340 px) bleibt nur das Logo sichtbar.
- Die Hero-Karten stapeln sich auf Mobilgeräten statt zu überlappen.
- Der Live-Zähler im Hero startet bei **0** und zählt die in Basel-Stadt seit dem Seitenaufruf
  geleisteten Stunden unbezahlter Care-Arbeit hoch (≈ 7,2 h/s, Basis: 228 Mio. Stunden/Jahr, BS 2020).

## Technik

Reines statisches HTML/CSS/JS (kein Framework, kein Backend). Alle Zahlen, Quellen und Events
zentral in `scripts/care-data.js` — die eine Quelle der Wahrheit. Alle Design-Werte in
`styles/tokens.css`.

- `index.html` — Struktur & Sektionen
- `styles/main.css` — Layout & Design (mobile-first)
- `scripts/app.js` — Interaktionen (Header, Count-ups, Charts, Rechner, Simulator, Quiz, Events, Quellen-Links)
- `scripts/care-data.js` — Daten: Zahlen, Quellen (mit URLs), Events

## Quellen

Alle Quellenangaben auf der Seite sind klickbare Links:

- BFS, SAKE «Unbezahlte Arbeit» 2024 — [statistik.admin.ch/de/news/2025-0579](https://statistik.admin.ch/de/news/2025-0579)
- BFS, Satellitenkonto Haushaltsproduktion (SHHP) — [bfs.admin.ch](https://www.bfs.admin.ch/bfs/de/home/statistiken/arbeit-erwerb/erwerbstaetigkeit-arbeitszeit/vereinbarkeit-unbezahlte-arbeit/satellitenkonto-haushaltsproduktion.html)
- Statistisches Amt Basel-Stadt, Faktenblatt «Gender Care Gap» (SAKE 2020) — [factsheet-care.pdf](https://media.bs.ch/original_file/244f0ec9fa58439407434d3a4593b24167d18d8f/factsheet-care.pdf)
- Kanton Basel-Stadt, Fachstelle Gleichstellung — [Care-Tracker](https://www.bs.ch/pd/gleichstellung-und-diversitaet/care-tracker)
- JUSO Schweiz «fist & rose» Logo — CC-BY 2.5 CH

## Live

Die Seite wird automatisch über GitHub Pages deployt (Workflow: `.github/workflows/pages.yml`).

> Texte sind teilweise Platzhalter. Kampagnentexte werden später ergänzt.
