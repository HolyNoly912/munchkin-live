// רשימת צמחים נפוצים. התדירויות הן נקודת פתיחה בלבד.
// רעילות לכלבים: לפי רשימת ASPCA (שיבה: לפי תכולת התוג׳ון, היא לא ברשימה). "unknown" = לא מופיע ברשימה, ולכן לא מסומן כבטוח.

const CARE = {
  herb: {
    how: "להשקות לאט ליד הבסיס, עדיף בבוקר, ולא על העלים.",
    check: "לתחוב אצבע לעומק של כ-2 ס״מ. אם יבש, להשקות.",
    over: "עלים מצהיבים, גבעולים רכים, ריח עובש מהאדמה.",
    under: "עלים שמוטים, קצוות יבשים וחומים.",
  },
  dry: {
    how: "להשקות לעומק ולתת לאדמה להתייבש לפני הפעם הבאה.",
    check: "לתחוב אצבע לעומק של כ-4 ס״מ. להשקות רק אם יבש לגמרי.",
    over: "עלים מצהיבים או משחירים מלמטה, גבעול רך בבסיס.",
    under: "עלים מתכווצים או נושרים, צימוח שנעצר.",
  },
  tropical: {
    how: "להשקות סביב כל העציץ עד שיוצאים מים מלמטה, ואז לרוקן את הצלחת.",
    check: "לתחוב אצבע לעומק של 3–5 ס״מ. להשקות כשהשכבה העליונה יבשה.",
    over: "עלים מצהיבים, כתמים חומים רכים, אדמה שנשארת רטובה.",
    under: "עלים שמוטים או מתגלגלים, קצוות חומים ופריכים.",
  },
  moist: {
    how: "להשקות מעט ולעיתים קרובות. האדמה לחה, לא מוצפת. לרוקן את הצלחת.",
    check: "לגעת באדמה. אם פני השטח התחילו להתייבש, להשקות.",
    over: "עלים מצהיבים, גבעולים רכים, זבובונים סביב האדמה.",
    under: "עלים שמוטים, קצוות חומים ופריכים.",
  },
  succulent: {
    how: "להשקות היטב, לנקז עד הסוף, ולא להשאיר מים בצלחת או בין העלים.",
    check: "לבדוק שהאדמה יבשה עד התחתית, למשל עם שיפוד עץ.",
    over: "עלים שקופים, רכים או נושרים בקלות, בסיס משחיר.",
    under: "עלים מצומקים, דקים או מקומטים.",
  },
  garden: {
    how: "להשקות לאט ולעומק סביב הגזע, לא צמוד אליו, בבוקר או בערב.",
    check: "לחפור מעט לעומק של כ-5 ס״מ. אם יבש, להשקות.",
    over: "עלים מצהיבים, נשירה, אדמה שנשארת בוצית.",
    under: "עלים שמוטים או נושרים, פרחים וניצנים שנובלים.",
  },
};

const T = "toxic", S = "safe", U = "unknown";
const POT = "עד שיוצאים מעט מים מתחתית העציץ";
// key, שם, סוג, מיקום, עציץ/אדמה, קיץ, חורף, כמות, קבוצת טיפול, רעילות, הערת רעילות, שינויים
const ROWS = [
  ["mint", "ננה / מנטה", "Mentha", "yard", "ground", 1, 7, "כ-1 ליטר לשיח קטן, עד שהאדמה לחה", "herb", T, "אכילה של כמות גדולה עלולה לגרום להקאות ולשלשול.",
    { how: "להשקות ליד הבסיס ולשמור על אדמה לחה, לא מוצפת. בחורף להשקות רק אם אין גשם." }],
  ["basil", "בזיליקום", "Ocimum basilicum", "yard", "pot", 1, 4, POT, "herb", S],
  ["rosemary", "רוזמרין", "Rosmarinus", "yard", "ground", 7, 21, "כ-3 ליטר לשיח", "dry", S],
  ["sage", "מרווה", "Salvia officinalis", "yard", "ground", 5, 14, "כ-2 ליטר לשיח", "dry", S],
  ["lavender", "לבנדר", "Lavandula", "yard", "ground", 7, 21, "כ-2 ליטר לשיח", "dry", T],
  ["oregano", "אורגנו", "Origanum vulgare", "yard", "pot", 4, 12, POT, "dry", T],
  ["thyme", "קורנית (תימין)", "Thymus vulgaris", "yard", "pot", 4, 12, POT, "dry", S],
  ["verbena", "לואיזה (ורבנה לימונית)", "Aloysia", "yard", "ground", 3, 14, "כ-2 ליטר לשיח", "herb", T],
  ["lemongrass", "לימונית (עשב לימון)", "Cymbopogon citratus", "yard", "ground", 3, 10, "כ-3 ליטר לגוש", "herb", T],
  ["melissa", "מליסה", "Melissa officinalis", "yard", "pot", 2, 7, POT, "herb", S],
  ["parsley", "פטרוזיליה", "Petroselinum crispum", "yard", "pot", 2, 6, POT, "herb", T, "הסיכון הוא בכמות גדולה."],
  ["tomato", "עגבנייה", "Solanum lycopersicum", "yard", "ground", 2, 6, "כ-2 ליטר לשתיל", "garden", T, "הסיכון הוא בעלים, בגבעולים ובפרי ירוק."],
  ["wormwood", "שיבה", "Artemisia", "yard", "ground", 7, 21, "כ-2 ליטר לשיח", "dry", T, "מכילה תוג׳ון, חומר שפוגע במערכת העצבים."],
  ["strawberry", "תות שדה", "Fragaria", "yard", "pot", 1, 4, POT, "moist", S, "",
    { how: "להשקות ליד הבסיס, לא על הפירות ועל מרכז הצמח. האדמה לחה, לא מוצפת." }],
  ["raspberry", "פטל", "Rubus idaeus", "yard", "ground", 2, 10, "כ-4 ליטר לשיח", "garden", U, "הפטל עצמו לא מופיע ברשימת ASPCA. יש לו קוצים."],
  ["orange-young", "עץ תפוזים צעיר", "Citrus sinensis", "yard", "ground", 4, 14, "כ-20 ליטר, לאט", "garden", T, "הסיכון הוא בעלים, בקליפה ובגרעינים."],
  ["orange", "עץ תפוזים בוגר", "Citrus sinensis", "yard", "ground", 7, 21, "כ-100 ליטר, לאט", "garden", T, "הסיכון הוא בעלים, בקליפה ובגרעינים.",
    { how: "להשקות לאט ולעומק מתחת לכל היקף הצמרת, לא צמוד לגזע. בחורף להשקות רק אם אין גשם." }],
  ["lemon", "עץ לימון", "Citrus limon", "yard", "ground", 5, 14, "כ-20 ליטר לעץ צעיר", "garden", T],
  ["rose", "ורד", "Rosa", "yard", "ground", 3, 10, "כ-5 ליטר לשיח", "garden", S],
  ["pelargonium", "גרניום (פלרגוניום)", "Pelargonium", "yard", "pot", 3, 10, POT, "dry", T],
  ["jasmine", "יסמין", "Jasminum", "yard", "ground", 4, 14, "כ-5 ליטר לשיח", "garden", S],
  ["bougainvillea", "בוגנוויליה", "Bougainvillea", "yard", "ground", 7, 21, "כ-10 ליטר לשיח", "garden", U],
  ["oleander", "הרדוף", "Nerium oleander", "yard", "ground", 7, 21, "כ-10 ליטר לשיח", "garden", T, "רעיל מאוד ומסכן חיים, גם בכמות קטנה. להרחיק לגמרי מכלבים."],
  ["cyclamen", "רקפת", "Cyclamen", "home", "pot", 7, 4, "כחצי כוס, לצלחת", "moist", T, "הפקעת היא החלק המסוכן ביותר.",
    { how: "למזוג מים לצלחת, לחכות כ-20 דקות ולרוקן. לא להרטיב את מרכז הצמח." }],
  ["monstera", "מונסטרה", "Monstera deliciosa", "home", "pot", 7, 10, POT, "tropical", T, "לעיסה גורמת לצריבה ולנפיחות בפה, לריור ולהקאות.",
    { check: "לתחוב אצבע. להשקות כשהסנטימטרים העליונים יבשים." }],
  ["pothos", "פותוס", "Epipremnum aureum", "home", "pot", 7, 12, POT, "tropical", T],
  ["philodendron", "פילודנדרון", "Philodendron", "home", "pot", 7, 12, POT, "tropical", T],
  ["peacelily", "ספטיפיליום", "Spathiphyllum", "home", "pot", 5, 9, POT, "tropical", T],
  ["ficus", "פיקוס בנימינה", "Ficus benjamina", "home", "pot", 7, 12, POT, "tropical", T],
  ["dracaena", "דרצנה", "Dracaena", "home", "pot", 9, 16, POT, "tropical", T],
  ["snake", "סנסיווריה (לשון החותנת)", "Sansevieria", "home", "pot", 14, 28, POT, "succulent", T],
  ["zz", "זמיוקולקס", "Zamioculcas zamiifolia", "home", "pot", 14, 28, POT, "succulent", U],
  ["spider", "ירקה", "Chlorophytum comosum", "home", "pot", 5, 10, POT, "tropical", S],
  ["orchid", "סחלב (פלנופסיס)", "Phalaenopsis", "home", "pot", 7, 10, "להשרות כ-10 דקות", "moist", S, "",
    { how: "להשרות את העציץ במים פושרים כ-10 דקות ולנקז היטב. לא להשאיר מים בין העלים.", check: "להשקות כשהשורשים כסופים. שורשים ירוקים עוד לחים." }],
  ["calathea", "קלתאה", "Calathea", "home", "pot", 4, 8, POT, "moist", S],
  ["fern", "שרך (נפרולפיס)", "Nephrolepis", "home", "pot", 3, 6, POT, "moist", S],
  ["aloe", "אלוורה", "Aloe vera", "home", "pot", 14, 28, POT, "succulent", T],
  ["jade", "קרסולה (עץ הכסף)", "Crassula", "home", "pot", 12, 25, POT, "succulent", T],
  ["echeveria", "אצ'ווריה", "Echeveria", "yard", "pot", 10, 25, POT, "succulent", S],
  ["kalanchoe", "קלנכואה", "Kalanchoe", "home", "pot", 10, 18, POT, "succulent", T],
];

export const CATALOG = ROWS.map(([key, name, latin, place, soil, summer, winter, amount, care, toxic, toxicNote = "", extra = {}]) => ({
  key, name, kind: latin, place, soil, rain: place === "yard", summer, winter, amount, toxic, toxicNote, ...CARE[care], ...extra,
}));

export const BLANK = {
  name: "", kind: "", place: "", soil: "", rain: false, summer: null, winter: null, amount: "",
  how: "", check: "", over: "", under: "", toxic: "unknown", toxicNote: "", notes: "",
};

const pick = (key) => { const { key: species, ...rest } = CATALOG.find((c) => c.key === key); return { ...rest, species }; };

// הצמחים שמופיעים בפתיחה הראשונה
export const STARTERS = [
  { ...BLANK, ...pick("mint") },
  { ...BLANK, name: "אזוב לימוני", place: "yard", rain: true, candidates: ["verbena", "melissa", "thyme"], notes: "הזיהוי עוד לא ודאי, ולכן לא נקבעה תדירות." },
  { ...BLANK, ...pick("monstera"), place: "yard", rain: null, notes: "דצמבר 2026: חלק מהעלים חומים, אולי ממכת קור או חום." },
  // המיקום של אלה עוד לא ידוע
  ...["lavender", "basil", "wormwood", "sage", "strawberry", "lemongrass"].map((k) => ({ ...BLANK, ...pick(k), place: "", soil: "" })),
  { ...BLANK, ...pick("orange-young") },
  { ...BLANK, ...pick("orange") },
];
