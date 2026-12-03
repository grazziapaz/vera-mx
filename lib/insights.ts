import { inDateRange, samplePlacements } from "./sample";
import type { Lang } from "./lang";
import { median, round1 } from "./stats";
import type { Channel, DateRange, InsightFilters, PetKind, Placement } from "./types";
import { MIN_GROUP } from "./types";

export type GroupStat = {
  label: string;
  n: number;
  value: number;
};

export type InsightModel = {
  n: number;
  sampleCount: number;
  recordedCount: number;
  askingGap: number | null;
  daysToLease: number | null;
  furnishedPremium: number | null;
  furnishedN: number;
  avalFreeShare: number | null;
  pet: {
    headline: number | null;
    extraMxn: number | null;
    withPets: number;
    splits: { key: PetKind; label: string; premium: number | null; n: number }[];
    household: { key: "single" | "multiple"; label: string; premium: number | null; n: number }[];
  };
  furnishGapMxn: number | null;
  rentPerM2: GroupStat[];
  gapByColonia: { label: string; gap: number; n: number }[];
  daysBuckets: { label: string; count: number; highlight: boolean }[];
  quality: { colonia: string; noise: number; water: number; avalFree: number; n: number }[];
  longMarketGap: number | null;
  hiddenNote: string | null;
  channels: { channel: Channel; label: string; n: number; medianClosed: number }[];
};

const PET_LABEL: Record<Exclude<PetKind, "none">, string> = {
  dog_gt15: "Dogs > 15 kg",
  dog_lt15: "Dogs < 15 kg",
  cats: "Cats only",
  deposit: "Pet deposit only",
};

export const DEFAULT_FILTERS: InsightFilters = {
  colonia: "all",
  bedrooms: "any",
  furnished: "any",
  range: "jun-dec",
  channel: "any",
};

export function applyFilters(rows: Placement[], filters: InsightFilters): Placement[] {
  return rows.filter((row) => {
    if (filters.colonia !== "all" && row.colonia !== filters.colonia) return false;
    if (filters.bedrooms !== "any" && row.bedrooms !== filters.bedrooms) return false;
    if (filters.furnished !== "any" && row.furnished !== filters.furnished) return false;
    if (filters.channel !== "any" && (row.channel ?? "employer") !== filters.channel) return false;
    if (!inDateRange(row.signedOn, filters.range)) return false;
    return true;
  });
}

function gap(row: Placement): number {
  if (!row.asking) return 0;
  return (row.closed - row.asking) / row.asking;
}

function premiumAgainst(petRows: Placement[], pool: Placement[]): { premium: number | null; extra: number | null; n: number } {
  const diffs: number[] = [];
  const pesos: number[] = [];
  for (const row of petRows) {
    const comps = pool.filter(
      (other) =>
        other.pet === "none" &&
        other.colonia === row.colonia &&
        other.bedrooms === row.bedrooms &&
        other.furnished === row.furnished,
    );
    if (comps.length === 0) continue;
    const base = median(comps.map((item) => item.closed));
    if (!base) continue;
    diffs.push((row.closed - base) / base);
    pesos.push(row.closed - base);
  }
  if (diffs.length < MIN_GROUP) return { premium: null, extra: null, n: diffs.length };
  return { premium: median(diffs), extra: median(pesos), n: diffs.length };
}

export function computeInsights(rows: Placement[]): InsightModel {
  const n = rows.length;
  const sampleCount = rows.filter((row) => row.source === "sample").length;
  const recordedCount = rows.filter((row) => row.source === "recorded").length;

  const askingGap = n >= MIN_GROUP ? median(rows.map(gap)) : null;
  const daysToLease = n >= MIN_GROUP ? median(rows.map((row) => row.daysToLease)) : null;
  const avalFreeShare = n >= MIN_GROUP ? rows.filter((row) => row.avalFree).length / n : null;

  const full = rows.filter((row) => row.furnished === "full");
  const unfurnished = rows.filter((row) => row.furnished === "none");
  const furnishedN = full.length + unfurnished.length;
  let furnishedPremium: number | null = null;
  if (full.length >= MIN_GROUP && unfurnished.length >= MIN_GROUP) {
    const fullMed = median(full.map((row) => row.closed / row.m2));
    const noneMed = median(unfurnished.map((row) => row.closed / row.m2));
    furnishedPremium = noneMed ? fullMed / noneMed - 1 : null;
  }
  const furnishGapMxn = furnishedPremium === null
    ? null
    : median(unfurnished.map((row) => row.closed)) * furnishedPremium;

  const twoBed = rows.filter((row) => row.bedrooms === 2);
  const petTwo = twoBed.filter((row) => row.pet !== "none");
  const headline = premiumAgainst(petTwo, twoBed);

  const household = (["single", "multiple"] as const).map((key) => {
    const subset = petTwo.filter((row) => (row.petHousehold ?? "single") === key);
    const stat = premiumAgainst(subset, twoBed);
    return { key, label: key === "single" ? "Single pet" : "Multiple pets", premium: stat.premium, n: subset.length };
  });

  const splits = (Object.keys(PET_LABEL) as (keyof typeof PET_LABEL)[]).map((key) => {
    const subset = petTwo.filter((row) => row.pet === key);
    const stat = premiumAgainst(subset, twoBed);
    return { key, label: PET_LABEL[key], premium: stat.premium, n: subset.length };
  });

  const order = ["Condesa", "Polanco", "Roma Norte", "Juárez", "Escandón", "Del Valle", "Narvarte", "Cuauhtémoc"];
  const colonias = [...new Set(rows.map((row) => row.colonia))].sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
  const rentPerM2: GroupStat[] = colonias
    .map((label) => {
      const group = rows.filter((row) => row.colonia === label);
      return { label, n: group.length, value: median(group.map((row) => row.closed / row.m2)) };
    })
    .filter((group) => group.n >= MIN_GROUP);

  const gapByColonia = colonias
    .map((label) => {
      const group = rows.filter((row) => row.colonia === label);
      return { label, n: group.length, gap: median(group.map(gap)) };
    })
    .filter((group) => group.n >= MIN_GROUP);

  const bucketDefs = [
    { label: "0", min: 0, max: 10 },
    { label: "10", min: 10, max: 20 },
    { label: "20", min: 20, max: 30 },
    { label: "30", min: 30, max: 40 },
    { label: "40", min: 40, max: 50 },
    { label: "50+", min: 50, max: 1000 },
  ];
  const daysBuckets = bucketDefs.map((bucket) => ({
    label: bucket.label,
    count: rows.filter((row) => row.daysToLease >= bucket.min && row.daysToLease < bucket.max).length,
    highlight: bucket.min >= 10 && bucket.min < 30,
  }));

  const quality = colonias
    .map((colonia) => {
      const group = rows.filter((row) => row.colonia === colonia);
      return {
        colonia,
        n: group.length,
        noise: median(group.map((row) => row.nightNoise)),
        water: median(group.map((row) => row.waterBar)),
        avalFree: group.filter((row) => row.avalFree).length / group.length,
      };
    })
    .filter((group) => group.n >= MIN_GROUP)
    .sort((a, b) => order.indexOf(a.colonia) - order.indexOf(b.colonia));

  const slow = rows.filter((row) => row.daysToLease > 30);
  const longMarketGap = slow.length >= MIN_GROUP ? median(slow.map(gap)) : null;

  const channels = (["employer", "direct"] as Channel[])
    .map((channel) => {
      const group = rows.filter((row) => (row.channel ?? "employer") === channel);
      return {
        channel,
        label: channel === "employer" ? "Employer" : "Direct renter",
        n: group.length,
        medianClosed: median(group.map((row) => row.closed)),
      };
    })
    .filter((group) => group.n >= MIN_GROUP);

  const hidden = colonias.filter((colonia) => rows.filter((row) => row.colonia === colonia).length < MIN_GROUP);
  const hiddenNote =
    hidden.length > 0 ? `Hidden, fewer than ${MIN_GROUP} placements: ${hidden.join(", ")}.` : null;

  return {
    n,
    sampleCount,
    recordedCount,
    askingGap,
    daysToLease,
    furnishedPremium,
    furnishedN,
    avalFreeShare,
    pet: {
      headline: headline.premium,
      extraMxn: headline.extra,
      withPets: rows.filter((row) => row.pet !== "none").length,
      splits: splits.filter((split) => split.n >= MIN_GROUP && split.premium !== null),
      household: household.filter((split) => split.n >= MIN_GROUP && split.premium !== null),
    },
    furnishGapMxn,
    rentPerM2,
    gapByColonia,
    daysBuckets,
    quality,
    longMarketGap,
    hiddenNote,
    channels,
  };
}

export function insightsFor(filters: InsightFilters, recorded: Placement[] = []): InsightModel {
  const shared = recorded.filter((row) => row.shared !== false);
  const merged = [...samplePlacements(), ...shared];
  return computeInsights(applyFilters(merged, filters));
}

export function rangeLabel(range: DateRange, lang: Lang = "en"): string {
  const es = lang === "es";
  if (range === "jun-aug") return es ? "jun – ago 2026" : "Jun – Aug 2026";
  if (range === "sep-nov") return es ? "sep – nov 2026" : "Sep – Nov 2026";
  if (range === "q3") return es ? "jul – sep 2026" : "Jul – Sep 2026";
  if (range === "jun-nov") return es ? "jun – nov 2026" : "Jun – Nov 2026";
  return es ? "jun – dic 2026" : "Jun – Dec 2026";
}

export function describe(model: InsightModel, lang: Lang = "en") {
  const es = lang === "es";
  const money = (n: number) => n.toLocaleString(es ? "es-MX" : "en-US");
  const petPct = model.pet.headline === null ? null : round1(model.pet.headline * 100);
  const extra = model.pet.extraMxn === null ? null : Math.round(model.pet.extraMxn);
  const furn = model.furnishedPremium === null ? null : round1(model.furnishedPremium * 100);
  const slow = model.longMarketGap === null ? null : Math.abs(round1(model.longMarketGap * 100));
  const loud = [...model.quality].sort((a, b) => b.noise - a.noise)[0];
  const quiet = [...model.quality].sort((a, b) => a.noise - b.noise)[0];
  if (es) return [
    { n: "01", title: "Mete a las mascotas en la banda", body: petPct === null ? "No hay suficientes colocaciones con mascota en este corte para ponerle precio." : `Una mascota suma cerca de ${Math.abs(petPct).toFixed(0)}% a la renta${extra === null ? "" : `, unos MXN ${money(extra)} al mes en un comparable de 2 recámaras`}. Sube la banda para hogares con mascota, o espera menos opciones.` },
    { n: "02", title: "Negocia después del día 30", body: slow === null ? "No hay suficientes anuncios con más de 30 días en este corte." : `Los anuncios con más de 30 días cierran cerca de ${slow.toFixed(0)}% debajo de lo pedido. Mariana debería abrir con eso.` },
    { n: "03", title: "Amueblado conviene en estancias cortas", body: furn === null ? "No hay suficientes casas amuebladas y sin amueblar en este corte." : `El amueblado completo suma ${furn.toFixed(0)}% a la renta${model.furnishGapMxn === null ? "" : `, unos MXN ${money(Math.round(model.furnishGapMxn))} al mes sobre un cierre típico sin amueblar`}. El paquete de Vera es MXN 1,800 o 3,400 al mes, o MXN 28,000 de compra.` },
    { n: "04", title: loud && quiet && loud.colonia !== quiet.colonia ? `${loud.colonia} es ruidosa, ${quiet.colonia} es quieta` : "Ruido en este corte", body: loud && quiet && loud.colonia !== quiet.colonia ? `Manda primero a quien le pese el ruido a ${quiet.colonia}; ${loud.colonia} gana cuando importa más el traslado.` : loud ? `El ruido nocturno mediano en ${loud.colonia} es ${Math.round(loud.noise)} dB. Compara otra colonia para ver cuál es más quieta.` : "Hacen falta al menos 8 colocaciones en dos colonias para comparar el ruido." },
  ];
  return [
    {
      n: "01",
      title: "Budget pets into the band",
      body:
        petPct === null
          ? "Not enough pet placements in this slice to price a premium."
          : `A dog adds about ${Math.abs(petPct).toFixed(0)}% to rent${extra === null ? "" : `, about MXN ${extra.toLocaleString("en-US")} a month on a comparable 2-bedroom`}. Raise the housing band for pet households, or expect fewer options.`,
    },
    {
      n: "02",
      title: "Negotiate past day 30",
      body:
        slow === null
          ? "Not enough listings past day 30 in this slice."
          : `Listings on the market over 30 days close about ${slow.toFixed(0)}% below asking. Mariana should lead with that.`,
    },
    {
      n: "03",
      title: "Furnished pays for short stays",
      body:
        furn === null
          ? "Not enough full and unfurnished homes in this slice."
          : `Full furnishing adds ${furn.toFixed(0)}% on rent${model.furnishGapMxn === null ? "" : `, about MXN ${Math.round(model.furnishGapMxn).toLocaleString("en-US")} a month on a typical unfurnished closing`}. Vera's furnish package is MXN 1,800 or 3,400 a month, or MXN 28,000 to buy.`,
    },
    {
      n: "04",
      title: loud && quiet && loud.colonia !== quiet.colonia ? `${loud.colonia} is loud, ${quiet.colonia} is quiet` : "Noise in this slice",
      body:
        loud && quiet && loud.colonia !== quiet.colonia
          ? `Send noise-sensitive tenants to ${quiet.colonia} first; ${loud.colonia} wins when the commute matters more.`
          : loud
            ? `${loud.colonia} median night noise is ${Math.round(loud.noise)} dB. Compare another colonia to see who is quieter.`
            : "Need at least 8 placements in two colonias to compare noise.",
    },
  ];
}
