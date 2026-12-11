// Deutsche Lösungswörter: nur Buchstaben A–Z (keine Umlaute, kein ß) und
// keine Wörter, die im Englischen genauso geschrieben werden.
// Die Kategorie dient beim Buchstabensalat und beim Eis-Rätsel als Tipp.
window.WORDS = {
  'Weihnachten': ['ENGEL', 'FACKEL', 'GLOCKE', 'SCHNEE', 'TANNE', 'LATERNE', 'HIRTE', 'KRIPPE', 'KRONE', 'KERZE',
    'STIEFEL', 'GESCHENK', 'SCHLITTEN', 'KUGEL', 'WICHTEL', 'PUNSCH', 'LIEDER', 'BESCHERUNG', 'ADVENTSKRANZ',
    'NIKOLAUS', 'LEBKUCHEN', 'WEIHNACHT', 'STROH', 'ZIMT', 'MANDEL', 'FLOCKE', 'GIRLANDE', 'SCHNEEMANN',
    'WUNSCHZETTEL', 'TANNENBAUM', 'ZIMTSTERN', 'LICHTERKETTE', 'SCHNEEFLOCKE', 'KLINGEL', 'RENTIER', 'SCHLEIFE', 'PAKET', 'KRIPPENSPIEL', 'HIRTENSTAB', 'WEIHRAUCH', 'STERNSINGER', 'EISZAPFEN', 'KAMINFEUER', 'SPEKULATIUS', 'CHRISTBAUM'],
  'Weltall': ['ERDE', 'RAKETE', 'MOND', 'RAUMANZUG', 'SONNE', 'STERN', 'SATELLIT', 'KOMPASS', 'POLARSTERN',
    'SCHWERELOS', 'MILCHSTRASSE', 'RAUMSCHIFF', 'RAUMSTATION', 'SCHWERKRAFT', 'FERNROHR', 'STERNBILD', 'KAPSEL',
    'TRIEBWERK', 'FUNKSPRUCH', 'ANTENNE', 'SCHALTER', 'HEBEL', 'BILDSCHIRM', 'WELTALL', 'MONDLANDUNG', 'HIMMEL',
    'NEBEL', 'WOLKE', 'BLITZ', 'STERNSCHNUPPE', 'MONDKRATER', 'UMLAUFBAHN', 'LANDEKAPSEL', 'SONNENWIND', 'WELTRAUM', 'RAUMFAHRT', 'STERNWARTE', 'MONDSICHEL', 'ERDKUGEL'],
  'Tiere': ['ESEL', 'SCHAF', 'KAMEL', 'EULE', 'IGEL', 'FUCHS', 'HASE', 'HIRSCH', 'DACHS', 'ELCH', 'ADLER', 'RABE',
    'SPATZ', 'MEISE', 'SCHWAN', 'ENTE', 'GANS', 'KATZE', 'HUND', 'MAUS', 'PFERD', 'ZIEGE', 'SCHWEIN', 'VOGEL',
    'FROSCH', 'SCHNECKE', 'BIENE', 'AMEISE', 'WURM', 'EICHHORN', 'MAULWURF', 'MARDER', 'DROSSEL', 'AMSEL', 'STORCH', 'KRANICH', 'LACHS', 'FORELLE', 'HUMMEL', 'LIBELLE', 'SCHMETTERLING', 'KANINCHEN', 'PINGUIN', 'DELFIN', 'QUALLE', 'KROKODIL', 'NASHORN', 'NILPFERD', 'AFFE'],
  'Essen und Trinken': ['KAKAO', 'APFEL', 'BIRNE', 'HONIG', 'MILCH', 'SUPPE', 'KUCHEN', 'ZUCKER', 'SALZ', 'PFEFFER',
    'GURKE', 'ZWIEBEL', 'KARTOFFEL', 'NUDEL', 'WURST', 'BREZEL', 'KEKS', 'SCHOKOLADE', 'BROT', 'NUSS', 'ERDBEERE',
    'KIRSCHE', 'PFLAUME', 'ZITRONE', 'MARMELADE', 'PFANNKUCHEN', 'WAFFEL', 'SPINAT', 'KOHL', 'BOHNE', 'ERBSE', 'PILZ', 'HIMBEERE', 'BLAUBEERE', 'APFELSAFT', 'LIMONADE', 'SAHNE'],
  'Kirche': ['KIRCHE', 'ORGEL', 'KANZEL', 'KREUZ', 'BIBEL', 'GEBET', 'SEGEN', 'FRIEDEN', 'FREUDE', 'HOFFNUNG',
    'LIEBE', 'GLAUBE', 'TAUFE', 'GESANGBUCH', 'GLOCKENTURM', 'KERZENLICHT', 'GEMEINDE', 'LOBLIED', 'TAUFBECKEN', 'KIRCHTURM', 'GOTTESDIENST', 'ABENDMAHL', 'PFARRER', 'OSTERN', 'PFINGSTEN', 'GEMEINDEHAUS', 'ARCHE', 'APOSTEL', 'DANKBARKEIT'],
  'Zuhause und Schule': ['KAMIN', 'OFEN', 'FENSTER', 'HAUS', 'DACH', 'LEITER', 'BRUNNEN', 'GABEL', 'MESSER', 'TASSE',
    'KANNE', 'TOPF', 'PFANNE', 'SCHERE', 'KLEBER', 'STIFT', 'HEFT', 'TAFEL', 'KREIDE', 'SCHULE', 'SCHRANK',
    'TEPPICH', 'KISSEN', 'DECKE', 'SCHAL', 'HANDSCHUH', 'SOCKE', 'TREPPE', 'KELLER', 'GARTEN', 'SCHUBLADE', 'REGAL', 'SESSEL', 'SPIEGEL', 'BADEWANNE', 'DUSCHE', 'HANDTUCH', 'ZAHNPASTA', 'WECKER', 'HERD', 'STECKDOSE', 'LINEAL', 'RADIERGUMMI', 'ZIRKEL', 'SCHULRANZEN', 'HAUSAUFGABE', 'ZEUGNIS'],
  'Draußen': ['BAUM', 'ZWEIG', 'NADEL', 'WURZEL', 'BLUME', 'ZELT', 'LAGERFEUER', 'WANDERUNG', 'RUCKSACK',
    'TASCHENLAMPE', 'SCHLAFSACK', 'SCHATZ', 'KARTE', 'TRUHE', 'SCHLOSS', 'BURG', 'WIESE', 'WALD', 'QUELLE', 'BACH',
    'SANDBURG', 'REGENBOGEN', 'GEWITTER', 'MATSCH', 'FAHRRAD', 'SCHAUKEL', 'RUTSCHE', 'SANDKASTEN', 'BAUMHAUS', 'FELDWEG', 'ACKER', 'SCHEUNE', 'LEUCHTTURM', 'HAFEN', 'SCHIFF', 'SEGELBOOT', 'INSEL', 'STRAND', 'MUSCHEL', 'WELLE', 'GIPFEL', 'ZELTPLATZ', 'KANU', 'PADDEL'],
  'Musik': ['TROMPETE', 'GEIGE', 'HARFE', 'TROMMEL', 'POSAUNE', 'GITARRE', 'KLAVIER', 'NOTEN', 'CHOR', 'GESANG',
    'LIEDTEXT', 'TAKTSTOCK', 'RASSEL', 'MUNDHARMONIKA', 'XYLOPHON', 'TRIANGEL', 'KLARINETTE', 'CHORPROBE', 'KONZERT', 'MELODIE', 'NOTENBLATT', 'TONLEITER', 'DIRIGENT']
};

// Bewegungsaufgaben: Titel, Anleitung, benötigtes Material
window.EXERCISES = [
  { key: 'hampel', name: 'Triebwerk starten', text: 'Macht <strong>20 Hampelmänner</strong> und zählt laut mit.' },
  { key: 'wand', name: 'Schwerkraft-Test', text: 'Lehnt euch mit dem Rücken an die Wand und geht in die Hocke, als würdet ihr auf einem unsichtbaren Stuhl sitzen. <strong>30 Sekunden</strong> halten und laut zählen!' },
  { key: 'ballon', name: 'Ballon-Satellit', text: 'Tippt den Ballon <strong>25-mal</strong> hoch, ohne dass er den Boden berührt. Fällt er runter, fangt ihr von vorne an.', material: 'Luftballon' },
  { key: 'pendel', name: 'Treibstoff holen', text: 'Lauft <strong>5-mal</strong> von diesem Schild zum Schild „Wendepunkt“ und zurück. Beide Schilder jedes Mal abklatschen!', wendepunkt: true },
  { key: 'krebs', name: 'Mondlandung', text: 'Geht im <strong>Krebsgang</strong> (Bauch nach oben, auf Händen und Füßen) einmal quer durch den Raum und wieder zurück.' },
  { key: 'knie', name: 'Startrampe', text: 'Macht <strong>15 Kniebeugen</strong>. Die Arme dabei nach vorne strecken.' },
  { key: 'einbein', name: 'Gleichgewicht im All', text: 'Steht <strong>30 Sekunden</strong> auf einem Bein, dann 30 Sekunden auf dem anderen. Wer wackelt, fängt neu an.' },
  { key: 'seil', name: 'Sternenhüpfer', text: 'Springt <strong>30-mal</strong> wie beim Seilspringen, nur ohne Seil. Laut mitzählen!' },
  { key: 'wandlieg', name: 'Schleuse öffnen', text: 'Macht <strong>10 Liegestütze an der Wand</strong>: Hände an die Wand, Körper gerade, Arme beugen und strecken.' },
  { key: 'berg', name: 'Kraterkletterer', text: 'Macht <strong>20 Bergsteiger</strong>: In der Liegestützposition die Knie abwechselnd zur Brust ziehen.' },
  { key: 'baer', name: 'Marsbär', text: 'Geht im <strong>Bärengang</strong> (auf Händen und Füßen, Po nach oben) einmal quer durch den Raum.' },
  { key: 'frosch', name: 'Sprung zur Raumstation', text: 'Macht <strong>8 Froschsprünge</strong> hintereinander: aus der Hocke so weit nach vorne springen, wie ihr könnt.' }
];

window.PUZZLE_TYPES = {
  cipher: { name: 'Funkspruch entschlüsseln', min: 4, max: 9 },
  anagram: { name: 'Buchstabensalat', min: 4, max: 9 },
  nav: { name: 'Navigationskarte', min: 4, max: 7 },
  chain: { name: 'Kursberechnung' },
  mirror: { name: 'Spiegel-Nachricht', min: 4, max: 12 }
};
