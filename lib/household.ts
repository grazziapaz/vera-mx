import type { Listing } from "./content";
import type { Lang } from "./lang";
import { messages } from "./messages";

export type PetSize = "S" | "M" | "L";

export type PetMix = {
  none: boolean;
  cat: number;
  dog: number;
  dogSize: PetSize;
  other: number;
};

export type FurnishMode = "as-is" | "essentials" | "complete" | "checklist" | "buy";

export const SIZE_RANK: Record<PetSize, number> = { S: 1, M: 2, L: 3 };

export const FURNISH_ITEMS: { id: string; label: string; monthly: number }[] = [
  { id: "bed", label: "Bed", monthly: 450 },
  { id: "sofa", label: "Sofa", monthly: 380 },
  { id: "dining", label: "Dining set", monthly: 320 },
  { id: "desk", label: "Desk", monthly: 180 },
  { id: "fridge", label: "Fridge", monthly: 290 },
  { id: "washer", label: "Washer", monthly: 260 },
  { id: "kitchen", label: "Kitchen kit", monthly: 140 },
  { id: "internet", label: "Internet setup", monthly: 200 },
];

export const FURNISH_PRICE = { essentials: 1800, complete: 3400, buy: 28000 };

export const priyaPets: PetMix = { none: false, cat: 0, dog: 1, dogSize: "S", other: 0 };
export const diegoPets: PetMix = { none: false, cat: 1, dog: 1, dogSize: "M", other: 0 };

export function petCount(mix: PetMix): number {
  if (mix.none) return 0;
  return mix.cat + mix.dog + mix.other;
}

export function clearPets(size: PetSize = "M"): PetMix {
  return { none: true, cat: 0, dog: 0, dogSize: size, other: 0 };
}

export function withPetCount(mix: PetMix, key: "cat" | "dog" | "other", count: number): PetMix {
  const next = { ...mix, [key]: Math.max(0, count), none: false };
  if (petCount({ ...next, none: false }) === 0) return clearPets(mix.dogSize);
  return next;
}

export function togglePet(mix: PetMix, key: "cat" | "dog" | "other"): PetMix {
  return withPetCount(mix, key, mix[key] > 0 ? 0 : 1);
}

export function petSummary(mix: PetMix, lang: Lang = "en"): string {
  const t = messages[lang].pets;
  if (petCount(mix) === 0) return t.none;
  const parts: string[] = [];
  if (mix.cat) parts.push(lang === "es" ? `${mix.cat} gato${mix.cat > 1 ? "s" : ""}` : `${mix.cat} cat${mix.cat > 1 ? "s" : ""}`);
  if (mix.dog) parts.push(lang === "es" ? `${mix.dog} perro${mix.dog > 1 ? "s" : ""} (${mix.dogSize})` : `${mix.dog} dog${mix.dog > 1 ? "s" : ""} (${mix.dogSize})`);
  if (mix.other) parts.push(lang === "es" ? `${mix.other} otra${mix.other > 1 ? "s" : ""}` : `${mix.other} other`);
  return parts.join(" + ");
}

export type PetPreset = "none" | "cat" | "dog" | "both";

export function petPreset(mix: PetMix): PetPreset {
  if (petCount(mix) === 0) return "none";
  const cat = mix.cat > 0;
  const dog = mix.dog > 0;
  if (cat && dog) return "both";
  if (cat) return "cat";
  if (dog) return "dog";
  return "none";
}

export function petsForPreset(preset: PetPreset, dogSize: PetSize = "S"): PetMix {
  if (preset === "cat") return { none: false, cat: 1, dog: 0, dogSize, other: 0 };
  if (preset === "dog") return { none: false, cat: 0, dog: 1, dogSize, other: 0 };
  if (preset === "both") return { none: false, cat: 1, dog: 1, dogSize, other: 0 };
  return clearPets(dogSize);
}

export function dogAnswerFromSize(size: PetSize): string {
  if (size === "M") return "Medium";
  if (size === "L") return "Large";
  return "Under 10 kg";
}

export function dogSizeFromAnswer(answer: string | null): PetSize {
  if (answer === "Medium") return "M";
  if (answer === "Large") return "L";
  return "S";
}

export function householdLine(mix: PetMix, lang: Lang = "en"): string {
  const t = messages[lang].pets;
  const preset = petPreset(mix);
  if (preset === "none") return t.noPets;
  if (preset === "dog" && mix.dog === 1 && mix.dogSize === "S") return t.dogUnder;
  if (preset === "dog" && mix.dog === 1 && mix.dogSize === "M") return t.dogMedium;
  if (preset === "dog" && mix.dog === 1 && mix.dogSize === "L") return t.dogLarge;
  if (preset === "cat" && mix.cat === 1 && mix.other === 0) return t.aCat;
  if (preset === "both" && mix.cat === 1 && mix.dog === 1 && mix.other === 0) return t.catAndDog(mix.dogSize);
  return petSummary(mix, lang);
}

export function briefQuestionLine(mix: PetMix, lang: Lang = "en"): string {
  const t = messages[lang].pets;
  const preset = petPreset(mix);
  if (preset === "cat") return t.briefCat;
  if (preset === "both") return t.briefBoth;
  if (preset === "none") return t.briefNone;
  return t.briefDog;
}

const DOG_LIMIT: Record<string, PetSize | null> = { zacatecas: "M", escandon: "L", juarez: "L" };

export function employeeHomePet(homeId: string, mix: PetMix, catSpace: string | null, lang: Lang = "en"): { tag: string; line: string; quote: string; compare: string; advisor: string; dossier: string } {
  const t = messages[lang].pets;
  const preset = petPreset(mix);
  const key = homeId === "escandon" || homeId === "juarez" ? homeId : "zacatecas";
  const lines = t.lines[key];
  const limit = DOG_LIMIT[key];
  const over = preset !== "none" && preset !== "cat" && limit !== null && SIZE_RANK[mix.dogSize] > SIZE_RANK[limit];
  const sizeNote = mix.dogSize === "S" ? t.sizeS : mix.dogSize === "M" ? t.sizeM : t.sizeL;
  const catNote = catSpace === "Indoor only" ? t.indoor : catSpace === "Balcony or terrace" ? t.outdoor : catSpace === "Either" ? t.eitherSpace : t.tellCat;
  const line = lines[preset];
  const compare = preset === "none" ? t.notNeeded : over ? t.overLimit : preset === "cat" ? (key === "juarez" ? t.halfDeposit : key === "escandon" ? t.terrace : t.balcony) : preset === "both" ? (over ? t.dogOver : key === "juarez" ? t.halfDeposit : t.fits) : over ? t.overLimit : key === "juarez" ? t.halfDeposit : key === "escandon" ? t.upTo20 : t.noExtra;
  const tag = preset === "dog" && key === "zacatecas" ? t.tags.bestDog : preset === "cat" && key === "zacatecas" ? t.tags.balconyCat : preset === "both" && key === "zacatecas" ? t.tags.catDog : preset === "none" && key === "zacatecas" ? t.tags.quietBed : key === "escandon" ? t.tags.quietest : t.tags.closest;
  const quote = homeQuote(key, preset, over, lang);
  const advisor = homeAdvisor(key, preset, over, lang);
  const dossier = preset === "none" ? t.noPetsMove : preset === "cat" ? `${line}. ${catNote}` : preset === "both" ? `${line}. ${sizeNote} ${catNote}` : `${line}. ${sizeNote}`;
  return { tag, line, quote, compare, advisor, dossier };
}

function homeQuote(homeId: string, preset: PetPreset, over: boolean, lang: Lang): string {
  const es = lang === "es";
  if (homeId === "escandon") {
    if (preset === "cat") return es ? "La más quieta de las tres, con terraza privada si el gato quiere aire." : "The quietest of the three, with a private terrace if the cat wants air.";
    if (preset === "both") return es ? "La más quieta de las tres. Terraza para el gato, y las reglas dejan un perro." : "The quietest of the three. A terrace for the cat, and room in the rules for a dog.";
    if (preset === "none") return es ? "La más quieta de las tres, y la renta más baja. Terraza privada para llamar a casa en la noche." : "The quietest of the three, and the lowest rent. A private terrace for evening calls home.";
    return over ? (es ? "La más quieta de las tres. Un perro grande todavía cabe en la regla de 20 kg." : "The quietest of the three. A large dog still fits the 20 kg rule.") : (es ? "La más quieta de las tres, y la renta más baja. Terraza privada para llamar a casa en la noche." : "The quietest of the three, and the lowest rent. A private terrace for evening calls home.");
  }
  if (homeId === "juarez") {
    if (preset === "none") return es ? "A Reforma 222 son 9 minutos a pie. Más chica, pero el estudio sí es un escritorio para los días de home office." : "Walk to Reforma 222 in 9 minutes. Smaller, but the study gives you a real desk on WFH days.";
    return es ? "A Reforma 222 son 9 minutos a pie. Aceptan mascotas, con depósito de medio mes." : "Walk to Reforma 222 in 9 minutes. Pets are allowed, with a half-month deposit.";
  }
  if (preset === "cat") return es ? "Balcón con sol si el gato quiere salir, y la recámara está quieta de noche." : "A sunny balcony if the cat wants to be outside, and the bedroom is quiet at night.";
  if (preset === "both") return over ? (es ? "El balcón le sirve al gato. Un perro grande se pasa de los 15 kg de este edificio." : "The balcony works for the cat. A large dog is over this building's 15 kg line.") : (es ? "Balcón para el gato, y el edificio ya acepta un perro de menos de 15 kg." : "Balcony for the cat, and the building already allows a dog under 15 kg.");
  if (preset === "none") return es ? "Balcón con sol en una calle arbolada, y una recámara quieta de noche." : "Sunny balcony on a tree-lined block, and a quiet bedroom at night.";
  return over ? (es ? "El edificio acepta perros, pero uno grande se pasa de 15 kg. Conviene preguntar antes de elegirla." : "A dog-friendly building, but a large dog is over the 15 kg line. Worth a question before you choose it.") : (es ? "Balcón con sol en una calle arbolada, y el casero ya tiene un edificio que acepta perros. A tu perro le van a gustar las mañanas." : "Sunny balcony on a tree-lined block, and the landlord already has a dog-friendly building. Your dog will love the mornings.");
}

function homeAdvisor(homeId: string, preset: PetPreset, over: boolean, lang: Lang): string {
  const es = lang === "es";
  if (preset === "none") return es ? "Elegí esta por la calle y el traslado. No hay mascotas, así que la cláusula se queda cerrada." : "I picked this one for the street and the commute. No pets to place, so the pet clause stays closed.";
  if (preset === "cat") return homeId === "juarez" ? (es ? "La más cerca de la oficina. Aceptan un gato, con depósito de medio mes." : "Closest to the office. A cat is allowed, with a half-month deposit.") : (es ? "La elegí pensando en tu gato: espacio afuera y una recámara quieta de noche." : "I picked this one with your cat in mind: outdoor space, and a quiet room at night.");
  if (preset === "both") return over ? (es ? "El gato sí cabe. Pregunta el peso del perro antes de encariñarte con esta." : "The cat fits. Ask about the dog's weight before you fall for this one.") : (es ? "Hay lugar para el gato y el perro, y la medición de noche ya está en el expediente." : "Room for the cat and the dog, and the night reading is already on the file.");
  return over ? (es ? "El edificio acepta perros, pero el tuyo puede pasarse del límite escrito. Pregunto antes de seguir." : "A dog-friendly building, but your dog may be over the written limit. I'll ask before we go further.") : (es ? "La elegí para tu perro: balcón con sol, un edificio que acepta perros y una recámara quieta de noche." : "I picked this one for your dog: sunny balcony, a dog-friendly building, and a quiet bedroom at night.");
}

export function petClause(mix: PetMix, lang: Lang = "en"): { es: string; en: string; flag: string; tone: "green" | "amber" } {
  const t = messages[lang].pets;
  const preset = petPreset(mix);
  if (preset === "none") return { es: t.clauseNoneLegal, en: t.clauseNonePlain, flag: t.flagStandard, tone: "green" };
  if (preset === "cat") return { es: t.clauseCatLegal, en: t.clauseCatPlain, flag: t.flagStandard, tone: "green" };
  if (preset === "both" && mix.dogSize === "L") return { es: t.clauseBothLLegal, en: t.clauseBothLPlain, flag: t.flagAsk, tone: "amber" };
  if (preset === "both") return { es: t.clauseBothLLegal, en: t.clauseBothPlain(mix.dogSize), flag: t.flagStandard, tone: "green" };
  if (mix.dogSize === "L") return { es: t.clauseDogLegal, en: t.clauseDogLPlain, flag: t.flagAsk, tone: "amber" };
  const yours = mix.dogSize === "S" ? t.clauseDogS : t.clauseDogM;
  return { es: t.clauseDogLegal, en: t.clauseDogPlain(yours), flag: t.flagStandard, tone: "green" };
}

export function visitPetAsk(mix: PetMix, lang: Lang = "en"): string {
  const t = messages[lang].pets;
  const preset = petPreset(mix);
  if (preset === "cat") return t.askCat;
  if (preset === "both") return t.askPets;
  if (preset === "none") return t.askParking;
  return t.askDog;
}

export function petCompareLabel(mix: PetMix, lang: Lang = "en"): string {
  const t = messages[lang].pets;
  const preset = petPreset(mix);
  if (preset === "cat") return t.yourCat;
  if (preset === "dog") return t.yourDog;
  return t.yourPets;
}

export function petHouseholdOf(mix: PetMix): "none" | "single" | "multiple" {
  const count = petCount(mix);
  if (count === 0) return "none";
  return count === 1 ? "single" : "multiple";
}

export function checklistMonthly(ids: string[]): number {
  return FURNISH_ITEMS.filter((item) => ids.includes(item.id)).reduce((sum, item) => sum + item.monthly, 0);
}

export function furnishMonthly(mode: FurnishMode, items: string[]): number {
  if (mode === "essentials") return FURNISH_PRICE.essentials;
  if (mode === "complete") return FURNISH_PRICE.complete;
  if (mode === "checklist") return checklistMonthly(items);
  return 0;
}

function pesos(n: number, lang: Lang) {
  return n.toLocaleString(lang === "es" ? "es-MX" : "en-US");
}

export function furnishLabel(mode: FurnishMode, items: string[], lang: Lang = "en"): string {
  const t = messages[lang].pets;
  if (mode === "essentials") return t.furnishEssentials(pesos(FURNISH_PRICE.essentials, lang));
  if (mode === "complete") return t.furnishComplete(pesos(FURNISH_PRICE.complete, lang));
  if (mode === "checklist") return t.furnishPicked(pesos(checklistMonthly(items), lang));
  if (mode === "buy") return t.furnishBuy(pesos(FURNISH_PRICE.buy, lang));
  return t.furnishAsIs;
}

export function petPolicyLine(listing: Listing, lang: Lang = "en"): string {
  const t = messages[lang].pets;
  if (!listing.petsAllowed) return t.noPetsPolicy;
  const types = [
    listing.cats ? (lang === "es" ? "gatos" : "cats") : "",
    listing.dogs ? (lang === "es" ? `perros hasta ${listing.dogSizeLimit}` : `dogs to ${listing.dogSizeLimit}`) : "",
    listing.otherPets ? (lang === "es" ? "otras" : "other") : "",
  ].filter(Boolean);
  const money = [
    listing.petDeposit ? `${t.deposit} MXN ${pesos(listing.petDeposit, lang)}` : "",
    listing.petMonthly ? `MXN ${pesos(listing.petMonthly, lang)}${t.perMonth}` : "",
  ].filter(Boolean);
  return `${types.join(", ")} · ${t.max} ${listing.maxPets}${money.length ? " · " + money.join(" · ") : " · " + t.noFee}`;
}

export function householdFits(listing: Listing, mix: PetMix, lang: Lang = "en"): { ok: boolean; reason: string } {
  const t = messages[lang].pets;
  if (petCount(mix) === 0) return { ok: true, reason: t.noPetsToPlace };
  if (!listing.petsAllowed) return { ok: false, reason: t.noPetsPolicy };
  if (mix.cat > 0 && !listing.cats) return { ok: false, reason: t.catsNot };
  if (mix.other > 0 && !listing.otherPets) return { ok: false, reason: t.otherNot };
  if (mix.dog > 0 && !listing.dogs) return { ok: false, reason: t.dogsNot };
  if (mix.dog > 0 && SIZE_RANK[mix.dogSize] > SIZE_RANK[listing.dogSizeLimit]) return { ok: false, reason: t.dogsTo(listing.dogSizeLimit) };
  if (petCount(mix) > listing.maxPets) return { ok: false, reason: t.maxPets(listing.maxPets) };
  return { ok: true, reason: t.fitsLine(petSummary(mix, lang)) };
}
