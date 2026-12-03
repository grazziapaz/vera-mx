import type { PetKind, Placement } from "./types";
import { median } from "./stats";

type Spec = {
  name: string;
  alcaldia: string;
  ppm: number;
  noise: number;
  water: number;
  n: number;
  avalFree: number;
  gaps: number[];
  m2: Record<number, number>;
};

const SPECS: Spec[] = [
  {
    name: "Polanco",
    alcaldia: "Miguel Hidalgo",
    ppm: 468,
    noise: 36,
    water: 2.6,
    n: 20,
    avalFree: 16,
    gaps: [...fill(9, -0.056), ...fill(2, -0.051), ...fill(9, -0.045)],
    m2: { 1: 54, 2: 55, 3: 102 },
  },
  {
    name: "Condesa",
    alcaldia: "Cuauhtémoc",
    ppm: 412,
    noise: 42,
    water: 2.1,
    n: 18,
    avalFree: 15,
    gaps: [...fill(8, -0.055), ...fill(2, -0.042), ...fill(8, -0.036)],
    m2: { 1: 58, 2: 62, 3: 96 },
  },
  {
    name: "Roma Norte",
    alcaldia: "Cuauhtémoc",
    ppm: 389,
    noise: 39,
    water: 2.3,
    n: 16,
    avalFree: 12,
    gaps: [...fill(5, -0.056), ...fill(2, -0.04), ...fill(2, -0.034), ...fill(7, -0.02)],
    m2: { 1: 56, 2: 66, 3: 94 },
  },
  {
    name: "Juárez",
    alcaldia: "Cuauhtémoc",
    ppm: 371,
    noise: 44,
    water: 1.9,
    n: 16,
    avalFree: 13,
    gaps: [...fill(7, -0.04), ...fill(2, -0.028), ...fill(7, -0.02)],
    m2: { 1: 52, 2: 69, 3: 92 },
  },
  {
    name: "Escandón",
    alcaldia: "Miguel Hidalgo",
    ppm: 338,
    noise: 35,
    water: 2.4,
    n: 16,
    avalFree: 6,
    gaps: [...fill(5, -0.036), ...fill(2, -0.031), ...fill(2, -0.021), ...fill(7, -0.01)],
    m2: { 1: 60, 2: 76, 3: 100 },
  },
  {
    name: "Del Valle",
    alcaldia: "Benito Juárez",
    ppm: 322,
    noise: 40,
    water: 2.0,
    n: 16,
    avalFree: 13,
    gaps: [...fill(3, -0.04), ...fill(4, -0.02), ...fill(2, -0.016), ...fill(7, -0.008)],
    m2: { 1: 62, 2: 79, 3: 108 },
  },
  {
    name: "Narvarte",
    alcaldia: "Benito Juárez",
    ppm: 296,
    noise: 37,
    water: 1.6,
    n: 14,
    avalFree: 5,
    gaps: [...fill(6, -0.018), ...fill(2, -0.012), ...fill(6, -0.006)],
    m2: { 1: 64, 2: 86, 3: 110 },
  },
  {
    name: "Cuauhtémoc",
    alcaldia: "Cuauhtémoc",
    ppm: 281,
    noise: 43,
    water: 1.8,
    n: 10,
    avalFree: 6,
    gaps: [...fill(4, -0.014), ...fill(2, -0.008), ...fill(4, -0.002)],
    m2: { 1: 58, 2: 91, 3: 104 },
  },
];

function fill(count: number, value: number): number[] {
  return Array.from({ length: count }, () => value);
}

type PetPlan = { pet: PetKind; rate: number; count: number; colonia?: string };

const PET_PLANS: PetPlan[] = [
  { pet: "dog_lt15", rate: 0.084, count: 4, colonia: "Juárez" },
  { pet: "deposit", rate: 0.02, count: 8 },
  { pet: "cats", rate: 0.046, count: 8 },
  { pet: "dog_lt15", rate: 0.079, count: 5 },
  { pet: "dog_gt15", rate: 0.121, count: 19 },
];

function daysList(): number[] {
  const days: number[] = [];
  for (let i = 0; i < 8; i++) days.push(6);
  for (let i = 0; i < 54; i++) days.push(12 + (i % 7));
  for (let i = 0; i < 8; i++) days.push(19);
  for (let i = 0; i < 12; i++) days.push(21 + (i % 4));
  for (let i = 0; i < 22; i++) days.push(25 + (i % 4));
  for (let i = 0; i < 12; i++) days.push(32 + (i % 6));
  for (let i = 0; i < 6; i++) days.push(42 + i);
  for (let i = 0; i < 4; i++) days.push(55 + i * 4);
  return days;
}

function iso(index: number): string {
  const start = Date.UTC(2026, 5, 1);
  const day = Math.round((index / 125) * 182);
  return new Date(start + day * 86400000).toISOString().slice(0, 10);
}

function askingFor(closed: number, gap: number): number {
  const guess = Math.round(closed / (1 + gap));
  let best = Math.max(guess, 1);
  let bestErr = Infinity;
  for (let asking = guess - 40; asking <= guess + 40; asking++) {
    if (asking <= 0) continue;
    const err = Math.abs((closed - asking) / asking - gap);
    if (err < bestErr) {
      bestErr = err;
      best = asking;
    }
  }
  return best;
}

function scaleRent(rows: Placement[], ppm: number) {
  const med = median(rows.map((row) => row.closed / row.m2));
  if (!med) return;
  const factor = ppm / med;
  for (const row of rows) row.closed = Math.max(1, Math.round(row.closed * factor));
}

export function buildSamplePlacements(furnMult = 1.142): Placement[] {
  const rows: Placement[] = [];
  for (const spec of SPECS) {
    for (let i = 0; i < spec.n; i++) {
      const bedrooms = [2, 1, 2, 3, 2, 1][i % 6];
      const m2 = spec.m2[bedrooms];
      rows.push({
        id: `S-${spec.name.slice(0, 3).toUpperCase()}-${i + 1}`,
        colonia: spec.name,
        alcaldia: spec.alcaldia,
        bedrooms,
        furnished: "none",
        signedOn: iso(rows.length),
        m2,
        asking: spec.ppm * m2,
        closed: spec.ppm * m2,
        daysToLease: 19,
        pet: "none",
        avalFree: i < spec.avalFree,
        nightNoise: spec.noise + ((i % 5) - 2) * 0.4,
        waterBar: spec.water,
        source: "sample",
        channel: "employer",
        petHousehold: "none",
        furnishPlan: "as-is",
      });
    }
  }

  const locked = new Set<string>();
  for (const spec of SPECS) {
    rows
      .filter((row) => row.colonia === spec.name && row.bedrooms === 2)
      .slice(0, 2)
      .forEach((row) => locked.add(row.id));
  }

  const takeHost = (colonia?: string) =>
    rows.find(
      (row) =>
        row.bedrooms === 2 &&
        !locked.has(row.id) &&
        row.pet === "none" &&
        (colonia ? row.colonia === colonia : row.colonia !== "Juárez"),
    );

  for (const plan of PET_PLANS) {
    let placed = 0;
    while (placed < plan.count) {
      const host = takeHost(plan.colonia);
      if (!host) break;
      const comp = rows.find(
        (row) => locked.has(row.id) && row.pet === "none" && row.colonia === host.colonia && row.bedrooms === 2,
      );
      host.pet = plan.pet;
      host.closed = Math.round((comp?.closed ?? host.closed) * (1 + plan.rate));
      locked.add(host.id);
      placed += 1;
    }
  }

  rows
    .filter((row) => row.bedrooms === 2 && row.pet === "none" && !locked.has(row.id))
    .forEach((row) => {
      row.furnished = "semi";
    });

  const furnishingPool = rows.filter((row) => row.bedrooms !== 2);
  furnishingPool.slice(0, 28).forEach((row) => {
    row.furnished = "full";
    row.closed = Math.round(row.closed * furnMult);
  });
  furnishingPool.slice(28).forEach((row, index) => {
    row.furnished = "semi";
    if (index < 10) {
      row.pet = index % 2 === 0 ? "cats" : "dog_lt15";
      row.closed = Math.round(row.closed * (index % 2 === 0 ? 1.046 : 1.079));
    }
  });

  for (const spec of SPECS) {
    scaleRent(
      rows.filter((row) => row.colonia === spec.name),
      spec.ppm,
    );
  }

  const juarezBase = 371 * 69;
  const juarezRows = rows.filter((row) => row.colonia === "Juárez");
  const juarezPets = juarezRows.filter((row) => row.bedrooms === 2 && row.pet === "dog_lt15");
  const juarezComps = juarezRows.filter((row) => row.bedrooms === 2 && row.pet === "none");
  for (const row of juarezComps) row.closed = juarezBase;
  for (const row of juarezPets) row.closed = Math.round(juarezBase * 1.084);
  const fixed = new Set([...juarezPets, ...juarezComps]);
  const originals = new Map(juarezRows.map((row) => [row, row.closed]));
  let low = 0.85;
  let high = 1.15;
  for (let pass = 0; pass < 22; pass++) {
    const mid = (low + high) / 2;
    for (const row of juarezRows) {
      if (fixed.has(row)) continue;
      row.closed = Math.max(1, Math.round((originals.get(row) ?? row.closed) * mid));
    }
    const med = median(juarezRows.map((row) => row.closed / row.m2));
    if (med > 371) high = mid;
    else low = mid;
  }

  const days = daysList().sort((a, b) => b - a);
  const slowFirst = [...rows].sort((a, b) => {
    const score = (row: Placement) => (row.colonia === "Polanco" ? 0 : row.colonia === "Condesa" ? 1 : row.colonia === "Roma Norte" ? 2 : 3);
    return score(a) - score(b);
  });
  slowFirst.forEach((row, index) => {
    row.daysToLease = days[index] ?? 16;
  });

  let cursor = 0;
  for (const spec of SPECS) {
    const group = rows.filter((row) => row.colonia === spec.name);
    const byGapOrder = [...group].sort((a, b) => b.daysToLease - a.daysToLease);
    byGapOrder.forEach((row, index) => {
      const gap = spec.gaps[Math.min(index, spec.gaps.length - 1)];
      row.asking = askingFor(row.closed, gap);
      row.signedOn = iso(cursor);
      cursor += 1;
    });
  }

  rows.forEach((row, index) => {
    row.id = `S-${String(index + 1).padStart(3, "0")}`;
    row.channel = index % 5 === 0 ? "direct" : "employer";
    row.furnishPlan = "as-is";
    const drift = ((index % 5) - 2) * 0.2;
    const spec = SPECS.find((item) => item.name === row.colonia)!;
    row.nightNoise = Math.round((spec.noise + drift) * 10) / 10;
    if (index % 2 === 0) row.nightNoise = spec.noise;
  });

  let seenPets = 0;
  for (const row of rows) {
    if (row.pet === "none") {
      row.petHousehold = "none";
      continue;
    }
    seenPets += 1;
    row.petHousehold = seenPets % 3 === 0 ? "multiple" : "single";
  }

  return rows;
}

export function inDateRange(date: string, range: string): boolean {
  if (range === "jun-aug") return date >= "2026-06-01" && date <= "2026-08-31";
  if (range === "sep-nov") return date >= "2026-09-01" && date <= "2026-11-30";
  if (range === "q3") return date >= "2026-07-01" && date <= "2026-09-30";
  if (range === "jun-nov") return date >= "2026-06-01" && date <= "2026-11-30";
  return date >= "2026-06-01" && date <= "2026-12-31";
}

function furnishedPremium(rows: Placement[]): number {
  const full = rows.filter((row) => row.furnished === "full").map((row) => row.closed / row.m2);
  const none = rows.filter((row) => row.furnished === "none").map((row) => row.closed / row.m2);
  const base = median(none);
  if (!base || full.length === 0) return 0;
  return median(full) / base - 1;
}

let cached: Placement[] | null = null;

export function samplePlacements(): Placement[] {
  if (cached) return cached;
  let bestRows = buildSamplePlacements(1.142);
  let bestErr = Math.abs(furnishedPremium(bestRows) - 0.142);
  for (let step = 0; step <= 40; step++) {
    const mult = 1.08 + step * 0.002;
    const rows = buildSamplePlacements(mult);
    const err = Math.abs(furnishedPremium(rows) - 0.142);
    if (err < bestErr) {
      bestErr = err;
      bestRows = rows;
    }
  }
  cached = bestRows;
  return cached;
}
