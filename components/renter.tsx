"use client";

import { go, Link } from "./anchor";
import { useEffect } from "react";
import { COLONIA_OPTIONS, type Home, type Listing } from "@/lib/content";
import { furnishLabel, furnishMonthly, householdFits, petCount, petPolicyLine, petSummary } from "@/lib/household";
import { DossierScreen } from "./mobile";
import { inputClass, PhoneLink, StatusBar } from "./chrome";
import { FurnishChoice } from "./household";
import { PetFields } from "./household";
import { useI18n } from "@/lib/i18n";
import { useZaguan, type RenterState } from "@/lib/store";

const SLOTS = ["Thu 10 Dec · 11:00", "Thu 10 Dec · 18:30", "Sat 12 Dec · 10:30", "Mon 14 Dec · 17:00"];

export function monthly(listing: Listing) {
  const rent = listing.finalRent ?? listing.asking;
  const utilities = listing.power + listing.gas + listing.waterFee + listing.internetFee;
  return { rent, utilities, maintenance: listing.maintenance, allIn: rent + listing.maintenance + utilities };
}

export function listingAsHome(listing: Listing, lang: "en" | "es" = "en"): Home {
  const cost = monthly(listing);
  return {
    id: listing.id,
    name: listing.address,
    colonia: listing.colonia,
    tag: petPolicyLine(listing, lang),
    rent: cost.rent,
    allIn: cost.allIn,
    maintenance: listing.maintenance,
    utilities: cost.utilities,
    power: listing.power,
    gas: listing.gas,
    water: listing.waterFee,
    internet: listing.internetFee,
    bedsLabel: listing.bedrooms === 1 ? "1 bedroom" : `${listing.bedrooms} bd`,
    size: listing.m2,
    feature: listing.furnished,
    commute: listing.commute,
    commuteWalk: "—",
    commuteMetro: listing.metro,
    pet: petPolicyLine(listing, lang),
    quote: "",
    photo: listing.photo,
    dogCompare: listing.petsLabel,
    office: listing.commute,
    noise: listing.noiseDb ? `${listing.noiseDb} dB in the bedroom, windows closed.` : "Night reading not on file yet.",
    waterNote: listing.waterBar ? `${listing.waterBar} bar at the kitchen tap.` : "Pressure not recorded yet.",
    gasNote: "Piped natural gas where the building has it. Confirm on the visit.",
    landlord: listing.landlordType === "Individual" ? "Individual owner. Identity checked against the deed when verification is complete." : "Company landlord. Documents on file.",
    waterBar: listing.waterBar ? `${listing.waterBar} bar` : "—",
    noiseDb: listing.noiseDb ? `${listing.noiseDb} dB` : "—",
  };
}

function reasons(listing: Listing, brief: RenterState, lang: "en" | "es"): string[] {
  const cost = monthly(listing);
  const notes: string[] = [];
  if (brief.colonias.includes(listing.colonia)) notes.push(listing.colonia);
  const es = lang === "es";
  if (listing.bedrooms >= brief.bedrooms) notes.push(listing.bedrooms === brief.bedrooms ? (es ? `${listing.bedrooms} recámara${listing.bedrooms > 1 ? "s" : ""}` : `${listing.bedrooms} bedroom${listing.bedrooms > 1 ? "s" : ""}`) : (es ? `${listing.bedrooms} recámaras, sobra espacio` : `${listing.bedrooms} bd, room to spare`));
  if (cost.rent <= brief.budgetMax && cost.rent >= brief.budgetMin * 0.6) notes.push(es ? "Dentro del presupuesto" : "Inside the budget");
  const fit = householdFits(listing, brief.pets, lang);
  if (fit.ok) notes.push(fit.reason);
  if (brief.furnishLevel === "Any" || listing.furnished === brief.furnishLevel) notes.push(listing.furnished === "None" ? (es ? "Sin amueblar" : "Unfurnished") : listing.furnished === "Semi" ? (es ? "Semi" : "Semi") : listing.furnished === "Full" ? (es ? "Completo" : "Full") : listing.furnished);
  if (listing.furnished === "None" && brief.openToVeraFurnish) notes.push(es ? "Vera puede amueblar" : "Vera can furnish");
  notes.push(listing.commute + (es ? " al trabajo" : " to work"));
  return notes.slice(0, 4);
}

export function RenterBrief() {
  const { renter, setRenter } = useZaguan();
  const { lang } = useI18n();
  function toggleColonia(name: string) {
    const has = renter.colonias.includes(name);
    setRenter({ colonias: has ? renter.colonias.filter((item) => item !== name) : [...renter.colonias, name] });
  }
  return (
    <div className="bg-white">
      <StatusBar />
      <div className="px-5 pb-8">
        <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">DIEGO ÁLVAREZ · 29 · MONTERREY</div>
        <h1 className="mt-2 text-[32px] font-medium leading-9 tracking-[-0.035em]">Find a home yourself</h1>
        <p className="mt-2 text-[15px] leading-6 text-[#56564F]">{lang === "es" ? `Sin empresa en el contrato. ${petSummary(renter.pets, lang)}. Dile a Vera el presupuesto y a dónde necesitas llegar.` : `No company on the lease. ${petSummary(renter.pets, lang)}. Tell Vera the budget and where you need to be.`}</p>
        <div className="mt-5 space-y-4">
          <label className="block text-[13px] font-medium text-[#56564F]">Budget, MXN / month
            <div className="mt-2 grid grid-cols-2 gap-2">
              <input className={inputClass} type="number" value={renter.budgetMin} onChange={(e) => setRenter({ budgetMin: Number(e.target.value) })} />
              <input className={inputClass} type="number" value={renter.budgetMax} onChange={(e) => setRenter({ budgetMax: Number(e.target.value) })} />
            </div>
          </label>
          <label className="block text-[13px] font-medium text-[#56564F]">Move date
            <input className={`${inputClass} mt-2`} type="date" value={renter.moveDate} onChange={(e) => setRenter({ moveDate: e.target.value })} />
          </label>
          <div>
            <div className="text-[13px] font-medium text-[#56564F]">Colonias</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {COLONIA_OPTIONS.map((name) => {
                const on = renter.colonias.includes(name);
                return <button key={name} type="button" onClick={() => toggleColonia(name)} className={`h-9 rounded-[6px] border px-2.5 text-[13px] ${on ? "border-[#141413] bg-[#141413] text-white" : "border-[#E3E3DE]"}`}>{name}</button>;
              })}
            </div>
          </div>
          <label className="block text-[13px] font-medium text-[#56564F]">Bedrooms
            <select className={`${inputClass} mt-2`} value={renter.bedrooms} onChange={(e) => setRenter({ bedrooms: Number(e.target.value) })}>
              <option value={1}>1</option>
              <option value={2}>2</option>
              <option value={3}>3</option>
            </select>
          </label>
          <div>
            <div className="text-[13px] font-medium text-[#56564F]">Pets</div>
            <div className="mt-2"><PetFields value={renter.pets} onChange={(pets) => setRenter({ pets })} /></div>
          </div>
          <div>
            <div className="text-[13px] font-medium text-[#56564F]">Furnished</div>
            <div className="mt-2 flex gap-2">
              {(["Any", "None", "Semi", "Full"] as const).map((level) => (
                <button key={level} type="button" onClick={() => setRenter({ furnishLevel: level })} className={`h-9 flex-1 rounded-[6px] border text-[13px] ${renter.furnishLevel === level ? "border-[#141413] bg-[#141413] text-white" : "border-[#E3E3DE]"}`}>{level}</button>
              ))}
            </div>
            <label className="mt-2 flex items-center gap-2 text-[14px]">
              <input type="checkbox" checked={renter.openToVeraFurnish} onChange={(e) => setRenter({ openToVeraFurnish: e.target.checked, furnishMode: e.target.checked && renter.furnishMode === "as-is" ? "essentials" : renter.furnishMode })} />
              Open to unfurnished, if Vera furnishes it
            </label>
            {renter.openToVeraFurnish && (
              <div className="mt-3">
                <FurnishChoice mode={renter.furnishMode} items={renter.furnishItems} onMode={(furnishMode) => setRenter({ furnishMode })} onItems={(furnishItems) => setRenter({ furnishItems })} />
              </div>
            )}
          </div>
          <label className="block text-[13px] font-medium text-[#56564F]">Work, for the commute
            <input className={`${inputClass} mt-2`} value={renter.work} onChange={(e) => setRenter({ work: e.target.value })} />
          </label>
        </div>
        <button type="button" onClick={() => go("/r/homes")} className="tour-hint mt-6 h-12 w-full rounded-[6px] bg-[#141413] text-[16px] font-medium text-white">{lang === "es" ? "Ver casas verificadas" : "See verified homes"}</button>
        <PhoneLink />
      </div>
    </div>
  );
}

export function RenterHomes() {
  const { listings, renter, setRenter } = useZaguan();
  const { lang } = useI18n();
  const rows = listings
    .filter((listing) => renter.colonias.length === 0 || renter.colonias.includes(listing.colonia))
    .filter((listing) => listing.bedrooms >= renter.bedrooms)
    .filter((listing) => renter.furnishLevel === "Any" || listing.furnished === renter.furnishLevel || (renter.openToVeraFurnish && listing.furnished === "None"))
    .filter((listing) => householdFits(listing, renter.pets, lang).ok)
    .filter((listing) => (listing.finalRent ?? listing.asking) <= renter.budgetMax);
  const shown = rows.length ? rows : listings.filter((listing) => listing.cats || listing.petsAllowed);
  return (
    <div className="bg-white">
      <StatusBar />
      <div className="px-5 pb-8">
        <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">{lang === "es" ? "PARA DIEGO" : "FOR DIEGO"} · {petSummary(renter.pets, lang).toUpperCase()} · {renter.work}</div>
        <h1 className="mt-2 text-[32px] font-medium tracking-[-0.035em]">{lang === "es" ? "Casas verificadas" : "Verified homes"}</h1>
        <p className="mt-1 text-[15px] text-[#56564F]">{lang === "es" ? "Renta más mantenimiento y servicios. Sin comisión para quien renta." : "Rent plus maintenance and utilities. No broker fee for renters."}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-[12px]">
          <span className="rounded-full bg-[#F4F4F1] px-2 py-1">Up to {renter.budgetMax.toLocaleString("en-US")}</span>
          <span className="rounded-full bg-[#F4F4F1] px-2 py-1">{renter.bedrooms}+ bd</span>
          <span className="rounded-full bg-[#F4F4F1] px-2 py-1">{petSummary(renter.pets, lang)}</span>
        </div>
        <div className="mt-4 space-y-4">
          {shown.map((listing, index) => {
            const cost = monthly(listing);
            return (
              <Link key={listing.id} href={`/r/home/${listing.id}`} onClick={() => setRenter({ listingId: listing.id })} className={`block overflow-hidden rounded-[14px] border border-[#E3E3DE] ${index === 0 ? "tour-hint" : ""}`}>
                <div className="relative h-36 bg-cover bg-center" style={{ backgroundImage: `url(${listing.photo})` }}>
                  {listing.verifiedChecks >= 18 && <span className="absolute left-3 top-3 rounded-full bg-[#E4F0EA] px-2 py-1 text-[12px] font-medium text-[#0D6A51]">Verified by Vera</span>}
                </div>
                <div className="p-4">
                  <div className="font-mono text-[11px] tracking-[0.06em] text-[#70706A]">{listing.colonia.toUpperCase()}</div>
                  <div className="mt-1 text-[18px] font-medium">{listing.address}</div>
                  <div className="text-[13px] text-[#56564F]">{listing.bedrooms} bd · {listing.m2} m² · {listing.commute}</div>
                  {listing.furnished === "None" && renter.openToVeraFurnish ? (
                    <div className="mt-1 text-[13px]">{lang === "es" ? "Sin amueblar" : "Unfurnished"} · MXN {cost.rent.toLocaleString(lang === "es" ? "es-MX" : "en-US")} + {lang === "es" ? "amueblar desde 1,800/mes" : "furnish from 1,800/mo"}</div>
                  ) : (
                    <div className="mt-1 text-[13px] text-[#56564F]">{listing.furnished}</div>
                  )}
                  <div className="mt-2 text-[20px] font-medium tracking-[-0.02em]">MXN {(cost.allIn + (listing.furnished === "None" ? furnishMonthly(renter.furnishMode, renter.furnishItems) : 0) + (petCount(renter.pets) > 0 ? listing.petMonthly : 0)).toLocaleString("en-US")}<span className="text-[12px] font-normal text-[#56564F]"> / month all-in</span></div>
                  <div className="text-[12px] text-[#56564F]">Rent {cost.rent.toLocaleString("en-US")} · maintenance {cost.maintenance.toLocaleString("en-US")} · utilities {cost.utilities.toLocaleString("en-US")}</div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {reasons(listing, renter, lang).map((reason) => <span key={reason} className="rounded-full bg-[#F4F4F1] px-2 py-0.5 text-[12px]">{reason}</span>)}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
        <PhoneLink />
      </div>
    </div>
  );
}

export function RenterDossier({ id }: { id: string }) {
  const { listings, renter, setRenter } = useZaguan();
  const { lang } = useI18n();
  const listing = listings.find((row) => row.id === id) ?? listings[0];
  useEffect(() => {
    if (renter.listingId !== listing.id) setRenter({ listingId: listing.id });
  }, [listing.id, renter.listingId, setRenter]);
  const cost = monthly(listing);
  const pack = listing.furnished === "None" ? furnishMonthly(renter.furnishMode, renter.furnishItems) : 0;
  const petFee = petCount(renter.pets) > 0 ? listing.petMonthly : 0;
  const home = listingAsHome(listing, lang);
  home.allIn = cost.allIn + pack + petFee;
  home.pet = `${petSummary(renter.pets, lang)}. ${householdFits(listing, renter.pets, lang).reason}. ${lang === "es" ? "Política" : "Policy"}: ${petPolicyLine(listing, lang)}.`;
  const fit = householdFits(listing, renter.pets, lang);
  return (
    <DossierScreen
      home={home}
      backHref="/r/homes"
      bookHref="/r/visit"
      bookLabel="Book a visit"
      quote={fit.ok ? (lang === "es" ? `${petSummary(renter.pets, lang)} sí cabe. La medición de noche está en el expediente y el total incluye servicios.` : `${petSummary(renter.pets, lang)} fits this building. The night reading is on file, and the all-in number includes utilities.`) : (lang === "es" ? "Las mediciones están en el expediente. Esta mezcla de mascotas no cabe en la política escrita." : "The readings are on the file. This pet mix does not fit the written policy.")}
      speaker="From the verification file"
      position="Verified by Vera"
      destination={renter.work}
      extra={listing.furnished === "None" ? (
        <div className="mt-6">
          <h2 className="text-[18px] font-medium">Furnish this home</h2>
          <p className="mt-1 text-[14px] text-[#56564F]">It is unfurnished. Vera can deliver furniture before move-in.</p>
          <div className="mt-3">
            <FurnishChoice mode={renter.furnishMode} items={renter.furnishItems} onMode={(furnishMode) => setRenter({ furnishMode })} onItems={(furnishItems) => setRenter({ furnishItems })} />
          </div>
          <p className="mt-2 text-[14px]">{lang === "es" ? "Costo mensual completo" : "Full monthly cost"} MXN {(cost.allIn + pack + petFee).toLocaleString(lang === "es" ? "es-MX" : "en-US")}{renter.furnishMode === "as-is" ? (lang === "es" ? ". Amueblar desde MXN 1,800/mes." : ". Furnish from MXN 1,800/mo.") : renter.furnishMode === "buy" ? `, ${lang === "es" ? "más" : "plus"} ${furnishLabel("buy", [], lang)}.` : `, ${lang === "es" ? "incluido" : "including"} ${furnishLabel(renter.furnishMode, renter.furnishItems, lang)}.`}</p>
        </div>
      ) : null}
    />
  );
}

export function RenterVisit() {
  const { renter, setRenter, listings } = useZaguan();
  const { lang } = useI18n();
  const listing = listings.find((row) => row.id === renter.listingId) ?? listings[0];
  return (
    <div className="bg-white">
      <StatusBar />
      <div className="px-5 pb-8">
        <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">{listing.address.toUpperCase()}</div>
        <h1 className="mt-2 text-[32px] font-medium tracking-[-0.035em]">Book a visit</h1>
        <p className="mt-1 text-[15px] text-[#56564F]">You choose the time. No employer has to approve it.</p>
        <div className="mt-4 flex gap-2">
          {(["In person", "Video"] as const).map((mode) => (
            <button key={mode} type="button" onClick={() => setRenter({ visitMode: mode })} className={`h-10 flex-1 rounded-[6px] border text-[14px] font-medium ${renter.visitMode === mode ? "border-[#141413] bg-[#141413] text-white" : "border-[#E3E3DE]"}`}>{mode}</button>
          ))}
        </div>
        <div className="mt-4 space-y-2">
          {SLOTS.map((slot) => (
            <button key={slot} type="button" onClick={() => setRenter({ slot })} className={`flex h-12 w-full items-center justify-between rounded-[10px] border px-3 text-[15px] ${renter.slot === slot ? "border-[#0D6A51] bg-[#E4F0EA]" : "border-[#E3E3DE]"}`}>
              <span>{slot}</span>
              <span className="font-mono text-[12px] text-[#56564F]">{renter.visitMode === "Video" ? "VIDEO" : "AT THE DOOR"}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => go("/r/plan")} className="tour-hint mt-6 h-12 w-full rounded-[6px] bg-[#141413] text-[16px] font-medium text-white">{lang === "es" ? "Apartar" : "Hold"} {renter.slot}</button>
        <PhoneLink />
      </div>
    </div>
  );
}

export function RenterPlan() {
  const { renter, setRenter, listings } = useZaguan();
  const { lang } = useI18n();
  const listing = listings.find((row) => row.id === renter.listingId) ?? listings[0];
  const cost = monthly(listing);
  const pack = listing.furnished === "None" ? furnishMonthly(renter.furnishMode, renter.furnishItems) : 0;
  const petFee = petCount(renter.pets) > 0 ? listing.petMonthly : 0;
  return (
    <div className="bg-white">
      <StatusBar />
      <div className="px-5 pb-8">
        <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#0D6A51]">{lang === "es" ? "SIN COMISIÓN PARA QUIEN RENTA" : "NO BROKER FEE FOR RENTERS"}</div>
        <h1 className="mt-2 text-[32px] font-medium leading-9 tracking-[-0.035em]">{lang === "es" ? "Elige un plan" : "Choose a plan"}</h1>
        <p className="mt-2 text-[15px] leading-6 text-[#56564F]">{lang === "es" ? "Nunca le pagas comisión a Vera. La paga el casero. El concierge es opcional." : "You never pay Vera a commission. The landlord pays that. A concierge is optional."}</p>
        <div className="mt-4">
          <div className="text-[13px] font-medium text-[#56564F]">{lang === "es" ? "Amueblado" : "Furnishing"}</div>
          <div className="mt-2">
            <FurnishChoice mode={renter.furnishMode} items={renter.furnishItems} onMode={(furnishMode) => setRenter({ furnishMode })} onItems={(furnishItems) => setRenter({ furnishItems })} />
          </div>
          <p className="mt-2 text-[14px]">{listing.furnished === "None" ? `${lang === "es" ? "Sin amueblar" : "Unfurnished"} · MXN ${cost.rent.toLocaleString(lang === "es" ? "es-MX" : "en-US")} + ${renter.furnishMode === "as-is" ? (lang === "es" ? "amueblar desde 1,800/mes" : "furnish from 1,800/mo") : furnishLabel(renter.furnishMode, renter.furnishItems, lang)}. ${lang === "es" ? "Mes completo" : "Full month"} MXN ${(cost.allIn + pack + petFee).toLocaleString(lang === "es" ? "es-MX" : "en-US")}.` : `${lang === "es" ? "Esta casa está" : "This home is"} ${listing.furnished === "Full" ? (lang === "es" ? "amueblada" : "fully furnished") : listing.furnished === "Semi" ? (lang === "es" ? "semi amueblada" : "semi-furnished") : (lang === "es" ? "sin amueblar" : "unfurnished")}. ${lang === "es" ? "El paquete es para una sin amueblar, desde MXN 1,800/mes." : "A package is for an unfurnished one, from MXN 1,800/mo."}`}</p>
        </div>
        <button type="button" onClick={() => setRenter({ plan: "self-serve" })} className={`mt-5 w-full rounded-[14px] border p-4 text-left ${renter.plan === "self-serve" ? "border-[#141413]" : "border-[#E3E3DE]"}`}>
          <div className="flex items-baseline justify-between"><span className="text-[18px] font-medium">{lang === "es" ? "Solo, gratis" : "Free self-serve"}</span><span className="font-medium">MXN 0</span></div>
          <p className="mt-1 text-[14px] leading-5 text-[#56564F]">{lang === "es" ? "Tú solicitas y firmas. El casero le paga a Vera. Tú pagas la renta." : "You apply and sign yourself. The landlord pays Vera. You pay the rent."}</p>
        </button>
        <button type="button" onClick={() => setRenter({ plan: "concierge" })} className={`mt-3 w-full rounded-[14px] border p-4 text-left ${renter.plan === "concierge" ? "border-[#0D6A51] bg-[#E4F0EA]" : "border-[#E3E3DE]"}`}>
          <div className="flex items-baseline justify-between"><span className="text-[18px] font-medium">{lang === "es" ? "Concierge" : "Concierge"}</span><span className="font-medium">MXN 2,900</span></div>
          <p className="mt-1 text-[14px] leading-5 text-[#56564F]">{lang === "es" ? "Una cuota fija. Una asesora negocia, revisa el contrato y acompaña la mudanza." : "A flat fee. An advisor negotiates, checks the contract, and handles move-in."}</p>
        </button>
        <button type="button" onClick={() => go("/r/apply")} className="tour-hint mt-6 h-12 w-full rounded-[6px] bg-[#141413] text-[16px] font-medium text-white">{lang === "es" ? "Seguir con" : "Continue with"} {renter.plan === "concierge" ? "concierge" : (lang === "es" ? "el plan solo" : "self-serve")}</button>
        <PhoneLink />
      </div>
    </div>
  );
}

export function RenterApply() {
  const { renter, setRenter, listings, signRenter } = useZaguan();
  const { lang } = useI18n();
  const listing = listings.find((row) => row.id === renter.listingId) ?? listings[0];
  const cost = monthly(listing);
  const pack = listing.furnished === "None" ? furnishMonthly(renter.furnishMode, renter.furnishItems) : 0;
  const petFee = petCount(renter.pets) > 0 ? listing.petMonthly : 0;
  const full = cost.allIn + pack + petFee;
  return (
    <div className="bg-white">
      <StatusBar />
      <div className="px-5 pb-8">
        <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">{listing.colonia.toUpperCase()} · {renter.plan === "concierge" ? "CONCIERGE" : "SELF-SERVE"}</div>
        <h1 className="mt-2 text-[32px] font-medium leading-9 tracking-[-0.035em]">Apply and sign</h1>
        <p className="mt-2 text-[15px] text-[#56564F]">{listing.address}. {lang === "es" ? "Total" : "All-in"} MXN {full.toLocaleString(lang === "es" ? "es-MX" : "en-US")} {lang === "es" ? "al mes" : "a month"}{pack ? `, ${lang === "es" ? "incluido" : "including"} ${furnishLabel(renter.furnishMode, renter.furnishItems, lang)}` : ""}. {lang === "es" ? "Sin comisión." : "No broker fee."}</p>
        <label className="mt-4 flex items-start justify-between gap-3 rounded-[12px] bg-[#E4F0EA] p-3 text-[14px]">
          <span><span className="block font-medium">No aval</span><span className="text-[#56564F]">A póliza jurídica instead of a local guarantor. You can still qualify from Monterrey.</span></span>
          <input type="checkbox" checked={renter.noAval} onChange={(e) => setRenter({ noAval: e.target.checked })} />
        </label>
        <div className="mt-4 space-y-3">
          <Clause es="La renta mensual incluye lo pactado, pagadera dentro de los primeros cinco días." en={`MXN ${cost.rent.toLocaleString("en-US")} rent, due by the 5th. Maintenance and utilities are extra and shown above.`} />
          <Clause es="El depósito será de un mes de renta." en="One month deposit. That is the legal cap." />
          <Clause es={`Se permiten las mascotas acordadas: ${petSummary(renter.pets, "es")}. Sin cuota de corredor para el inquilino.`} en={lang === "es" ? `${petSummary(renter.pets, lang)}. ${petPolicyLine(listing, lang)}. No le pagas comisión a Vera. La paga el casero.` : `${petSummary(renter.pets, lang)}. ${petPolicyLine(listing, lang)}. You do not pay Vera a broker fee. The landlord does.`} />
        </div>
        <button
          type="button"
          onClick={() => {
            signRenter();
            go("/r/move-in");
          }}
          className="tour-hint mt-6 h-12 w-full rounded-[6px] bg-[#141413] text-[16px] font-medium text-white"
        >
          {renter.signed ? "Signed" : "Sign the application"}
        </button>
        <p className="mt-3 text-[13px] text-[#56564F]">Signing shares an anonymised row with market insights, marked as a direct renter. Your name and the address stay off that file.</p>
        <PhoneLink />
      </div>
    </div>
  );
}

function Clause({ es, en }: { es: string; en: string }) {
  return (
    <div className="rounded-[12px] border border-[#E3E3DE] p-3">
      <div className="font-mono text-[11px] text-[#70706A]">ESPAÑOL · VINCULANTE</div>
      <p className="text-[14px] leading-5">{es}</p>
      <div className="mt-2 font-mono text-[11px] text-[#0D6A51]">IN PLAIN ENGLISH</div>
      <p className="text-[14px] leading-5">{en}</p>
    </div>
  );
}

export function RenterMoveIn() {
  const { renter, setRenter, listings } = useZaguan();
  const { lang } = useI18n();
  const listing = listings.find((row) => row.id === renter.listingId) ?? listings[0];
  const items = [
    ["keys", "Collect the keys", "Count them at the door."],
    ["cat", lang === "es" ? "Confirmar por escrito la regla de mascotas" : "Confirm the pet rule in writing", `${petSummary(renter.pets, lang)}. ${petPolicyLine(listing, lang)}.`],
    ["meters", "Photo the meters", "So the first bill starts fair."],
    ["internet", "Book the internet install", `For the move on ${renter.moveDate}.`],
  ] as const;
  function toggle(id: string) {
    const has = renter.checks.includes(id);
    setRenter({ checks: has ? renter.checks.filter((item) => item !== id) : [...renter.checks, id] });
  }
  return (
    <div className="bg-white">
      <StatusBar />
      <div className="px-5 pb-8">
        <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">MOVE-IN · {listing.colonia.toUpperCase()}</div>
        <h1 className="mt-2 text-[32px] font-medium tracking-[-0.035em]">Welcome, Diego</h1>
        <p className="mt-1 text-[15px] text-[#56564F]">{listing.address}. {petCount(renter.pets) ? (lang === "es" ? `${petSummary(renter.pets, lang)} se mudan contigo.` : `${petSummary(renter.pets, lang)} come with you.`) : (lang === "es" ? "No hay mascotas en esta mudanza." : "No pets on this move.")} {renter.plan === "concierge" ? (lang === "es" ? "El concierge sigue en el hilo hasta el día 30." : "Concierge stays on the thread through day 30.") : (lang === "es" ? "Tratas directo con el casero. Vera ya cobró su cuota de ellos." : "You handle the landlord directly. Vera already took its fee from them.")}</p>
        <ul className="mt-4">
          {items.map(([id, title, meta]) => {
            const on = renter.checks.includes(id);
            return (
              <li key={id}>
                <button type="button" onClick={() => toggle(id)} className="flex w-full gap-3 border-b border-[#E3E3DE] py-3 text-left">
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[12px] ${on ? "bg-[#0D6A51] text-white" : "border border-[#C8C8C2]"}`}>{on ? "✓" : ""}</span>
                  <span><span className="block text-[15px]">{title}</span><span className="text-[13px] text-[#56564F]">{meta}</span></span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-[14px] text-[#56564F]">{renter.checks.length} of {items.length} done. This placement is filed as a direct renter, not an employer move.</p>
        <PhoneLink />
      </div>
    </div>
  );
}
