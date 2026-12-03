import type { Lang } from "./lang";

export type Severity = "minor" | "fix" | "dealbreaker";
export type CheckState = "pass" | "issue" | "na";

export type VisitIssue = {
  id: string;
  check: string;
  status: CheckState | null;
  reason: string;
  note: string;
  photos: number;
  severity: Severity | null;
  resolved: boolean;
  reading: number | null;
};

export const CHECKS = ["water", "hot-water", "internet", "windows", "washer", "noise"] as const;

export function blankIssue(check: string, status: CheckState | null = null): VisitIssue {
  const reading = check === "water" ? 2.2 : check === "hot-water" ? 35 : check === "internet" ? 398 : check === "noise" ? 38 : null;
  return { id: check, check, status, reason: "", note: "", photos: check === "water" ? 1 : 0, severity: null, resolved: false, reading };
}

export function defaultIssues(): VisitIssue[] {
  return [
    blankIssue("water"),
    { ...blankIssue("hot-water", "pass"), reading: 35 },
    { ...blankIssue("internet", "pass"), reading: 398 },
    blankIssue("windows"),
    blankIssue("washer"),
    blankIssue("noise"),
  ];
}

export function openIssues(items: VisitIssue[]): VisitIssue[] {
  return items.filter((item) => item.status === "issue" || item.check === "general");
}

const en = {
  pass: "Pass",
  issue: "Issue",
  na: "N/A",
  of18: (n: number) => `${n} of 18 checks`,
  items: (n: number) => `${n} ITEMS SO FAR`,
  building: (n: number) => `${n} building, on file`,
  unit: (n: number) => `${n} unit, today`,
  toGo: (n: number) => `${n} to go`,
  onFile: "BUILDING · ON FILE SINCE 12 NOV",
  show5: "Show 5",
  buildingLine: "Structure 1962 · landlord and deed · piped gas · cistern + tank · sun 09:00–13:30",
  unitToday: "UNIT · TODAY",
  hide: "Hide",
  more: "+ 7 more done · SHOW",
  now: (n: number) => `CHECK ${n} OF 18 · NOW`,
  saved: (n: number) => `CHECK ${n} OF 18 · SAVED`,
  note: "Note",
  notePh: "What you saw",
  photo: (n: number) => `Photo · ${n}`,
  severity: "Severity",
  minor: "Minor",
  fix: "Needs fix before move-in",
  dealbreaker: "Dealbreaker",
  summary: "Flagged issues",
  noneYet: "No issues yet.",
  general: "Flag an issue",
  generalHint: "Anything not on the list. Humidity, pests, a gas smell.",
  add: "Add issue",
  next: "Next check",
  notOnFile: "BUILDING · NOT ON FILE",
  buildingMissing: "No deed, services, or structure on file yet.",
  finish: "Finish this stop",
  backToRoute: "Back to route",
  noiseNow: "Night noise only. Windows closed.",
  known: "Known issues",
  toFix: "Landlord to fix",
  fixed: "Fixed",
  resolved: "Resolved",
  perListing: "Issues per listing",
  perListingBody: "0.9 on the fictional sample of 126 placements. Groups under 8 are hidden.",
  common: "Common issues",
  thisVisit: "This visit",
  sample: "SAMPLE",
  checks: {
    water: { label: "Water pressure", hint: "Shower on full, gauge on the kitchen tap. Pump running.", unit: "bar" },
    "hot-water": { label: "Hot water to tap", hint: "Time from cold to hot at the kitchen tap.", unit: "s" },
    internet: { label: "Internet speed test", hint: "Down and up, three samples if the line is jumpy.", unit: "Mbps" },
    windows: { label: "Open every window", hint: "Open, close, and lock each one.", unit: "" },
    washer: { label: "Washer hookup", hint: "Drain, outlet, and space for a machine.", unit: "" },
    noise: { label: "Night noise, bedroom", hint: "Windows closed, around 22:00.", unit: "dB" },
  } as Record<string, { label: string; hint: string; unit: string }>,
  reasons: {
    low: "Below 1.5 bar",
    pump: "Pump off",
    noneWater: "No pressure",
    noneHot: "No hot water",
    slow: "Takes more than 2 min",
    lukewarm: "Lukewarm",
    boiler: "Boiler off",
    slowNet: "Too slow",
    down: "No connection",
    unstable: "Drops out",
    close: "Won't close",
    lock: "Won't lock",
    glass: "Broken glass",
    screen: "No screen",
    noneHook: "No hookup",
    drain: "No drain",
    outlet: "No outlet",
    above: "Above the quiet line",
    source: "A specific source",
    humidity: "Humidity",
    pests: "Pests",
    gas: "Gas smell",
    other: "Something else",
  } as Record<string, string>,
  reasonIds: {
    water: ["low", "pump", "noneWater"],
    "hot-water": ["noneHot", "slow", "lukewarm", "boiler"],
    internet: ["slowNet", "down", "unstable"],
    windows: ["close", "lock", "glass", "screen"],
    washer: ["noneHook", "drain", "outlet"],
    noise: ["above", "source"],
    general: ["humidity", "pests", "gas", "other"],
  } as Record<string, string[]>,
};

const es: typeof en = {
  pass: "Pasa",
  issue: "Falla",
  na: "N/A",
  of18: (n) => `${n} de 18 revisiones`,
  items: (n) => `${n} DATOS HASTA AHORA`,
  building: (n) => `${n} del edificio, en archivo`,
  unit: (n) => `${n} del depto, hoy`,
  toGo: (n) => `${n} pendientes`,
  onFile: "EDIFICIO · EN ARCHIVO DESDE EL 12 NOV",
  show5: "Ver 5",
  buildingLine: "Estructura 1962 · casero y escritura · gas natural · cisterna y tinaco · sol 09:00–13:30",
  unitToday: "DEPARTAMENTO · HOY",
  hide: "Ocultar",
  more: "+ 7 ya hechas · VER",
  now: (n) => `REVISIÓN ${n} DE 18 · AHORA`,
  saved: (n) => `REVISIÓN ${n} DE 18 · GUARDADA`,
  note: "Nota",
  notePh: "Lo que viste",
  photo: (n) => `Foto · ${n}`,
  severity: "Gravedad",
  minor: "Menor",
  fix: "Hay que arreglarlo antes de la mudanza",
  dealbreaker: "Impide el trato",
  summary: "Fallas marcadas",
  noneYet: "Todavía no hay fallas.",
  general: "Marcar una falla",
  generalHint: "Algo que no está en la lista. Humedad, plagas, olor a gas.",
  add: "Agregar falla",
  next: "Siguiente revisión",
  notOnFile: "EDIFICIO · NO ESTÁ EN ARCHIVO",
  buildingMissing: "Todavía no hay escritura, servicios ni estructura en el archivo.",
  finish: "Terminar esta parada",
  backToRoute: "Volver a la ruta",
  noiseNow: "Solo ruido nocturno. Ventanas cerradas.",
  known: "Fallas conocidas",
  toFix: "Lo arregla el casero",
  fixed: "Arreglado",
  resolved: "Resuelto",
  perListing: "Fallas por anuncio",
  perListingBody: "0.9 en la muestra ficticia de 126 colocaciones. Los grupos de menos de 8 se ocultan.",
  common: "Fallas frecuentes",
  thisVisit: "Esta visita",
  sample: "MUESTRA",
  checks: {
    water: { label: "Presión de agua", hint: "Regadera abierta, medidor en la llave de la cocina. La bomba está prendida.", unit: "bar" },
    "hot-water": { label: "Agua caliente en la llave", hint: "Tiempo de fría a caliente en la llave de la cocina.", unit: "s" },
    internet: { label: "Prueba de internet", hint: "Bajada y subida. Tres muestras si la línea se corta.", unit: "Mbps" },
    windows: { label: "Abrir cada ventana", hint: "Abre, cierra y ponle seguro a cada una.", unit: "" },
    washer: { label: "Preparación para lavadora", hint: "Desagüe, contacto y espacio para la máquina.", unit: "" },
    noise: { label: "Ruido nocturno, recámara", hint: "Ventanas cerradas, alrededor de las 22:00.", unit: "dB" },
  },
  reasons: {
    low: "Menos de 1.5 bar",
    pump: "Bomba apagada",
    noneWater: "No hay presión",
    noneHot: "No hay agua caliente",
    slow: "Tarda más de 2 min",
    lukewarm: "Tibia",
    boiler: "Boiler apagado",
    slowNet: "Muy lento",
    down: "Sin conexión",
    unstable: "Se corta",
    close: "No cierra",
    lock: "No tiene seguro",
    glass: "Vidrio roto",
    screen: "Sin mosquitero",
    noneHook: "No hay preparación",
    drain: "No hay desagüe",
    outlet: "No hay contacto",
    above: "Arriba de lo quieto",
    source: "Una fuente concreta",
    humidity: "Humedad",
    pests: "Plagas",
    gas: "Olor a gas",
    other: "Otra cosa",
  },
  reasonIds: en.reasonIds,
};

export const issueCopy: Record<Lang, typeof en> = { en, es };

export const SAMPLE_ISSUES: { check: string; reason: string; n: number }[] = [
  { check: "windows", reason: "lock", n: 24 },
  { check: "hot-water", reason: "slow", n: 17 },
  { check: "noise", reason: "above", n: 14 },
  { check: "washer", reason: "drain", n: 9 },
];

export function issueLabel(item: VisitIssue, lang: Lang): string {
  const copy = issueCopy[lang];
  const check = copy.checks[item.check]?.label ?? (item.check === "general" ? copy.general : item.check);
  const reason = item.reason ? copy.reasons[item.reason] : "";
  return reason ? `${check} · ${reason}` : check;
}

export function severityLabel(severity: Severity | null, lang: Lang): string {
  const copy = issueCopy[lang];
  if (severity === "fix") return copy.fix;
  if (severity === "dealbreaker") return copy.dealbreaker;
  return copy.minor;
}
