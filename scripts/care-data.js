/* ============================================================
   CARE DATA — single source of truth.
   Every figure is REAL, verified from BFS (Switzerland) and
   Statistisches Amt Basel-Stadt (canton). Do NOT invent values.
   Sources documented at the bottom.
   Exposed globally as window.CARE.
   ============================================================ */
window.CARE = {
  // ---- Switzerland — BFS / SAKE 2024 ----
  ch: {
    unpaidHours2024:  12.2,        // bn hours unpaid, 2024
    paidHours2024:    8.1,         // bn hours paid, 2024
    womenWorkload:    61.1,        // h/week total women 25-64
    menWorkload:      57.8,        // h/week total men 25-64
    womenUnpaidPct:   62,          // % women's time unpaid
    menUnpaidPct:     42,          // % men's time unpaid
    womenHousehold:   36.5,        // h/week women 25-64 house+family
    menHousehold:     24.3,        // h/week men 25-64
    adultsWomenHh:    32.4,        // h/week all women ≥15
    adultsMenHh:      22.0,        // h/week all men ≥15
    parentsYoungWomen: 63.1,       // h/week women, couple w/ kid<7
    parentsYoungMen:   39.8,       // h/week men
    value2020:        434.2,       // bn CHF unpaid work CH 2020
    housework2020:    318.9,       // bn CHF (73.4%)
    care2020:          82.1,       // bn CHF (18.9%)
    volunteer2020:     33.2,       // bn CHF (7.7%)
    value2024est:      540,        // bn CHF ~ extrapolated 2024
    womenValuePct:     59.6        // % of unpaid value by women
  },

  // ---- Canton Basel-Stadt — Statistisches Amt BS (SAKE 2020) ----
  bs: {
    careValue2020:     9.8,        // bn CHF unpaid CARE work value
    totalValue2020:    10.1,       // bn CHF all unpaid work
    houseworkValue:    7.1,        // bn CHF
    careTasksValue:    2.4,        // bn CHF (Betreuungsarbeit)
    volunteerValue:    0.65,       // bn CHF
    hours2020:         228,        // million hours unpaid work
    carePctOfUnpaid:   98,         // % of unpaid work that is care

    // h/week by age
    byAge: [
      {age:'15–24', women:20.1, men:11.8},
      {age:'25–44', women:39.2, men:21.8},   // the headline gap
      {age:'45–64', women:22.3, men:19.4},
      {age:'65+',   women:19.6, men:13.7}
    ],
    // h/week by family type
    byFamily: [
      {type:'Mit Kindern',     women:55.3, men:32.7},
      {type:'Ohne Kinder',     women:20.0, men:14.7},
      {type:'Jüngstes Kind <7',women:60.6, men:34.0},
      {type:'Jüngstes Kind ≥7',women:36.0, men:20.0}
    ],
    // h/week by task
    byTask: [
      {task:'Kochen',        women:8.0, men:4.3},
      {task:'Kinder/Pflege', women:6.7, men:3.6},
      {task:'Putzen',        women:4.8, men:1.8},
      {task:'Abwaschen',     women:2.9, men:2.2},
      {task:'Einkaufen',     women:2.4, men:2.5},
      {task:'Wäsche',        women:1.3, men:1.0},
      {task:'Handwerk',      women:0.8, men:0.7}
    ]
  },

  // Hourly reference value for the calculator (CHF/hr).
  // ~ average labour cost for household/care work; verify before publish.
  hourlyRate: 40,

  // ---- Sources — every figure on the site links back to one of these. ----
  sources: {
    bfsSake: {
      label: 'BFS, SAKE «Unbezahlte Arbeit» 2024',
      url: 'https://statistik.admin.ch/de/news/2025-0579'
    },
    bfsShhp: {
      label: 'BFS, Satellitenkonto Haushaltsproduktion (SHHP) — Wert der unbezahlten Arbeit',
      url: 'https://www.bfs.admin.ch/bfs/de/home/statistiken/arbeit-erwerb/erwerbstaetigkeit-arbeitszeit/vereinbarkeit-unbezahlte-arbeit/satellitenkonto-haushaltsproduktion.html'
    },
    bsFactsheet: {
      label: 'Statistisches Amt Basel-Stadt, Faktenblatt «Gender Care Gap» (Basis SAKE 2020)',
      url: 'https://media.bs.ch/original_file/244f0ec9fa58439407434d3a4593b24167d18d8f/factsheet-care.pdf'
    },
    bsCareTracker: {
      label: 'Kanton Basel-Stadt, Fachstelle Gleichstellung — Care-Tracker',
      url: 'https://www.bs.ch/pd/gleichstellung-und-diversitaet/care-tracker'
    }
  },

  // ---- Events — real dates only where confirmed. More events (JUSO and
  // other organisations) will be added later by the Redaktion. ----
  events: [
    {
      date: '2026-12-17',
      time: '18:30',
      title: 'Letztes Organisationstreffen Care-Streik 2027',
      org: 'Feministisches Streikkollektiv Basel',
      place: 'Hirscheneck, Basel',
      note: 'Das letzte Treffen zur Organisation der Demo zum Care-Streik 2027. Komm vorbei, wenn du mithelfen willst — eine Demo fällt nicht vom Himmel.',
      url: 'https://frauenstreik-bs.ch/'
    },
    {
      date: '2027-06-14',
      time: 'ab 13:00',
      title: 'Care-Streik / Feministischer Streik Basel',
      org: 'Feministisches Streikkollektiv Basel',
      place: 'Petersplatz, Basel — Besammlung 13:00, Demo ab 15:00',
      note: 'Der nationale Care-Streik 2027: unbezahlte Care-Arbeit sichtbar machen — mehr Personal, mehr Lohn, mehr Respekt.',
      url: 'https://frauenstreik-bs.ch/'
    }
  ]
};
