"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { LISTINGS, type Listing } from "./content";
import type { VisitIssue } from "./issues";
import { defaultIssues } from "./issues";
import { defaultRoute, freshIssues, isStopId, issuesForListing, sanitizeOrder, type RouteState, type StopId, STOPS } from "./route";
import type { FurnishMode, PetMix } from "./household";
import { diegoPets, petHouseholdOf, priyaPets } from "./household";
import type { Furnished, PetKind, Placement } from "./types";

const KEY = "vera.v1";

export type FactsDraft = {
  listingId: string;
  colonia: string;
  alcaldia: string;
  commute: string;
  metro: string;
  m2: number;
  bedrooms: number;
  baths: number;
  floor: number;
  elevator: "Yes" | "No";
  built: string;
  landlordType: "Individual" | "Company";
  furnished: "None" | "Semi" | "Full";
  parking: Listing["parking"];
  petsAllowed: boolean;
  dogs: boolean;
  cats: boolean;
  otherPets: boolean;
  dogSize: string;
  maxPets: number;
  petCost: Listing["petCost"];
  petAmount: number;
  petCharged: Listing["petCharged"];
  waterBar: number;
  noiseDb: number;
  sunHours: number;
  internetDown: number;
  internetUp: number;
  listedOn: string;
  daysOnMarket: number;
  asking: number;
  maintenance: number;
  power: number;
  gas: number;
  waterFee: number;
  internetFee: number;
  dogSizeLimit: "S" | "M" | "L";
  petDeposit: number;
  petMonthly: number;
  veraCanFurnish: boolean;
  issues: VisitIssue[];
};

export type DealDraft = {
  listingId: string;
  placementId: string;
  asking: number;
  finalRent: number;
  deposit: number;
  depositMonths: number;
  increase: string;
  rentDue: string;
  leaseMonths: number;
  start: string;
  guarantee: "Póliza" | "Either" | "None";
  polizaCost: number;
  polizaPaidBy: "Employer" | "Tenant" | "Landlord";
  earlyExit: "1 month" | "2 months" | "Other";
  notice: "30 days" | "60 days";
  petCost: Listing["petCost"];
  petAmount: number;
  petDeposit: number;
  origin: string;
  employer: string;
  household: "Single" | "Couple" | "Family" | "Shared";
  children: number;
  petType: string;
  pets: PetMix;
  furnishMode: FurnishMode;
  furnishItems: string[];
  budget: string;
  outcome: "Signed" | "Lost to other tenant" | "Tenant declined" | "Landlord withdrew";
  daysToSign: number;
  homesShown: number;
  signedOn: string;
  rank: string;
  share: boolean;
};

export type EmployeeState = {
  street: string | null;
  wfh: string | null;
  dog: string | null;
  pets: PetMix;
  catSpace: string | null;
  parkingNeed: string | null;
  reason: string | null;
  visitChecks: string[];
  openClause: string | null;
  signed: boolean;
  moveChecks: string[];
  note: string;
};

export type RenterState = {
  name: string;
  from: string;
  age: number;
  budgetMin: number;
  budgetMax: number;
  moveDate: string;
  colonias: string[];
  bedrooms: number;
  pets: PetMix;
  furnishLevel: "Any" | "None" | "Semi" | "Full";
  openToVeraFurnish: boolean;
  furnishMode: FurnishMode;
  furnishItems: string[];
  work: string;
  listingId: string;
  visitMode: "In person" | "Video";
  slot: string;
  plan: "self-serve" | "concierge";
  noAval: boolean;
  signed: boolean;
  checks: string[];
};

export type VerifyState = {
  reading: number;
  recorded: boolean;
  photos: number;
  done: string[];
  current: string;
  flag: string | null;
  items: VisitIssue[];
};

type Persisted = {
  overrides: Record<string, Partial<Listing>>;
  imported: Listing[];
  placements: Placement[];
  facts: FactsDraft | null;
  deal: DealDraft | null;
  employee: EmployeeState;
  verify: VerifyState;
  verifyByStop: Record<StopId, VerifyState>;
  route: RouteState;
  renter: RenterState;
  briefSent: boolean;
};

const employeeDefault: EmployeeState = {
  street: "Quiet",
  wfh: "2–3 days",
  dog: "Under 10 kg",
  pets: priyaPets,
  catSpace: null,
  parkingNeed: null,
  reason: null,
  visitChecks: [],
  openClause: "rent",
  signed: false,
  moveChecks: ["keys", "inventory"],
  note: "",
};

export const renterDefault: RenterState = {
  name: "Diego Álvarez",
  from: "Monterrey",
  age: 29,
  budgetMin: 18000,
  budgetMax: 32000,
  moveDate: "2027-02-01",
  colonias: ["Roma Norte", "Escandón", "Condesa"],
  bedrooms: 1,
  pets: diegoPets,
  furnishLevel: "Semi",
  openToVeraFurnish: true,
  furnishMode: "essentials",
  furnishItems: ["bed", "desk", "kitchen"],
  work: "Córdoba 42, Roma Norte",
  listingId: "ZAG-CDMX-0412",
  visitMode: "Video",
  slot: "Thu 10 Dec · 18:30",
  plan: "self-serve",
  noAval: true,
  signed: false,
  checks: [],
};

const verifyDefault: VerifyState = {
  reading: 2.2,
  recorded: false,
  photos: 1,
  done: ["hot-water", "internet"],
  current: "water",
  flag: null,
  items: defaultIssues(),
};

function verifyFor(id: StopId): VerifyState {
  if (id === "panuco") return { reading: 0, recorded: false, photos: 0, done: [], current: "water", flag: null, items: freshIssues() };
  if (id === "zac-night") return { ...verifyDefault, current: "noise", items: defaultIssues() };
  return { ...verifyDefault, items: defaultIssues() };
}

function verifyByStopDefault(): Record<StopId, VerifyState> {
  return { "zac-am": verifyFor("zac-am"), panuco: verifyFor("panuco"), "zac-night": verifyFor("zac-night") };
}

function hydrateVerify(saved: VerifyState | undefined, fallback: VerifyState): VerifyState {
  if (!saved) return fallback;
  return { ...fallback, ...saved, items: saved.items?.length ? saved.items : fallback.items };
}

const defaultPersisted = (): Persisted => ({
  overrides: {},
  imported: [],
  placements: [],
  facts: null,
  deal: null,
  employee: employeeDefault,
  verify: verifyDefault,
  verifyByStop: verifyByStopDefault(),
  route: defaultRoute(),
  renter: renterDefault,
  briefSent: false,
});

type Api = Persisted & {
  ready: boolean;
  listings: Listing[];
  patchListing: (id: string, patch: Partial<Listing>) => void;
  addListings: (rows: Listing[]) => void;
  saveFacts: (draft: FactsDraft) => void;
  saveDeal: (draft: DealDraft, submit: boolean) => void;
  setEmployee: (patch: Partial<EmployeeState>) => void;
  setVerify: (patch: Partial<VerifyState>) => void;
  setRoute: (recipe: (route: RouteState) => RouteState) => void;
  setRenter: (patch: Partial<RenterState>) => void;
  signRenter: () => void;
  markBrief: () => void;
  resetPrototype: () => void;
};

const Ctx = createContext<Api | null>(null);

function load(): Persisted {
  if (typeof window === "undefined") return defaultPersisted();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultPersisted();
    const parsed = JSON.parse(raw) as Persisted;
    const stops = verifyByStopDefault();
    const savedStops = parsed.verifyByStop;
    const verifyByStop: Record<StopId, VerifyState> = savedStops
      ? {
          "zac-am": hydrateVerify(savedStops["zac-am"], stops["zac-am"]),
          panuco: hydrateVerify(savedStops.panuco, stops.panuco),
          "zac-night": hydrateVerify(savedStops["zac-night"], stops["zac-night"]),
        }
      : { ...stops, "zac-am": hydrateVerify(parsed.verify, stops["zac-am"]) };
    const baseRoute = defaultRoute();
    const route: RouteState = {
      ...baseRoute,
      ...parsed.route,
      order: sanitizeOrder(parsed.route?.order),
      active: isStopId(parsed.route?.active) ? parsed.route.active : "zac-am",
      times: { ...baseRoute.times, ...parsed.route?.times },
      outcome: { ...baseRoute.outcome, ...parsed.route?.outcome },
      log: parsed.route?.log ?? [],
    };
    return {
      ...defaultPersisted(),
      ...parsed,
      employee: { ...employeeDefault, ...parsed.employee },
      verify: verifyByStop[route.active],
      verifyByStop,
      route,
      renter: { ...renterDefault, ...parsed.renter },
    };
  } catch {
    return defaultPersisted();
  }
}

export function factsFromListing(listing: Listing): FactsDraft {
  return {
    listingId: listing.id,
    colonia: listing.colonia,
    alcaldia: listing.alcaldia,
    commute: listing.commute,
    metro: listing.metro,
    m2: listing.m2,
    bedrooms: listing.bedrooms,
    baths: listing.baths,
    floor: listing.floor,
    elevator: listing.elevator,
    built: listing.built,
    landlordType: listing.landlordType,
    furnished: listing.furnished,
    parking: listing.parking,
    petsAllowed: listing.petsAllowed,
    dogs: listing.dogs,
    cats: listing.cats,
    otherPets: listing.otherPets,
    dogSize: listing.dogSize,
    maxPets: listing.maxPets,
    petCost: listing.petCost,
    petAmount: listing.petAmount,
    petCharged: listing.petCharged,
    waterBar: listing.waterBar ?? 2.2,
    noiseDb: listing.noiseDb ?? 38,
    sunHours: listing.sunHours ?? 4.5,
    internetDown: listing.internetDown ?? 398,
    internetUp: listing.internetUp ?? 371,
    listedOn: listing.listedOn,
    daysOnMarket: listing.daysOnMarket,
    asking: listing.asking,
    maintenance: listing.maintenance,
    power: listing.power,
    gas: listing.gas,
    waterFee: listing.waterFee,
    internetFee: listing.internetFee,
    dogSizeLimit: listing.dogSizeLimit,
    petDeposit: listing.petDeposit,
    petMonthly: listing.petMonthly,
    veraCanFurnish: listing.veraCanFurnish,
    issues: listing.issues ?? [],
  };
}

export function defaultDeal(listing: Listing): DealDraft {
  return {
    listingId: listing.id,
    placementId: "ZAG-PL-0187",
    asking: listing.asking,
    finalRent: listing.finalRent ?? 28500,
    deposit: listing.finalRent ?? 28500,
    depositMonths: 1,
    increase: "INPC",
    rentDue: "By the 5th",
    leaseMonths: 12,
    start: "2027-01-12",
    guarantee: "Póliza",
    polizaCost: 11400,
    polizaPaidBy: "Employer",
    earlyExit: "1 month",
    notice: "30 days",
    petCost: "None",
    petAmount: 0,
    petDeposit: 5700,
    origin: "India",
    employer: "Nuvia Health",
    household: "Couple",
    children: 0,
    petType: "1 dog (S)",
    pets: priyaPets,
    furnishMode: "as-is",
    furnishItems: [],
    budget: "24-32k",
    outcome: "Signed",
    daysToSign: 22,
    homesShown: 3,
    signedOn: "2026-12-15",
    rank: "1 of 3",
    share: true,
  };
}

function petKind(label: string): PetKind {
  const text = label.toLowerCase();
  if (text.includes("deposit")) return "deposit";
  if (text.includes("cat")) return "cats";
  if (text.includes("15") || text.includes("10") || text.includes("under")) return "dog_lt15";
  if (text.includes("dog")) return "dog_gt15";
  return "none";
}

function furn(value: Listing["furnished"]): Furnished {
  if (value === "Full") return "full";
  if (value === "Semi") return "semi";
  return "none";
}

export function placementFromDeal(deal: DealDraft, listing: Listing): Placement {
  return {
    id: deal.placementId || `REC-${deal.signedOn}`,
    colonia: listing.colonia,
    alcaldia: listing.alcaldia,
    bedrooms: listing.bedrooms,
    furnished: furn(listing.furnished),
    signedOn: deal.signedOn,
    m2: listing.m2,
    asking: deal.asking,
    closed: deal.finalRent,
    daysToLease: deal.daysToSign,
    pet: deal.petCost === "Deposit" ? "deposit" : petKind(deal.petType),
    avalFree: deal.guarantee === "Póliza" || deal.guarantee === "None",
    nightNoise: listing.noiseDb ?? 38,
    waterBar: listing.waterBar ?? 2.2,
    source: "recorded",
    channel: "employer",
    petHousehold: petHouseholdOf(deal.pets ?? priyaPets),
    furnishPlan: deal.furnishMode ?? "as-is",
    shared: deal.share,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Persisted>(defaultPersisted);
  const [ready, setReady] = useState(false);
  const dataRef = useRef(data);
  dataRef.current = data;

  function commit(recipe: (current: Persisted) => Persisted) {
    const next = recipe(dataRef.current);
    dataRef.current = next;
    if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(next));
    setData(next);
  }

  useEffect(() => {
    const loaded = load();
    dataRef.current = loaded;
    setData(loaded);
    setReady(true);
  }, []);

  const api = useMemo<Api>(() => {
    const listings = [...LISTINGS.map((row) => ({ ...row, ...data.overrides[row.id] })), ...data.imported];
    return {
      ...data,
      ready,
      listings,
      patchListing: (id, patch) =>
        commit((current) => {
          const importedIndex = current.imported.findIndex((row) => row.id === id);
          if (importedIndex >= 0) {
            const imported = current.imported.slice();
            imported[importedIndex] = { ...imported[importedIndex], ...patch };
            return { ...current, imported };
          }
          return { ...current, overrides: { ...current.overrides, [id]: { ...current.overrides[id], ...patch } } };
        }),
      addListings: (rows) => commit((current) => ({ ...current, imported: [...rows, ...current.imported] })),
      saveFacts: (draft) =>
        commit((current) => ({
          ...current,
          facts: draft,
          overrides: {
            ...current.overrides,
            [draft.listingId]: {
              ...current.overrides[draft.listingId],
              colonia: draft.colonia,
              alcaldia: draft.alcaldia,
              commute: draft.commute,
              metro: draft.metro,
              m2: draft.m2,
              bedrooms: draft.bedrooms,
              baths: draft.baths,
              floor: draft.floor,
              elevator: draft.elevator,
              built: draft.built,
              landlordType: draft.landlordType,
              furnished: draft.furnished,
              parking: draft.parking,
              petsAllowed: draft.petsAllowed,
              dogs: draft.dogs,
              cats: draft.cats,
              otherPets: draft.otherPets,
              dogSize: draft.dogSize,
              maxPets: draft.maxPets,
              petCost: draft.petCost,
              petAmount: draft.petAmount,
              petCharged: draft.petCharged,
              waterBar: draft.waterBar,
              noiseDb: draft.noiseDb,
              sunHours: draft.sunHours,
              internetDown: draft.internetDown,
              internetUp: draft.internetUp,
              listedOn: draft.listedOn,
              daysOnMarket: draft.daysOnMarket,
              asking: draft.asking,
              maintenance: draft.maintenance,
              power: draft.power,
              gas: draft.gas,
              waterFee: draft.waterFee,
              internetFee: draft.internetFee,
              dogSizeLimit: draft.dogSizeLimit,
              petDeposit: draft.petDeposit,
              petMonthly: draft.petMonthly,
              veraCanFurnish: draft.veraCanFurnish,
              issues: draft.issues,
              petsLabel: draft.petsAllowed ? [draft.dogs ? `dogs to ${draft.dogSizeLimit}` : "", draft.cats ? "cats" : "", draft.otherPets ? "other" : ""].filter(Boolean).join(", ") || "Pets" : "No",
            },
          },
        })),
      saveDeal: (draft, submit) =>
        commit((current) => {
          const listing = [...LISTINGS.map((row) => ({ ...row, ...current.overrides[row.id] })), ...current.imported].find((row) => row.id === draft.listingId) ?? LISTINGS[0];
          const next = { ...current, deal: draft };
          if (!submit || draft.outcome !== "Signed") return next;
          const placement = placementFromDeal(draft, { ...listing, ...current.overrides[listing.id] });
          const placements = [placement, ...current.placements.filter((row) => row.id !== placement.id)];
          return {
            ...next,
            placements,
            overrides: {
              ...current.overrides,
              [listing.id]: { ...current.overrides[listing.id], finalRent: draft.finalRent, asking: draft.asking, placed: true, guarantee: draft.guarantee },
            },
          };
        }),
      setEmployee: (patch) => commit((current) => ({ ...current, employee: { ...current.employee, ...patch } })),
      setVerify: (patch) => commit((current) => {
        const id = current.route.active;
        const prev = current.verifyByStop[id] ?? verifyFor(id);
        const verify = { ...prev, ...patch, items: patch.items ?? prev.items };
        const verifyByStop = { ...current.verifyByStop, [id]: verify };
        const listingId = STOPS[id].listingId;
        return {
          ...current,
          verify,
          verifyByStop,
          overrides: { ...current.overrides, [listingId]: { ...current.overrides[listingId], issues: issuesForListing(listingId, verifyByStop) } },
        };
      }),
      setRoute: (recipe) => commit((current) => {
        const route = recipe(current.route);
        return { ...current, route, verify: current.verifyByStop[route.active] ?? current.verify };
      }),
      setRenter: (patch) => commit((current) => ({ ...current, renter: { ...current.renter, ...patch } })),
      signRenter: () =>
        commit((current) => {
          const listing = [...LISTINGS.map((row) => ({ ...row, ...current.overrides[row.id] })), ...current.imported].find((row) => row.id === current.renter.listingId) ?? LISTINGS[0];
          const closed = listing.finalRent ?? listing.asking;
          const placement: Placement = {
            id: "VERA-DR-DIEGO",
            colonia: listing.colonia,
            alcaldia: listing.alcaldia,
            bedrooms: listing.bedrooms,
            furnished: furn(listing.furnished),
            signedOn: "2026-12-10",
            m2: listing.m2,
            asking: listing.asking,
            closed,
            daysToLease: 16,
            pet: current.renter.pets.cat && !current.renter.pets.dog ? "cats" : current.renter.pets.dog ? (current.renter.pets.dogSize === "L" ? "dog_gt15" : "dog_lt15") : "none",
            avalFree: current.renter.noAval,
            nightNoise: listing.noiseDb ?? 38,
            waterBar: listing.waterBar ?? 2.2,
            source: "recorded",
            channel: "direct",
            petHousehold: petHouseholdOf(current.renter.pets),
            furnishPlan: current.renter.furnishMode,
            shared: true,
          };
          return {
            ...current,
            renter: { ...current.renter, signed: true },
            placements: [placement, ...current.placements.filter((row) => row.id !== placement.id)],
          };
        }),
      markBrief: () => commit((current) => ({ ...current, briefSent: true })),
      resetPrototype: () => {
        const next = defaultPersisted();
        dataRef.current = next;
        localStorage.removeItem(KEY);
        setData(next);
      },
    };
  }, [data, ready]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useZaguan() {
  const value = useContext(Ctx);
  if (!value) throw new Error("Store missing");
  return value;
}
