export const WP_GRAPHQL_URL = "https://admin.kolonaki.pl/graphql";
export const KOLONAKI_META_KEY = "kolonaki_product_meta";

export const DEFAULT_SENSORY_PROFILE = [
  { label: "Owocowość", value: 75 },
  { label: "Intensywność", value: 50 },
  { label: "Pikantność", value: 30 }
];

export const LOCAL_PRODUCTS_META = [
  {
    id: "september-harvest",
    slug: "september-harvest",
    name: "September Harvest",
    edition: "Edycja Prezentowa",
    volume: "500 ml",
    variety: "Odmiana Manaki • Wrześniowy Zbiór",
    badge: "Wczesny Zbiór",
    tagline: "Limitowany wrześniowy zbiór odmiany Manaki.",
    description:
      "Wyjątkowa oliwa extra virgin o intensywnej owocowości, niskiej goryczy i średniej pikantności. Jej złożony profil łączy aromaty świeżo skoszonej trawy, pomidora i migdałów z nutami banana, czerwonego jabłka i owoców tropikalnych. Tłoczona na zimno z oliwek zbieranych już we wrześniu, zaledwie kilka godzin po zbiorze. Naturalnie zawiera polifenole oraz inne związki bioaktywne i cenne składniki odżywcze.",
    defaultImage: "/img/Produkty/Koroneiko.webp",
    acidity: "< 0.20%",
    harvest: "Wrzesień",
    origin: "Dolina Arkadii, Grecja",
    tastingNotes: [
      "Świeżo skoszona trawa",
      "Pomidor",
      "Migdały",
      "Banan",
      "Czerwone jabłko",
      "Owoce tropikalne"
    ],
    sensoryProfile: [
      { label: "Owocowość", value: 90 },
      { label: "Intensywność", value: 65 },
      { label: "Pikantność", value: 30 }
    ],
    pairings: "Do picia na surowo w celach zdrowotnych, do wyrazistych sałat i świeżego pieczywa."
  },
  {
    id: "manaki-early-harvest",
    slug: "manaki-early-harvest",
    name: "Manaki Early Harvest",
    edition: "Butelka 500 ml",
    volume: "500 ml",
    variety: "Odmiana Manaki",
    badge: "Limitowana Edycja",
    tagline: "Odmiana Manaki w wersji wczesnego zbioru.",
    description:
      "Elegancka oliwa extra virgin o umiarkowanej owocowości, niskiej goryczy i delikatnej pikantności. Jej subtelny profil aromatyczny łączy nuty zielonego migdała, dojrzałego banana i rumianku. Tłoczona na zimno z wcześnie zbieranych oliwek, zaledwie kilka godzin po zbiorze. Naturalnie zawiera polifenole oraz inne związki bioaktywne i cenne składniki odżywcze.",
    defaultImage: "/img/Produkty/Manaki-2.webp",
    acidity: "",
    harvest: "Wrzesień - Październik",
    origin: "Dolina Arkadii, Grecja",
    tastingNotes: ["Zielony migdał", "Dojrzały banan", "Rumianek"],
    sensoryProfile: [
      { label: "Owocowość", value: 70 },
      { label: "Intensywność", value: 50 },
      { label: "Pikantność", value: 30 }
    ],
    pairings: "Białe ryby, carpaccio z przegrzebków, sałatki."
  },
  {
    id: "koroneiko-early-harvest",
    slug: "koroneiko-early-harvest",
    name: "Koroneiko Early Harvest",
    edition: "Butelka 500 ml",
    volume: "500 ml",
    variety: "Odmiana Koroneiki",
    badge: "Bestseller",
    tagline: "Klasyczna grecka odmiana w intensywnej odsłonie wczesnego zbioru.",
    description:
      "Wyrazista oliwa extra virgin o zielonym charakterze, zdecydowanej goryczy i przyjemnie pikantnym finiszu. W jej aromacie dominują świeżo skoszona trawa, karczoch, skórka pomidora i zielonego orzecha. Tłoczona na zimno z wcześnie zbieranych oliwek, zaledwie kilka godzin po zbiorze. Naturalnie zawiera polifenole oraz inne związki bioaktywne i cenne składniki odżywcze.",
    defaultImage: "/img/Produkty/Koroneiko-2.webp",
    acidity: "",
    harvest: "Październik - Listopad",
    origin: "Dolina Arkadii, Grecja",
    tastingNotes: ["Świeżo skoszona trawa", "Karczoch", "Skórka pomidora", "Zielony orzech"],
    sensoryProfile: [
      { label: "Owocowość", value: 75 },
      { label: "Intensywność", value: 85 },
      { label: "Pikantność", value: 85 }
    ],
    pairings: "Dojrzałe pomidory, pieczywo na zakwasie, grillowane mięsa."
  },
  {
    id: "manaki",
    slug: "manaki",
    name: "Manaki",
    edition: "Butelka 750 ml",
    volume: "750 ml",
    variety: "Odmiana Manaki",
    badge: "Aksamitna • Łagodna",
    tagline: "Aksamitna i łagodna, z subtelnymi nutami dojrzałych owoców.",
    description:
      "Delikatna oliwa extra virgin z odmiany Manaki, powstająca z regularnego, całorocznego zbioru, bez selekcji charakterystycznej dla limitowanych edycji Early Harvest. Jej łagodny profil z subtelnymi nutami owoców tropikalnych i czerwonego jabłka sprawia, że jest doskonałą propozycją na początek przygody z wysokiej jakości oliwą oraz dla osób preferujących mniej intensywne smaki. To podstawowa linia Iatridis Estate stworzona do codziennego wykorzystania w kuchni śródziemnomorskiej. Naturalnie zawiera polifenole oraz inne związki bioaktywne i cenne składniki odżywcze.",
    defaultImage: "/img/Produkty/Manaki.webp",
    acidity: "",
    harvest: "Całoroczny",
    origin: "Dolina Arkadii, Grecja",
    tastingNotes: ["Owoce tropikalne", "Czerwone jabłko"],
    sensoryProfile: [
      { label: "Owocowość", value: 75 },
      { label: "Intensywność", value: 40 },
      { label: "Pikantność", value: 20 }
    ],
    pairings: "Świeże sery feta, ryby, delikatne zupy krem."
  },
  {
    id: "manaki-5l",
    slug: "manaki-5l",
    name: "Manaki – 5 Litrów",
    edition: "Puszka 5000 ml",
    volume: "5000 ml",
    variety: "Odmiana Manaki",
    badge: "Ekonomiczny Wybór",
    tagline: "Najbardziej ekonomiczny format do codziennego gotowania.",
    description:
      "Łagodna i uniwersalna oliwa extra virgin z odmiany Manaki w dużym, 5-litrowym opakowaniu chroniącym oliwę przed dostępem światła. Jej delikatny profil sprawia, że doskonale sprawdza się w codziennej kuchni — zarówno na zimno, jak i podczas przygotowywania potraw. Idealny wybór dla rodzin, restauracji i szefów kuchni, którzy potrzebują większej ilości dobrej greckiej oliwy do regularnego wykorzystania. Naturalnie zawiera polifenole oraz inne związki bioaktywne i cenne składniki odżywcze.",
    defaultImage: "/img/Produkty/Manaki-5l.png",
    acidity: "",
    harvest: "Całoroczny",
    origin: "Dolina Arkadii, Grecja",
    tastingNotes: ["Owoce tropikalne", "Czerwone jabłko", "Świeże zioła"],
    sensoryProfile: [
      { label: "Owocowość", value: 75 },
      { label: "Intensywność", value: 40 },
      { label: "Pikantność", value: 20 }
    ],
    pairings: "Do sałatek, pieczenia, marynat i codziennego gotowania."
  }
];

export const SHOP_SECTIONS = [
  {
    id: "limited",
    title: "Limited Edition",
    description:
      "Jest taki moment we wrześniu, na który czeka się cały rok. Każdego sezonu przychodzi w innym dniu — decydują pogoda, opady i dojrzałość owoców. To trochę jak ruletka: trzeba uchwycić idealny moment, gdy oliwki są jeszcze intensywnie zielone. Z nich powstaje September Harvest — limitowana oliwa o wyjątkowym charakterze, będąca zapisem konkretnego sezonu.",
    slugs: ["september-harvest"],
    layout: "single"
  },
  {
    id: "premium",
    title: "Premium Edition",
    description:
      "Wczesny zbiór. Wyselekcjonowane partie. Wyjątkowy charakter. Oliwy Manaki i Koroneiko powstające z wcześnie zbieranych owoców w sercu Arkadii. Każda z nich oferuje własną harmonię owocowości, goryczy i pikantności — od subtelnego Manaki po intensywne Koroneiko.",
    slugs: ["manaki-early-harvest", "koroneiko-early-harvest"],
    layout: "grid"
  },
  {
    id: "basic",
    title: "Basic Edition",
    description:
      "Łagodna. Aksamitna. Na każdy dzień. Grecka oliwa extra virgin z odmiany Manaki o delikatnym, harmonijnym profilu, stworzona do codziennego wykorzystania w kuchni. Dostępna w klasycznej butelce oraz ekonomicznym formacie 5 L — idealnym dla rodzin i gastronomii.",
    slugs: ["manaki", "manaki-5l"],
    layout: "grid"
  }
];

export function stripHtml(value) {
  if (typeof value !== "string") return "";
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function sanitizeSensoryProfile(profile) {
  if (!Array.isArray(profile)) return null;
  return profile
    .map((item) => {
      const label = typeof item?.label === "string" ? item.label.trim() : "";
      const rawVal = Number(item?.value);
      const clampedVal = Number.isNaN(rawVal) ? 0 : Math.max(0, Math.min(100, Math.round(rawVal)));
      return { label, value: clampedVal };
    })
    .filter((item) => item.label.length > 0);
}

export function sanitizeTastingNotes(notes) {
  if (!Array.isArray(notes)) return null;
  return notes
    .map((note) => (typeof note === "string" ? note.trim() : ""))
    .filter((note) => note.length > 0);
}

export function parseKolonakiMeta(metaEntries) {
  if (!Array.isArray(metaEntries)) return null;
  const entry = metaEntries.find((item) => item?.key === KOLONAKI_META_KEY);
  if (!entry || !entry.value) return null;

  try {
    const parsed = typeof entry.value === "string" ? JSON.parse(entry.value) : entry.value;
    if (!parsed || typeof parsed !== "object") return null;

    const normalized = {};
    const stringFields = ["name", "variety", "tagline", "description", "volume", "acidity", "harvest", "origin"];
    stringFields.forEach((field) => {
      if (typeof parsed[field] === "string") {
        normalized[field] = parsed[field];
      }
    });

    if (Array.isArray(parsed.tastingNotes)) {
      normalized.tastingNotes = sanitizeTastingNotes(parsed.tastingNotes);
    }

    if (Array.isArray(parsed.sensoryProfile)) {
      normalized.sensoryProfile = sanitizeSensoryProfile(parsed.sensoryProfile);
    }

    return normalized;
  } catch {
    return null;
  }
}

export function findLocalDefaultBySlug(slug) {
  return LOCAL_PRODUCTS_META.find((item) => item.slug === slug) || null;
}

export function buildEditorStateFromWooProduct(wooProduct) {
  const localDefault = findLocalDefaultBySlug(wooProduct.slug);
  const customMeta = parseKolonakiMeta(wooProduct.meta_data);
  const fallbackDescription = stripHtml(wooProduct.description || wooProduct.short_description || "");

  const sensoryProfile =
    customMeta?.sensoryProfile ??
    (localDefault?.sensoryProfile
      ? localDefault.sensoryProfile.map((item) => ({ ...item }))
      : DEFAULT_SENSORY_PROFILE.map((item) => ({ ...item })));

  const tastingNotes =
    customMeta?.tastingNotes ??
    (localDefault?.tastingNotes ? [...localDefault.tastingNotes] : []);

  return {
    name: customMeta?.name || localDefault?.name || wooProduct.name || "",
    regular_price: wooProduct.regular_price || wooProduct.price || "",
    stock_quantity:
      wooProduct.manage_stock && wooProduct.stock_quantity !== null && wooProduct.stock_quantity !== undefined
        ? String(wooProduct.stock_quantity)
        : "",
    variety: customMeta?.variety ?? localDefault?.variety ?? "",
    tagline: customMeta?.tagline ?? localDefault?.tagline ?? "",
    description: customMeta?.description ?? localDefault?.description ?? fallbackDescription,
    volume: customMeta?.volume ?? localDefault?.volume ?? "",
    acidity: customMeta?.acidity ?? localDefault?.acidity ?? "",
    harvest: customMeta?.harvest ?? localDefault?.harvest ?? "",
    origin: customMeta?.origin ?? localDefault?.origin ?? "Dolina Arkadii, Grecja",
    tastingNotes,
    sensoryProfile
  };
}

export function mergeStorefrontProduct(localMeta, wpMatch) {
  if (!wpMatch) {
    return { ...localMeta, price: 0, priceFormatted: "Brak ceny" };
  }

  const rawPrice = Number(
    (wpMatch.price || "0")
      .replace(/&nbsp;/g, "")
      .replace(/&#160;/g, "")
      .replace(/[^0-9,-]+/g, "")
      .replace(",", ".")
  );

  const customMeta = parseKolonakiMeta(wpMatch.metaData);

  const merged = {
    ...localMeta,
    wpId: wpMatch.id,
    wpDatabaseId: wpMatch.databaseId,
    name: customMeta?.name || localMeta.name || wpMatch.name,
    variety: customMeta?.variety !== undefined ? customMeta.variety : localMeta.variety,
    tagline: customMeta?.tagline !== undefined ? customMeta.tagline : localMeta.tagline,
    description: customMeta?.description !== undefined ? customMeta.description : localMeta.description,
    volume: customMeta?.volume !== undefined ? customMeta.volume : localMeta.volume,
    acidity: customMeta?.acidity !== undefined ? customMeta.acidity : localMeta.acidity,
    harvest: customMeta?.harvest !== undefined ? customMeta.harvest : localMeta.harvest,
    origin: customMeta?.origin !== undefined ? customMeta.origin : localMeta.origin,
    tastingNotes: customMeta?.tastingNotes ?? localMeta.tastingNotes,
    sensoryProfile: customMeta?.sensoryProfile ?? localMeta.sensoryProfile,
    price: rawPrice,
    priceFormatted: rawPrice.toFixed(2).replace(".", ",") + " zł",
    image: localMeta.defaultImage || wpMatch.image?.sourceUrl,
    stockQuantity: wpMatch.stockQuantity,
    stockStatus: wpMatch.stockStatus,
    manageStock: wpMatch.manageStock
  };

  return merged;
}
