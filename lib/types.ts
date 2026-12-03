export type Furnished = "none" | "semi" | "full";

export type PetKind = "none" | "dog_gt15" | "dog_lt15" | "cats" | "deposit";

export type PlacementSource = "sample" | "recorded";

export type Channel = "employer" | "direct";

export type Placement = {
  id: string;
  colonia: string;
  alcaldia: string;
  bedrooms: number;
  furnished: Furnished;
  signedOn: string;
  m2: number;
  asking: number;
  closed: number;
  daysToLease: number;
  pet: PetKind;
  avalFree: boolean;
  nightNoise: number;
  waterBar: number;
  source: PlacementSource;
  channel: Channel;
  petHousehold: "none" | "single" | "multiple";
  furnishPlan: "as-is" | "essentials" | "complete" | "checklist" | "buy";
  shared?: boolean;
};

export type DateRange = "jun-dec" | "jun-nov" | "jun-aug" | "sep-nov" | "q3";

export type InsightFilters = {
  colonia: string;
  bedrooms: number | "any";
  furnished: Furnished | "any";
  range: DateRange;
  channel: Channel | "any";
};

export const MIN_GROUP = 8;

export const DATE_RANGE_LABEL: Record<DateRange, string> = {
  "jun-dec": "Jun – Dec 2026",
  "jun-nov": "Jun – Nov 2026",
  "jun-aug": "Jun – Aug 2026",
  "sep-nov": "Sep – Nov 2026",
  q3: "Jul – Sep 2026",
};
