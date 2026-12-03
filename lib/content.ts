export type Listing = {
  id: string;
  address: string;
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
  parking: "None" | "1 spot" | "2+ spots" | "Street permit";
  petsAllowed: boolean;
  dogs: boolean;
  cats: boolean;
  otherPets: boolean;
  dogSize: string;
  dogSizeLimit: "S" | "M" | "L";
  maxPets: number;
  petCost: "None" | "Deposit" | "Rent premium";
  petAmount: number;
  petDeposit: number;
  petMonthly: number;
  veraCanFurnish: boolean;
  petCharged: "Once" | "Monthly";
  waterBar: number | null;
  noiseDb: number | null;
  sunHours: number | null;
  internetDown: number | null;
  internetUp: number | null;
  listedOn: string;
  daysOnMarket: number;
  asking: number;
  finalRent: number | null;
  maintenance: number;
  power: number;
  gas: number;
  waterFee: number;
  internetFee: number;
  petsLabel: string;
  guarantee: "Póliza" | "Either" | "None";
  leaseMonths: number;
  depositLabel: string;
  photo: string;
  placed: boolean;
  verifiedChecks: number;
  issues?: import("./issues").VisitIssue[];
};

export const LISTINGS: Listing[] = [
  {
    id: "ZAG-CDMX-0412",
    address: "Zacatecas 112, apt 2",
    colonia: "Roma Norte",
    alcaldia: "Cuauhtémoc",
    commute: "18 min car",
    metro: "Insurgentes · 6 min",
    m2: 78,
    bedrooms: 2,
    baths: 1.5,
    floor: 3,
    elevator: "No",
    built: "1960–1979",
    landlordType: "Individual",
    furnished: "Semi",
    parking: "None",
    petsAllowed: true,
    dogs: true,
    cats: true,
    otherPets: false,
    dogSize: "Under 15 kg",
    dogSizeLimit: "M",
    maxPets: 2,
    petCost: "None",
    petAmount: 0,
    petDeposit: 0,
    petMonthly: 0,
    veraCanFurnish: false,
    petCharged: "Once",
    waterBar: 2.2,
    noiseDb: 38,
    sunHours: 4.5,
    internetDown: 398,
    internetUp: 371,
    listedOn: "2026-11-09",
    daysOnMarket: 24,
    asking: 29500,
    finalRent: 28500,
    maintenance: 1800,
    power: 450,
    gas: 250,
    waterFee: 200,
    internetFee: 599,
    petsLabel: "Dogs <15 kg",
    guarantee: "Póliza",
    leaseMonths: 12,
    depositLabel: "1 mo",
    photo: "/photos/home1-facade.jpg",
    placed: true,
    verifiedChecks: 18,
  },
  {
    id: "ZAG-CDMX-0388",
    address: "Río Pánuco 45, 5B",
    colonia: "Cuauhtémoc",
    alcaldia: "Cuauhtémoc",
    commute: "14 min car",
    metro: "Reforma · 8 min",
    m2: 64,
    bedrooms: 1,
    baths: 1,
    floor: 5,
    elevator: "Yes",
    built: "2010–2019",
    landlordType: "Company",
    furnished: "Full",
    parking: "1 spot",
    petsAllowed: false,
    dogs: false,
    cats: false,
    otherPets: false,
    dogSize: "None",
    dogSizeLimit: "S",
    maxPets: 0,
    petCost: "None",
    petAmount: 0,
    petDeposit: 0,
    petMonthly: 0,
    veraCanFurnish: false,
    petCharged: "Once",
    waterBar: null,
    noiseDb: null,
    sunHours: null,
    internetDown: null,
    internetUp: null,
    listedOn: "2026-11-18",
    daysOnMarket: 12,
    asking: 24000,
    finalRent: null,
    maintenance: 2200,
    power: 400,
    gas: 200,
    waterFee: 180,
    internetFee: 599,
    petsLabel: "No",
    guarantee: "Either",
    leaseMonths: 12,
    depositLabel: "1 mo",
    photo: "/photos/bedroom.jpg",
    placed: false,
    verifiedChecks: 0,
  },
  {
    id: "ZAG-CDMX-0401",
    address: "Agrarismo 210, PH",
    colonia: "Escandón",
    alcaldia: "Miguel Hidalgo",
    commute: "24 min car",
    metro: "Patriotismo · 9 min",
    m2: 70,
    bedrooms: 2,
    baths: 1,
    floor: 4,
    elevator: "No",
    built: "1980–1999",
    landlordType: "Individual",
    furnished: "Semi",
    parking: "1 spot",
    petsAllowed: true,
    dogs: true,
    cats: false,
    otherPets: false,
    dogSize: "Under 20 kg",
    dogSizeLimit: "L",
    maxPets: 1,
    petCost: "None",
    petAmount: 0,
    petDeposit: 0,
    petMonthly: 0,
    veraCanFurnish: false,
    petCharged: "Once",
    waterBar: 2.4,
    noiseDb: 34,
    sunHours: 3.5,
    internetDown: 310,
    internetUp: 280,
    listedOn: "2026-10-28",
    daysOnMarket: 31,
    asking: 25500,
    finalRent: 24500,
    maintenance: 1400,
    power: 420,
    gas: 220,
    waterFee: 180,
    internetFee: 549,
    petsLabel: "Dogs <20 kg",
    guarantee: "Póliza",
    leaseMonths: 12,
    depositLabel: "1 mo",
    photo: "/photos/home2-terrace.jpg",
    placed: true,
    verifiedChecks: 18,
  },
  {
    id: "ZAG-CDMX-0394",
    address: "Dinamarca 81, 3",
    colonia: "Juárez",
    alcaldia: "Cuauhtémoc",
    commute: "9 min walk",
    metro: "Insurgentes · 4 min",
    m2: 64,
    bedrooms: 1,
    baths: 1,
    floor: 3,
    elevator: "Yes",
    built: "1960–1979",
    landlordType: "Individual",
    furnished: "Semi",
    parking: "None",
    petsAllowed: true,
    dogs: true,
    cats: true,
    otherPets: false,
    dogSize: "Any, with deposit",
    dogSizeLimit: "L",
    maxPets: 1,
    petCost: "Deposit",
    petAmount: 13450,
    petDeposit: 13450,
    petMonthly: 0,
    veraCanFurnish: false,
    petCharged: "Once",
    waterBar: 1.9,
    noiseDb: 41,
    sunHours: 3,
    internetDown: 250,
    internetUp: 220,
    listedOn: "2026-11-02",
    daysOnMarket: 28,
    asking: 27500,
    finalRent: 26900,
    maintenance: 1600,
    power: 480,
    gas: 240,
    waterFee: 190,
    internetFee: 599,
    petsLabel: "+½ mo dep.",
    guarantee: "Póliza",
    leaseMonths: 12,
    depositLabel: "1 mo",
    photo: "/photos/home3-study.jpg",
    placed: true,
    verifiedChecks: 18,
  },
  {
    id: "ZAG-CDMX-0360",
    address: "Ámsterdam 240, 1",
    colonia: "Condesa",
    alcaldia: "Cuauhtémoc",
    commute: "22 min car",
    metro: "Chilpancingo · 7 min",
    m2: 92,
    bedrooms: 2,
    baths: 2,
    floor: 1,
    elevator: "No",
    built: "1920–1949",
    landlordType: "Individual",
    furnished: "Full",
    parking: "1 spot",
    petsAllowed: true,
    dogs: true,
    cats: true,
    otherPets: false,
    dogSize: "Under 15 kg",
    dogSizeLimit: "M",
    maxPets: 1,
    petCost: "Rent premium",
    petAmount: 1500,
    petDeposit: 0,
    petMonthly: 1500,
    veraCanFurnish: false,
    petCharged: "Monthly",
    waterBar: 2.1,
    noiseDb: 40,
    sunHours: 5,
    internetDown: 500,
    internetUp: 480,
    listedOn: "2026-09-12",
    daysOnMarket: 40,
    asking: 38000,
    finalRent: 36500,
    maintenance: 2800,
    power: 600,
    gas: 280,
    waterFee: 220,
    internetFee: 699,
    petsLabel: "Rent +1,500",
    guarantee: "Either",
    leaseMonths: 12,
    depositLabel: "1 mo",
    photo: "/photos/hero-living.jpg",
    placed: true,
    verifiedChecks: 17,
  },
  {
    id: "ZAG-CDMX-0418",
    address: "Tamaulipas 66, 4",
    colonia: "Condesa",
    alcaldia: "Cuauhtémoc",
    commute: "20 min car",
    metro: "Chapultepec · 11 min",
    m2: 55,
    bedrooms: 1,
    baths: 1,
    floor: 4,
    elevator: "No",
    built: "1950–1959",
    landlordType: "Individual",
    furnished: "None",
    parking: "Street permit",
    petsAllowed: true,
    dogs: true,
    cats: true,
    otherPets: false,
    dogSize: "Under 15 kg",
    dogSizeLimit: "M",
    maxPets: 2,
    petCost: "None",
    petAmount: 0,
    petDeposit: 0,
    petMonthly: 0,
    veraCanFurnish: true,
    petCharged: "Once",
    waterBar: null,
    noiseDb: null,
    sunHours: 2,
    internetDown: null,
    internetUp: null,
    listedOn: "2026-11-20",
    daysOnMarket: 8,
    asking: 26000,
    finalRent: null,
    maintenance: 1500,
    power: 380,
    gas: 200,
    waterFee: 160,
    internetFee: 499,
    petsLabel: "Cat or dog to M, max 2",
    guarantee: "None",
    leaseMonths: 12,
    depositLabel: "1 mo",
    photo: "/photos/bedroom.jpg",
    placed: false,
    verifiedChecks: 8,
  },
  {
    id: "ZAG-CDMX-0372",
    address: "Liverpool 120, 7",
    colonia: "Juárez",
    alcaldia: "Cuauhtémoc",
    commute: "11 min walk",
    metro: "Cuauhtémoc · 6 min",
    m2: 81,
    bedrooms: 2,
    baths: 2,
    floor: 7,
    elevator: "Yes",
    built: "2000–2009",
    landlordType: "Company",
    furnished: "Full",
    parking: "1 spot",
    petsAllowed: false,
    dogs: false,
    cats: false,
    otherPets: false,
    dogSize: "None",
    dogSizeLimit: "S",
    maxPets: 0,
    petCost: "None",
    petAmount: 0,
    petDeposit: 0,
    petMonthly: 0,
    veraCanFurnish: false,
    petCharged: "Once",
    waterBar: 1.8,
    noiseDb: 44,
    sunHours: 2.5,
    internetDown: 420,
    internetUp: 400,
    listedOn: "2026-10-02",
    daysOnMarket: 36,
    asking: 33000,
    finalRent: 31800,
    maintenance: 2400,
    power: 520,
    gas: 260,
    waterFee: 210,
    internetFee: 649,
    petsLabel: "No",
    guarantee: "Póliza",
    leaseMonths: 12,
    depositLabel: "1 mo",
    photo: "/photos/home3-study.jpg",
    placed: true,
    verifiedChecks: 18,
  },
];

export function dataPct(listing: Listing): number {
  const fields = [
    listing.colonia,
    listing.m2,
    listing.bedrooms,
    listing.asking,
    listing.furnished,
    listing.petsLabel,
    listing.waterBar,
    listing.noiseDb,
    listing.internetDown,
    listing.maintenance,
  ];
  const filled = fields.filter((value) => value !== null && value !== undefined && value !== "").length;
  return Math.round((filled / fields.length) * 100);
}

export type Home = {
  id: string;
  name: string;
  colonia: string;
  tag: string;
  rent: number;
  allIn: number;
  maintenance: number;
  utilities: number;
  power: number;
  gas: number;
  water: number;
  internet: number;
  bedsLabel: string;
  size: number;
  feature: string;
  commute: string;
  commuteWalk: string;
  commuteMetro: string;
  pet: string;
  quote: string;
  photo: string;
  dogCompare: string;
  office: string;
  noise: string;
  waterNote: string;
  gasNote: string;
  landlord: string;
  waterBar: string;
  noiseDb: string;
};

export const HOMES: Home[] = [
  {
    id: "zacatecas",
    name: "Calle Zacatecas",
    colonia: "Roma Norte",
    tag: "Best for your dog",
    rent: 28500,
    allIn: 31799,
    maintenance: 1800,
    utilities: 1499,
    power: 450,
    gas: 250,
    water: 200,
    internet: 599,
    bedsLabel: "2 bd",
    size: 78,
    feature: "Balcony",
    commute: "18 min car",
    commuteWalk: "25 min",
    commuteMetro: "31 min",
    pet: "Dogs under 15 kg",
    quote: "Sunny balcony on a tree-lined block, and the landlord already has a dog-friendly building. Your dog will love the mornings.",
    photo: "/photos/home1-facade.jpg",
    dogCompare: "No extra",
    office: "18 car",
    noise: "38 dB in the bedroom at 22:15 on a weekday, windows closed.",
    waterNote: "Cistern and rooftop tank with a pressure pump. City supply every day.",
    gasNote: "Piped natural gas. No tanks to order.",
    landlord: "Ernesto V. Identity and ownership checked against the deed and property-tax receipt.",
    waterBar: "2.4 bar",
    noiseDb: "38 dB",
  },
  {
    id: "escandon",
    name: "Escandón",
    colonia: "Escandón",
    tag: "Quietest",
    rent: 24500,
    allIn: 26900,
    maintenance: 1400,
    utilities: 1000,
    power: 380,
    gas: 180,
    water: 140,
    internet: 300,
    bedsLabel: "2 bd",
    size: 70,
    feature: "Terrace",
    commute: "24 min car",
    commuteWalk: "48 min",
    commuteMetro: "36 min",
    pet: "One dog up to 20 kg",
    quote: "The quietest of the three, and the lowest rent. A private terrace for evening calls home.",
    photo: "/photos/home2-terrace.jpg",
    dogCompare: "Up to 20 kg",
    office: "24 car",
    noise: "34 dB on the terrace at 22:10, the quietest of the three homes.",
    waterNote: "Good pressure. Pump already installed.",
    gasNote: "Piped natural gas.",
    landlord: "Checked against the deed. Individual owner, lives in the building.",
    waterBar: "2.4 bar",
    noiseDb: "34 dB",
  },
  {
    id: "juarez",
    name: "Juárez",
    colonia: "Juárez",
    tag: "Closest to work",
    rent: 26900,
    allIn: 29300,
    maintenance: 1600,
    utilities: 800,
    power: 300,
    gas: 150,
    water: 120,
    internet: 230,
    bedsLabel: "1 bd + study",
    size: 64,
    feature: "Study",
    commute: "9 min walk",
    commuteWalk: "9 min",
    commuteMetro: "18 min",
    pet: "Pets: ½-month extra deposit",
    quote: "Walk to Reforma 222 in 9 minutes. Smaller, but the study gives you a real desk on WFH days.",
    photo: "/photos/home3-study.jpg",
    dogCompare: "½ deposit",
    office: "9 walk",
    noise: "41 dB at night. Livelier street, fine if you close the bedroom window.",
    waterNote: "Adequate. No pump. Morning pressure dips.",
    gasNote: "Piped natural gas.",
    landlord: "Individual owner. Deed matches the person on the draft lease.",
    waterBar: "1.9 bar",
    noiseDb: "41 dB",
  },
];

export type Move = {
  id: string;
  name: string;
  initials: string;
  from: string;
  role: string;
  arrival: string;
  arrivalShort: string;
  stage: number;
  stageLabel: string;
  status: "on" | "attention";
  statusLabel: string;
  tint: string;
  note: string;
};

export const MOVES: Move[] = [
  { id: "marcus", name: "Marcus Hill", initials: "MH", from: "Austin", role: "Finance lead", arrival: "Tue 15 Dec 2026", arrivalShort: "15 DEC", stage: 4, stageLabel: "Keys", status: "attention", statusLabel: "Needs your input", tint: "#E9E4DA", note: "Confirm the handover address for 15 Dec. The landlord wants a name at the door." },
  { id: "camila", name: "Camila Duarte", initials: "CD", from: "São Paulo", role: "Product manager", arrival: "Mon 9 Nov 2026", arrivalShort: "9 NOV", stage: 5, stageLabel: "Day 30", status: "on", statusLabel: "On track", tint: "#DDE7E1", note: "Day-30 check-in is on the calendar. Nothing open." },
  { id: "priya", name: "Priya Raman", initials: "PR", from: "Bengaluru", role: "Senior Data Engineer", arrival: "Tue 12 Jan 2027", arrivalShort: "12 JAN", stage: 2, stageLabel: "Visits", status: "on", statusLabel: "On track", tint: "#E4E2EE", note: "Video visits, all 3 homes, Fri 4 Dec." },
  { id: "tomas", name: "Tomás Becker", initials: "TB", from: "Berlin", role: "Designer", arrival: "Wed 20 Jan 2027", arrivalShort: "20 JAN", stage: 1, stageLabel: "Shortlist", status: "attention", statusLabel: "Waiting on Tomás", tint: "#EEE1DC", note: "He has not picked quiet or lively. Mariana is holding the shortlist." },
  { id: "aiko", name: "Aiko Tanaka", initials: "AT", from: "Tokyo", role: "Researcher", arrival: "Wed 3 Feb 2027", arrivalShort: "3 FEB", stage: 0, stageLabel: "Brief", status: "on", statusLabel: "On track", tint: "#E2E6EA", note: "Brief received. Shortlist due Sat 5 Dec." },
];

export const STOPS = ["Brief", "Shortlist", "Visits", "Contract", "Keys", "Day 30"] as const;

export const COLONIA_OPTIONS = ["Roma Norte", "Condesa", "Juárez", "Escandón", "Del Valle", "Narvarte", "Polanco", "Cuauhtémoc"];
