export type RoleId = "hr" | "employee" | "agent" | "renter";

export type TourStep = {
  href: string;
  name: string;
  explain: string;
};

export const ROLES: { id: RoleId; title: string; body: string; steps: number; weight: "lead" | "peer" | "quiet" }[] = [
  {
    id: "hr",
    title: "I'm HR at a company",
    body: "You request the move, then watch it on one line until day 30.",
    steps: 5,
    weight: "lead",
  },
  {
    id: "employee",
    title: "I'm the relocating employee",
    body: "You get three homes, a video visit, and a lease in plain English.",
    steps: 6,
    weight: "peer",
  },
  {
    id: "agent",
    title: "I'm a Vera agent",
    body: "You verify a home, record the deal, and see it on the desk.",
    steps: 6,
    weight: "peer",
  },
  {
    id: "renter",
    title: "I'm looking for a home myself",
    body: "No employer involved. You browse verified homes and pay only rent.",
    steps: 7,
    weight: "quiet",
  },
];

export const FLOWS: Record<RoleId, TourStep[]> = {
  hr: [
    { href: "/hr", name: "Landing", explain: "The page a company sees first: what Vera does, who pays, and the evidence." },
    { href: "/hr/request", name: "The brief", explain: "HR tells Vera who is moving. This is the only form they fill." },
    { href: "/hr/moves", name: "Move board", explain: "Every open move on one line. Open Priya to see a full file." },
    { href: "/hr/moves/priya", name: "Priya's file", explain: "One move, with the three homes, the cost, and what happens next." },
    { href: "/ops/insights", name: "Market insights", explain: "What the deals add up to. Every figure here is fictional sample data." },
  ],
  employee: [
    { href: "/m", name: "Welcome", explain: "Mariana introduces herself and asks three things before she picks homes." },
    { href: "/m/shortlist", name: "Shortlist", explain: "Exactly three homes, already visited. Open Calle Zacatecas." },
    { href: "/m/home/zacatecas", name: "Dossier", explain: "One home with the readings, the commute, and what Priya would pay." },
    { href: "/m/visit", name: "Visit day", explain: "Mariana walks the homes on video. Priya watches from Bengaluru." },
    { href: "/m/lease", name: "Lease", explain: "The Spanish clause is binding. The English line is what it means." },
    { href: "/m/move-in", name: "Move-in", explain: "Keys day, then a check-in with Mariana 30 days later." },
  ],
  agent: [
    { href: "/a", name: "Today's route", explain: "Mariana's stops for the day. Open any stop. Next step verifies the one in progress." },
    { href: "/a/verify", name: "Verification", explain: "The stop in progress, with its own readings." },
    { href: "/a/facts", name: "Listing facts", explain: "The visit becomes fields: size, pets, rent, and the evidence." },
    { href: "/a/deal", name: "Deal terms", explain: "What was signed, and whether those numbers may enter insights." },
    { href: "/ops/listings", name: "Listing records", explain: "The same homes, now on the desk. Select a row to edit it." },
    { href: "/ops/insights", name: "Market insights", explain: "A shared placement shows up here, on top of the sample." },
  ],
  renter: [
    { href: "/r", name: "Your brief", explain: "Diego, 29, is moving from Monterrey with a cat and a medium dog. Set the budget, the date, and the colonias." },
    { href: "/r/homes", name: "Verified homes", explain: "Homes that fit, with why each one matches and the full monthly cost." },
    { href: "/r/home/ZAG-CDMX-0412", name: "Dossier", explain: "Readings, real costs, and the pet terms for this home." },
    { href: "/r/visit", name: "Book a visit", explain: "Pick a time. Come in person, or watch on video." },
    { href: "/r/plan", name: "Choose a plan", explain: "Free, with the landlord paying Vera, or a paid concierge. No broker fee." },
    { href: "/r/apply", name: "Apply and sign", explain: "A no-aval option, and the lease in Spanish and in English." },
    { href: "/r/move-in", name: "Move-in", explain: "The checklist after the keys, including the pets." },
  ],
};

const ROLE_KEY = "vera.role";

export function normalizePath(path: string): string {
  const bare = path.split("?")[0].split("#")[0];
  if (bare.length > 1 && bare.endsWith("/")) return bare.slice(0, -1);
  return bare || "/";
}

export function readRole(): RoleId | null {
  if (typeof window === "undefined") return null;
  const value = window.localStorage.getItem(ROLE_KEY);
  if (value === "hr" || value === "employee" || value === "agent" || value === "renter") return value;
  return null;
}

export function writeRole(role: RoleId) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ROLE_KEY, role);
}

export function rolesForPath(path: string): RoleId[] {
  const current = normalizePath(path);
  return (Object.keys(FLOWS) as RoleId[]).filter((role) =>
    FLOWS[role].some((step) => normalizePath(step.href) === current),
  );
}

export function roleFromPath(path: string): RoleId | null {
  const current = normalizePath(path);
  if (current === "/r" || current.startsWith("/r/")) return "renter";
  if (current.startsWith("/hr")) return "hr";
  if (current.startsWith("/m")) return "employee";
  if (current.startsWith("/a") || current.startsWith("/ops")) return "agent";
  return null;
}

export function stepFor(role: RoleId, path: string): { index: number; step: TourStep; off: boolean } {
  const flow = FLOWS[role];
  const current = normalizePath(path);
  let index = flow.findIndex((step) => normalizePath(step.href) === current);
  if (index >= 0) return { index, step: flow[index], off: false };
  if (role === "renter" && current.startsWith("/r/home/")) {
    index = flow.findIndex((step) => step.href.startsWith("/r/home/"));
    return {
      index,
      step: { ...flow[index], name: current.endsWith("/ZAG-CDMX-0412") ? flow[index].name : "Another home" },
      off: false,
    };
  }
  if (role === "employee" && current.startsWith("/m/home/")) {
    index = flow.findIndex((step) => step.href === "/m/home/zacatecas");
    return {
      index,
      step: { ...flow[index], name: current.endsWith("/zacatecas") ? flow[index].name : "Another home" },
      off: false,
    };
  }
  if (role === "hr" && current.startsWith("/hr/moves/") && current !== "/hr/moves") {
    index = flow.findIndex((step) => step.href === "/hr/moves/priya");
    return {
      index,
      step: { ...flow[index], name: current.endsWith("/priya") ? flow[index].name : "A move file" },
      off: false,
    };
  }
  return {
    index: -1,
    off: true,
    step: {
      href: current,
      name: "Outside the tour",
      explain: "This screen is not one of the guided steps. Switch role, or go back to the start of this one.",
    },
  };
}
