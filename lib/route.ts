import { CHECKS, type VisitIssue } from "./issues";
import type { Lang } from "./lang";

export const STOP_IDS = ["zac-am", "panuco", "zac-night"] as const;
export type StopId = (typeof STOP_IDS)[number];
export type StopOutcome = "open" | "done" | "skipped" | "no-show" | "rescheduled";

export type RouteLog = {
  id: string;
  stopId: StopId;
  kind: StopOutcome;
  time: string;
};

export type RouteState = {
  order: StopId[];
  active: StopId;
  times: Record<StopId, string>;
  outcome: Record<StopId, StopOutcome>;
  offerNext: boolean;
  log: RouteLog[];
};

export type StopDef = {
  id: StopId;
  listingId: string;
  address: string;
  kind: "full" | "noise";
  buildingOnFile: boolean;
  priorBuilding: number;
  priorUnit: number;
};

export const STOPS: Record<StopId, StopDef> = {
  "zac-am": {
    id: "zac-am",
    listingId: "ZAG-CDMX-0412",
    address: "Calle Zacatecas, apt 2",
    kind: "full",
    buildingOnFile: true,
    priorBuilding: 5,
    priorUnit: 7,
  },
  panuco: {
    id: "panuco",
    listingId: "ZAG-CDMX-0388",
    address: "Calle Río Pánuco",
    kind: "full",
    buildingOnFile: false,
    priorBuilding: 0,
    priorUnit: 0,
  },
  "zac-night": {
    id: "zac-night",
    listingId: "ZAG-CDMX-0412",
    address: "Calle Zacatecas, apt 2",
    kind: "noise",
    buildingOnFile: true,
    priorBuilding: 5,
    priorUnit: 7,
  },
};

const VISIT_MIN: Record<StopId, number> = {
  "zac-am": 90,
  panuco: 70,
  "zac-night": 25,
};

type Leg = { min: number; km: string };

const LEGS: Record<string, Leg> = {
  "you|zac-am": { min: 12, km: "4.1" },
  "you|zac-night": { min: 12, km: "4.1" },
  "you|panuco": { min: 22, km: "6.8" },
  "zac-am|panuco": { min: 16, km: "5.2" },
  "panuco|zac-am": { min: 16, km: "5.2" },
  "zac-night|panuco": { min: 16, km: "5.2" },
  "panuco|zac-night": { min: 16, km: "5.2" },
  "zac-am|zac-night": { min: 0, km: "0" },
  "zac-night|zac-am": { min: 0, km: "0" },
};

export function isStopId(id: string | undefined): id is StopId {
  return !!id && (STOP_IDS as readonly string[]).includes(id);
}

export function defaultRoute(): RouteState {
  return {
    order: ["zac-am", "panuco", "zac-night"],
    active: "zac-am",
    times: { "zac-am": "09:00", panuco: "11:30", "zac-night": "22:00" },
    outcome: { "zac-am": "open", panuco: "open", "zac-night": "open" },
    offerNext: false,
    log: [],
  };
}

export function sanitizeOrder(order: string[] | undefined): StopId[] {
  const next = (order ?? []).filter(isStopId);
  for (const id of STOP_IDS) if (!next.includes(id)) next.push(id);
  return next;
}

export function leg(from: StopId | "you", to: StopId): Leg {
  return LEGS[`${from}|${to}`] ?? { min: 16, km: "5.2" };
}

export function isPending(outcome: StopOutcome) {
  return outcome === "open" || outcome === "rescheduled";
}

export function nextStopId(route: Pick<RouteState, "order" | "outcome">): StopId | null {
  return route.order.find((id) => isPending(route.outcome[id])) ?? null;
}

export function freshIssues(): VisitIssue[] {
  return CHECKS.map((check) => ({
    id: check,
    check,
    status: null,
    reason: "",
    note: "",
    photos: 0,
    severity: null,
    resolved: false,
    reading: null,
  }));
}

export function stopProgress(id: StopId, items: VisitIssue[]): number {
  const stop = STOPS[id];
  const decided = items.filter((item) => item.check !== "general" && item.status).length;
  return Math.min(18, stop.priorBuilding + stop.priorUnit + decided);
}

export function started(id: StopId, items: VisitIssue[]): boolean {
  if (id === "panuco") return items.some((item) => item.check !== "general" && item.status);
  if (id === "zac-night") return items.some((item) => item.check === "noise" && item.status);
  return items.filter((item) => item.check !== "general" && item.status).length > 2;
}

function minutes(value: string): number {
  const [hour, minute] = value.split(":").map(Number);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return 9 * 60;
  return hour * 60 + minute;
}

function hhmm(total: number): string {
  const day = 24 * 60;
  const wrapped = ((total % day) + day) % day;
  const hour = Math.floor(wrapped / 60);
  const minute = wrapped % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/** Rebuild clock times from the earliest stop, plus fictional visit and travel gaps. */
export function retime(order: StopId[], times: Record<StopId, string>): Record<StopId, string> {
  const next = { ...times };
  let cursor = Math.min(...order.map((id) => minutes(times[id] || "09:00")));
  next[order[0]] = hhmm(cursor);
  for (let index = 1; index < order.length; index += 1) {
    const id = order[index];
    const prev = order[index - 1];
    cursor += VISIT_MIN[prev] + leg(prev, id).min;
    if (id === "zac-night" && index === order.length - 1) cursor = Math.max(cursor, 22 * 60);
    next[id] = hhmm(cursor);
  }
  return next;
}

export function shiftStop(order: StopId[], id: StopId, dir: -1 | 1): StopId[] {
  const index = order.indexOf(id);
  const target = index + dir;
  if (index < 0 || target < 0 || target >= order.length) return order;
  const next = order.slice();
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next;
}

export function sortByTime(order: StopId[], times: Record<StopId, string>): StopId[] {
  return order.slice().sort((a, b) => minutes(times[a]) - minutes(times[b]) || order.indexOf(a) - order.indexOf(b));
}

export function stopKicker(id: StopId, lang: Lang): string {
  if (id === "panuco") return "RÍO PÁNUCO";
  if (id === "zac-night") return lang === "es" ? "ZACATECAS · NOCHE" : "ZACATECAS · NIGHT";
  return "ZACATECAS · APT 2";
}

export function issuesForListing(listingId: string, byStop: Partial<Record<StopId, { items?: VisitIssue[] }>>): VisitIssue[] {
  const map = new Map<string, VisitIssue>();
  for (const id of STOP_IDS) {
    if (STOPS[id].listingId !== listingId) continue;
    for (const item of byStop[id]?.items ?? []) {
      if (item.status !== "issue" && item.check !== "general") continue;
      const key = item.check === "general" ? item.id : `${item.check}:${item.reason}`;
      const prev = map.get(key);
      if (!prev || item.status === "issue") map.set(key, item);
    }
  }
  return [...map.values()];
}
