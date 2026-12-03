"use client";

import { go, Link } from "./anchor";
import { useEffect, useMemo, useRef, useState } from "react";
import { HOMES } from "@/lib/content";
import { dogSizeFromAnswer, employeeHomePet, petClause, petCompareLabel, petPreset, petsForPreset, petSummary, priyaPets, visitPetAsk, type PetMix, type PetPreset } from "@/lib/household";
import { CHECKS, blankIssue, defaultIssues, issueCopy, openIssues, type CheckState, type Severity, type VisitIssue } from "@/lib/issues";
import { freshIssues, isPending, leg, nextStopId, retime, shiftStop, sortByTime, started, stopKicker, stopProgress, STOPS, type StopId, type StopOutcome } from "@/lib/route";
import { defaultDeal, factsFromListing, useZaguan, type DealDraft, type FactsDraft } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import type { Lang } from "@/lib/lang";
import { PhoneLink, Seg, StatusBar, inputClass } from "./chrome";
import { FurnishChoice, PetFields } from "./household";

export function WelcomeScreen() {
  const { employee, setEmployee } = useZaguan();
  const { m } = useI18n();
  const w = m.welcome;
  const pets = employee.pets ?? priyaPets;
  const preset = petPreset(pets);
  function setPreset(next: PetPreset) {
    setEmployee({ pets: petsForPreset(next, dogSizeFromAnswer(employee.dog)) });
  }
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <StatusBar />
      <div className="flex items-center gap-3 px-5 pt-2">
        <img src="/photos/mariana.jpg" alt="" className="h-11 w-11 rounded-full object-cover" />
        <div className="flex-1">
          <div className="text-[16px] font-medium">Mariana Cortés</div>
          <div className="text-[13px] text-[#56564F]">{w.advisor}</div>
        </div>
        <div className="flex items-center gap-1.5 text-[12px] text-[#0D6A51]"><span className="h-1.5 w-1.5 rounded-full bg-[#0D6A51]" />{w.online}</div>
      </div>
      <div className="px-5 pt-6">
        <div className="font-mono text-[12px] font-medium text-[#70706A]">{w.when}</div>
        <div className="mt-3 max-w-[310px] rounded-[14px] bg-[#F4F4F1] px-4 py-3 text-[16px] leading-6">
          <p>{w.hola}</p>
          <p className="mt-2">{w.intro}</p>
        </div>
        <p className="mt-4 text-[15px] text-[#56564F]">{w.prompt}</p>
      </div>
      <div className="mt-5 space-y-5 px-5">
        <div>
          <div className="text-[13px] font-medium text-[#56564F]">{w.priyaPets}</div>
          <div className="mt-2 flex gap-2">
            {([["none", m.pets.none], ["cat", m.pets.cat], ["dog", m.pets.dog], ["both", m.pets.both]] as const).map(([option, label]) => (
              <button key={option} type="button" onClick={() => setPreset(option)} className={`h-9 flex-1 rounded-[6px] border text-[13px] font-medium ${preset === option ? "border-[#141413] bg-[#141413] text-white" : "border-[#E3E3DE]"}`}>{label}</button>
            ))}
          </div>
        </div>
        <Choice title={w.street} value={employee.street} options={[w.quiet, w.lively, w.either]} ids={["Quiet", "Lively", "Either"]} onChange={(street) => setEmployee({ street })} />
        <Choice title={w.wfh} value={employee.wfh} options={[w.never, w.some, w.every]} ids={["Never", "2–3 days", "Every day"]} onChange={(wfh) => setEmployee({ wfh })} />
        {(preset === "dog" || preset === "both") && (
          <Choice title={w.dogSize} value={employee.dog} options={[w.under, w.medium, w.large]} ids={["Under 10 kg", "Medium", "Large"]} onChange={(dog) => setEmployee({ dog, pets: { ...pets, dogSize: dogSizeFromAnswer(dog), dog: Math.max(pets.dog, 1), none: false } })} />
        )}
        {(preset === "cat" || preset === "both") && (
          <Choice title={w.catQ} value={employee.catSpace} options={[w.indoor, w.balcony, w.either]} ids={["Indoor only", "Balcony or terrace", "Either"]} onChange={(catSpace) => setEmployee({ catSpace })} />
        )}
        {preset === "none" && (
          <Choice title={w.parking} value={employee.parkingNeed} options={[w.no, w.oneSpot, w.twoSpots]} ids={["No", "1 spot", "2 spots"]} onChange={(parkingNeed) => setEmployee({ parkingNeed })} />
        )}
      </div>
      <div className="mt-auto px-5 pb-6 pt-8">
        <button onClick={() => go("/m/shortlist")} className="tour-hint h-[50px] w-full rounded-[6px] bg-[#141413] text-[16px] font-medium text-white">{w.continue}</button>
        <p className="mt-3 text-center text-[13px] text-[#56564F]">{w.paid}</p>
        <PhoneLink />
      </div>
    </div>
  );
}

function Choice({ title, value, options, ids, onChange }: { title: string; value: string | null; options: string[]; ids?: string[]; onChange: (value: string) => void }) {
  return (
    <div>
      <div className="text-[15px] font-medium">{title}</div>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option, index) => {
          const id = ids?.[index] ?? option;
          const on = value === id;
          return (
            <button key={id} onClick={() => onChange(id)} className={`flex h-10 items-center gap-2 rounded-[6px] border px-3 text-[14px] font-medium ${on ? "border-[#141413]" : "border-[#E3E3DE] text-[#56564F]"}`}>
              {on && <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#141413] text-white"><svg width="8" height="8" viewBox="0 0 10 10"><path d="M2 5.2l2 2L8 3" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg></span>}
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ShortlistScreen() {
  const { employee, setEmployee } = useZaguan();
  const { m, lang } = useI18n();
  const s = m.shortlist;
  const pets = employee.pets ?? priyaPets;
  const reasons = s.reasons;
  return (
    <div className="bg-white">
      <StatusBar />
      <div className="px-5 pb-8">
        <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">{s.when}</div>
        <h1 className="mt-2 text-[34px] font-medium tracking-[-0.035em]">{s.title}</h1>
        <p className="mt-1 text-[15px] text-[#56564F]">{s.sub}</p>
        <div className="mt-5 space-y-4">
          {HOMES.map((home) => {
            const view = employeeHomePet(home.id, pets, employee.catSpace, lang);
            return (
            <Link key={home.id} href={`/m/home/${home.id}`} className={`block overflow-hidden rounded-[14px] border border-[#E3E3DE] ${home.id === "zacatecas" ? "tour-hint" : ""}`}>
              <div className="relative h-40 bg-cover bg-center" style={{ backgroundImage: `url(${home.photo})` }}>
                <span className="absolute left-3 top-3 rounded-full bg-white px-2 py-1 text-[12px] font-medium">{view.tag}</span>
              </div>
              <div className="p-4">
                <div className="font-mono text-[11px] tracking-[0.06em] text-[#70706A]">{s.home} · {home.colonia.toUpperCase()}</div>
                <div className="mt-1 flex items-baseline justify-between">
                  <div className="text-[20px] font-medium">{home.name}</div>
                  <div className="font-medium">MXN {home.rent.toLocaleString(lang === "es" ? "es-MX" : "en-US")}<span className="text-[12px] font-normal text-[#56564F]"> {s.month}</span></div>
                </div>
                <div className="text-[13px] text-[#56564F]">{home.bedsLabel} · {home.size} m² · {home.feature} · {home.commute}</div>
                <div className="mt-1 text-[13px]">{view.line}</div>
                <p className="mt-2 text-[14px] leading-5 text-[#56564F]">“{view.quote}”</p>
              </div>
            </Link>
            );
          })}
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="font-mono text-[11px] text-[#70706A]"><tr><th className="py-1">{s.compare}</th>{HOMES.map((h) => <th key={h.id} className="py-1">{h.name.split(" ")[0]}</th>)}</tr></thead>
            <tbody>
              <tr className="border-t border-[#E3E3DE]"><td className="py-2">{s.rent}</td>{HOMES.map((h) => <td key={h.id}>{h.rent.toLocaleString(lang === "es" ? "es-MX" : "en-US")}</td>)}</tr>
              <tr className="border-t border-[#E3E3DE]"><td className="py-2">{s.office}</td>{HOMES.map((h) => <td key={h.id}>{h.office}</td>)}</tr>
              <tr className="border-t border-[#E3E3DE]"><td className="py-2">{s.size}</td>{HOMES.map((h) => <td key={h.id}>{h.size} m²</td>)}</tr>
              <tr className="border-t border-[#E3E3DE]"><td className="py-2">{petCompareLabel(pets, lang)}</td>{HOMES.map((h) => <td key={h.id}>{employeeHomePet(h.id, pets, employee.catSpace, lang).compare}</td>)}</tr>
            </tbody>
          </table>
        </div>
        <Link href="/m/visit" className="mt-4 flex h-12 items-center justify-center rounded-[6px] bg-[#141413] text-[16px] font-medium text-white">{s.book}</Link>
        <div className="mt-6">
          <div className="text-[16px] font-medium">{s.noneTitle}</div>
          <p className="text-[14px] text-[#56564F]">{s.noneBody}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {reasons.map((reason, index) => (
              <button key={reason} onClick={() => setEmployee({ reason: String(index) })} className={`h-9 rounded-full border px-3 text-[13px] ${employee.reason === String(index) ? "border-[#141413] bg-[#141413] text-white" : "border-[#E3E3DE]"}`}>{reason}</button>
            ))}
          </div>
          {employee.reason && <p className="mt-3 text-[14px] text-[#0D6A51]">{s.noted}</p>}
        </div>
        <PhoneLink />
      </div>
    </div>
  );
}

export function DossierScreen({
  id,
  home: given,
  backHref = "/m/shortlist",
  bookHref = "/m/visit",
  bookLabel = "Book video visit",
  quote = "I picked this one for your dog: sunny balcony, a dog-friendly building, and a quiet bedroom at night.",
  speaker = "Mariana, your advisor",
  position,
  destination = "Reforma 222",
  extra,
}: {
  id?: string;
  home?: (typeof HOMES)[number];
  backHref?: string;
  bookHref?: string;
  bookLabel?: string;
  quote?: string;
  speaker?: string;
  position?: string;
  destination?: string;
  extra?: React.ReactNode;
}) {
  const { employee, listings } = useZaguan();
  const { m, lang } = useI18n();
  const d = m.dossier;
  const home = given ?? HOMES.find((item) => item.id === id) ?? HOMES[0];
  const issueListing = listings.find((row) => row.id === home.id) ?? (home.id === "zacatecas" ? listings.find((row) => row.id === "ZAG-CDMX-0412") : undefined);
  const known = openIssues(issueListing?.issues ?? []);
  const index = Math.max(0, HOMES.findIndex((item) => item.id === home.id));
  const forEmployee = !given;
  const view = forEmployee ? employeeHomePet(home.id, employee.pets ?? priyaPets, employee.catSpace, lang) : null;
  const [ask, setAsk] = useState(false);
  const [note, setNote] = useState("");
  return (
    <div className="bg-white">
      <div className="relative">
        <div className="h-64 bg-cover bg-center" style={{ backgroundImage: `url(${home.id === "zacatecas" ? "/photos/hero-living.jpg" : home.photo})` }} />
        <div className="absolute inset-x-0 top-0"><StatusBar light /></div>
        <Link href={backHref} className="absolute left-4 top-12 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[18px]">‹</Link>
        <div className="absolute right-4 top-12 rounded-full bg-white px-3 py-1 text-[13px]">{position ?? `Home ${index + 1} of 3`}</div>
        <div className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2 py-1 text-[12px] text-white">+21</div>
      </div>
      <div className="px-5 pb-8 pt-4">
        <div className="text-[13px] text-[#56564F]">{view?.tag ?? home.tag} · {home.colonia}</div>
        <h1 className="mt-1 text-[32px] font-medium tracking-[-0.035em]">{home.name}</h1>
        <p className="text-[15px] text-[#56564F]">{home.bedsLabel === "2 bd" ? (lang === "es" ? "2 recámaras" : "2 bedrooms") : home.bedsLabel} · {home.size} m² · {home.feature.toLowerCase()} · MXN {home.rent.toLocaleString(lang === "es" ? "es-MX" : "en-US")}{forEmployee ? d.month : " / month"}</p>
        <div className="mt-4 rounded-[12px] bg-[#E4F0EA] px-3 py-2 text-[13px] font-medium text-[#0D6A51]">{forEmployee ? d.verified : "Verified in person by Mariana C."}</div>
        <div className="mt-1 font-mono text-[11px] tracking-[0.04em] text-[#70706A]">{forEmployee ? d.checks : "UNIT 25 NOV · 18 OF 18 CHECKS · 47 ITEMS"}</div>
        <div className="mt-4 flex gap-3">
          <img src="/photos/mariana.jpg" alt="" className="h-9 w-9 rounded-full object-cover" />
          <p className="text-[15px] leading-6">“{view?.advisor ?? quote}” <span className="text-[#56564F]">{speaker}</span></p>
        </div>
        <div className="mt-6 flex items-baseline justify-between">
          <h2 className="text-[18px] font-medium">{forEmployee ? d.measured : "What Mariana measured"}</h2>
          <span className="text-[13px] text-[#56564F]">{forEmployee ? d.all : "All 47"}</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Measure k={forEmployee ? d.water : "Water pressure"} v={home.waterBar} d={forEmployee ? d.waterNote : "Strong shower, pump installed. 25 NOV · 08:10"} />
          <Measure k={forEmployee ? d.noise : "Night noise"} v={home.noiseDb} d={forEmployee ? d.noiseNote : "Bedroom, windows closed. 25 NOV · 22:15"} />
        </div>
        <h2 className="mt-6 text-[18px] font-medium">{forEmployee ? d.getting : "Getting to"} {destination}</h2>
        <div className="font-mono text-[11px] tracking-[0.04em] text-[#70706A]">{forEmployee ? d.leaving : "LEAVING 08:30 ON A WEEKDAY"}</div>
        {[[forEmployee ? d.car : "By car", home.commute.replace(" car", "").replace(" walk", "")], [forEmployee ? d.walk : "Walking", home.commuteWalk], [forEmployee ? d.metro : "Metro, Line 1", home.commuteMetro]].map(([k, v]) => (
          <div key={k} className="flex justify-between border-b border-[#E3E3DE] py-3 text-[15px]"><span>{k}</span><span className="font-medium">{v}</span></div>
        ))}
        <h2 className="mt-6 text-[18px] font-medium">{forEmployee ? d.pay : "What you'll pay each month"}</h2>
        <div className="mt-2 flex items-baseline justify-between"><span className="text-[14px] text-[#56564F]">{forEmployee ? d.allIn : "All-in per month"}</span><span className="text-[22px] font-medium">MXN {home.allIn.toLocaleString(lang === "es" ? "es-MX" : "en-US")}</span></div>
        <Line k={forEmployee ? d.rent : "Rent"} v={home.rent} lang={lang} />
        <Line k={forEmployee ? d.maintenance : "Maintenance"} v={home.maintenance} lang={lang} />
        <Line k={forEmployee ? d.utilities : "Utilities est."} v={home.utilities} lang={lang} />
        <p className="mt-2 text-[13px] text-[#56564F]">Utilities: power {home.power}, gas {home.gas}, water {home.water}, internet {home.internet}.</p>
        {extra}
        {known.length > 0 && (
          <div className="mt-6">
            <h2 className="text-[18px] font-medium">{issueCopy[lang].known}</h2>
            <ul className="mt-2">
              {known.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-3 border-t border-[#E3E3DE] py-2 text-[14px]">
                  <span>{issueLabel(item, lang)}</span>
                  <span className={`text-[12px] ${item.resolved ? "text-[#0D6A51]" : "text-[#8F5300]"}`}>{item.resolved ? issueCopy[lang].fixed : issueCopy[lang].toFix}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <h2 className="mt-6 text-[18px] font-medium">{forEmployee ? d.good : "Good to know"}</h2>
        <Know k={forEmployee ? d.pets : "PETS"} v={view?.dossier ?? `${home.pet}.`} />
        <Know k={forEmployee ? d.noiseK : "NOISE"} v={home.noise} />
        <Know k={forEmployee ? d.waterK : "WATER"} v={home.waterNote} />
        <Know k={forEmployee ? d.gasK : "GAS"} v={home.gasNote} />
        <Know k={forEmployee ? d.landlord : "LANDLORD"} v={home.landlord} />
        <div className="mt-6 grid grid-cols-2 gap-2">
          <button onClick={() => setAsk(true)} className="h-12 rounded-[6px] border border-[#E3E3DE] text-[15px] font-medium">{forEmployee ? d.ask : "Ask Mariana"}</button>
          <Link href={bookHref} className="tour-hint flex h-12 items-center justify-center rounded-[6px] bg-[#141413] text-[15px] font-medium text-white">{forEmployee && bookLabel === "Book video visit" ? d.book : bookLabel}</Link>
        </div>
        {ask && (
          <div className="mt-3 rounded-[12px] border border-[#E3E3DE] p-3">
            <textarea className={`${inputClass} h-20 py-2`} placeholder={forEmployee ? d.placeholder : "A question about this home"} value={note} onChange={(e) => setNote(e.target.value)} />
            <button onClick={() => setAsk(false)} className="mt-2 h-10 rounded-[6px] bg-[#141413] px-3 text-[14px] font-medium text-white">{note.trim() ? (forEmployee ? d.sent : "Sent to Mariana") : (forEmployee ? d.close : "Close")}</button>
          </div>
        )}
        <PhoneLink />
      </div>
    </div>
  );
}

function Measure({ k, v, d }: { k: string; v: string; d: string }) {
  return <div className="rounded-[12px] border border-[#E3E3DE] p-3"><div className="text-[13px] text-[#56564F]">{k}</div><div className="font-mono text-[22px] font-medium">{v}</div><div className="mt-1 text-[12px] leading-4 text-[#56564F]">{d}</div></div>;
}
function Line({ k, v, lang = "en" }: { k: string; v: number; lang?: "en" | "es" }) {
  return <div className="flex justify-between border-b border-[#E3E3DE] py-2 text-[15px]"><span>{k}</span><span>{v.toLocaleString(lang === "es" ? "es-MX" : "en-US")}</span></div>;
}
function Know({ k, v }: { k: string; v: string }) {
  return <div className="grid grid-cols-[78px_1fr] gap-2 border-b border-[#E3E3DE] py-3 text-[14px]"><div className="font-mono text-[11px] tracking-[0.04em] text-[#70706A]">{k}</div><div>{v}</div></div>;
}

export function VisitScreen() {
  const { employee, setEmployee } = useZaguan();
  const { m, lang } = useI18n();
  const v = m.visit;
  const pets = employee.pets ?? priyaPets;
  const checks = [v.water, v.windows, visitPetAsk(pets, lang)];
  function toggle(item: string) {
    const has = employee.visitChecks.includes(item);
    setEmployee({ visitChecks: has ? employee.visitChecks.filter((value) => value !== item) : [...employee.visitChecks, item] });
  }
  return (
    <div className="bg-white">
      <StatusBar />
      <div className="px-5 pb-8">
        <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">{v.when}</div>
        <h1 className="mt-1 text-[34px] font-medium tracking-[-0.035em]">{v.title}</h1>
        <p className="text-[15px] leading-6 text-[#56564F]">{v.body}</p>
        <div className="mt-4 flex items-center gap-2 text-[13px] text-[#0D6A51]"><span className="h-1.5 w-1.5 rounded-full bg-[#0D6A51]" />{v.included}</div>
        <div className="mt-4 grid grid-cols-2 gap-3 rounded-[12px] bg-[#F4F4F1] p-3">
          <div><div className="font-mono text-[11px] text-[#70706A]">{v.cdmx}</div><div className="text-[18px] font-medium">08:30–12:00</div></div>
          <div><div className="font-mono text-[11px] text-[#70706A]">{v.you}</div><div className="text-[18px] font-medium">20:00–23:30</div></div>
        </div>
        <ol className="mt-6 space-y-5">
          <li>
            <div className="font-mono text-[12px] text-[#0D6A51]">08:30 CDMX · 20:00 YOU · NEXT</div>
            <div className="text-[18px] font-medium">Calle Zacatecas, Roma Norte</div>
            <div className="mt-2 font-mono text-[11px] text-[#70706A]">{v.ask}</div>
            {checks.map((item) => (
              <button key={item} onClick={() => toggle(item)} className="mt-2 flex w-full items-center gap-3 text-left text-[15px]">
                <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${employee.visitChecks.includes(item) ? "border-[#0D6A51] bg-[#0D6A51] text-white" : "border-[#E3E3DE]"}`}>{employee.visitChecks.includes(item) ? "✓" : ""}</span>
                {item}
              </button>
            ))}
            <Link href="/m/lease" className="tour-hint mt-4 flex h-12 items-center justify-center gap-2 rounded-[6px] bg-[#141413] text-[15px] font-medium text-white">{v.join}</Link>
          </li>
          <li className="border-t border-[#E3E3DE] pt-4">
            <div className="font-mono text-[12px] text-[#70706A]">10:00 CDMX · 21:30 YOU</div>
            <div className="text-[18px] font-medium">Escandón</div>
            <p className="text-[14px] text-[#56564F]">{v.escandon} {petPreset(pets) === "cat" ? v.catWhere : petPreset(pets) === "none" ? v.parking : petPreset(pets) === "both" ? v.petRules : v.dogRules}</p>
            <div className="mt-1 font-mono text-[11px] text-[#70706A]">{v.drive}</div>
          </li>
          <li className="border-t border-[#E3E3DE] pt-4">
            <div className="font-mono text-[12px] text-[#70706A]">11:30 CDMX · 23:00 YOU</div>
            <div className="text-[18px] font-medium">Juárez</div>
            <p className="text-[14px] text-[#56564F]">{v.juarez}</p>
          </li>
        </ol>
        <PhoneLink />
      </div>
    </div>
  );
}

function leaseClauses(pets: PetMix, copy: ReturnType<typeof useI18n>["m"]["lease"], petsCopy: ReturnType<typeof petClause>) {
  const flags = [copy.standard, copy.different, copy.different, copy.ask, copy.standard, petsCopy.flag, copy.standard];
  const tones = ["green", "ink", "ink", "amber", "green", petsCopy.tone, "green"] as const;
  const ids = ["rent", "term", "guarantee", "exit", "deposit", "pets", "sublet"];
  return ids.map((id, index) => ({
    id,
    title: copy.titles[index],
    flag: flags[index],
    tone: tones[index],
    es: index === 5 ? petsCopy.es : copy.legals[index],
    en: index === 5 ? petsCopy.en : copy.plains[index],
  }));
}

export function LeaseScreen() {
  const { employee, setEmployee } = useZaguan();
  const { m, lang } = useI18n();
  const L = m.lease;
  const open = employee.openClause;
  const clauses = leaseClauses(employee.pets ?? priyaPets, L, petClause(employee.pets ?? priyaPets, lang));
  const askCount = clauses.filter((clause) => clause.tone === "amber").length;
  return (
    <div className="bg-white">
      <StatusBar />
      <div className="px-5 pb-4">
        <Link href="/m/visit" className="text-[13px] text-[#56564F]">{L.back}</Link>
        <div className="mt-2 font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">{L.kicker}</div>
        <h1 className="mt-1 text-[32px] font-medium leading-9 tracking-[-0.035em]">{L.title}</h1>
        <p className="mt-2 text-[15px] text-[#56564F]">{L.body}</p>
        <div className="mt-4 flex flex-wrap gap-3 text-[13px]">
          <span className="text-[#0D6A51]">● {L.standard} · {clauses.filter((clause) => clause.flag === L.standard).length}</span>
          <span className="text-[#8F5300]">● {L.ask} · {askCount}</span>
          <span>● {L.different} · {clauses.filter((clause) => clause.tone === "ink").length}</span>
        </div>
        <div className="mt-4 space-y-2">
          {clauses.map((clause) => {
            const shown = open === clause.id;
            return (
              <button key={clause.id} onClick={() => setEmployee({ openClause: shown ? null : clause.id })} className="block w-full rounded-[12px] border border-[#E3E3DE] p-3 text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[15px] font-medium">{clause.title}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[12px] ${clause.tone === "amber" ? "bg-[#FBF0DC] text-[#8F5300]" : clause.tone === "green" ? "bg-[#E4F0EA] text-[#0D6A51]" : "bg-[#F4F4F1]"}`}>{clause.flag}</span>
                </div>
                {shown && (
                  <div className="mt-3 space-y-3">
                    <div><div className="font-mono text-[11px] text-[#70706A]">{L.legal}</div><p className="text-[14px] leading-5">{clause.es}</p></div>
                    <div><div className="font-mono text-[11px] text-[#0D6A51]">{L.plain}</div><p className="text-[14px] leading-5">{clause.en}</p></div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
        <p className="mt-4 text-[13px] text-[#56564F]">{L.open(askCount)}</p>
      </div>
      <div className="sticky bottom-0 flex gap-2 border-t border-[#E3E3DE] bg-white px-4 py-3">
        <Link href="/m/shortlist" className="flex h-12 flex-1 items-center justify-center rounded-[6px] border border-[#E3E3DE] text-[15px] font-medium">{L.askMariana}</Link>
        <button onClick={() => setEmployee({ signed: true })} className={`${employee.signed ? "" : "tour-hint "}h-12 flex-1 rounded-[6px] bg-[#141413] text-[15px] font-medium text-white`}>{employee.signed ? L.signed : L.sign}</button>
      </div>
      {employee.signed && (
        <div className="mx-4 mb-4 rounded-[12px] bg-[#E4F0EA] p-3 text-[14px]">
          {L.marked} <Link href="/m/move-in" className="tour-hint font-medium">{L.keys}</Link>
        </div>
      )}
    </div>
  );
}

export function MoveInScreen() {
  const { employee, setEmployee } = useZaguan();
  const { m, lang } = useI18n();
  const mv = m.move;
  const pets = employee.pets ?? priyaPets;
  const preset = petPreset(pets);
  const items = [
    { id: "keys", title: mv.keys, meta: mv.keysMeta },
    { id: "inventory", title: mv.photos, meta: mv.photosMeta },
    { id: "meters", title: mv.meters, meta: mv.metersMeta },
    ...(preset === "none" ? [] : [{ id: "pets", title: mv.pets, meta: petSummary(pets, lang) }]),
    { id: "internet", title: mv.internet, meta: mv.internetMeta },
    { id: "whatsapp", title: mv.whatsapp, meta: mv.whatsappMeta },
  ];
  function toggle(id: string) {
    const has = employee.moveChecks.includes(id);
    setEmployee({ moveChecks: has ? employee.moveChecks.filter((item) => item !== id) : [...employee.moveChecks, id] });
  }
  const done = items.filter((item) => employee.moveChecks.includes(item.id)).length;
  return (
    <div className="bg-white">
      <div className="relative h-52 bg-cover bg-center" style={{ backgroundImage: "url(/photos/hero-living.jpg)" }}>
        <StatusBar light />
      </div>
      <div className="px-5 pb-8">
        <div className="mt-4 font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">{mv.when}</div>
        <h1 className="text-[32px] font-medium tracking-[-0.035em]">{mv.title}</h1>
        <p className="text-[16px] text-[#56564F]">{mv.welcome}</p>
        <ol className="mt-4 space-y-2">
          {mv.timeline.map((row, index) => (
            <li key={row} className="flex items-center gap-3 text-[14px]">
              <span className={`h-4 w-4 rounded-full ${index < 5 ? "bg-[#0D6A51]" : "border border-[#70706A]"}`} />
              <span className={index === 4 ? "font-medium" : ""}>{row}</span>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex justify-between"><h2 className="text-[18px] font-medium">{mv.dayOne}</h2><span className="font-mono text-[12px] text-[#70706A]">{done} {m.of} {items.length} {mv.done}</span></div>
        <ul className="mt-2">
          {items.map((item) => {
            const on = employee.moveChecks.includes(item.id);
            return (
              <li key={item.id}>
                <button onClick={() => toggle(item.id)} className="flex w-full gap-3 border-b border-[#E3E3DE] py-3 text-left">
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${on ? "bg-[#0D6A51] text-white" : "border border-[#C8C8C2]"}`}>{on ? "✓" : ""}</span>
                  <span><span className="block text-[15px]">{item.title}</span><span className="font-mono text-[11px] text-[#70706A]">{item.meta}</span></span>
                </button>
              </li>
            );
          })}
        </ul>
        <article className="mt-5 rounded-[14px] border border-[#E3E3DE] p-4">
          <div className="flex gap-3">
            <img src="/photos/mariana.jpg" alt="" className="h-10 w-10 rounded-full object-cover" />
            <div>
              <div className="font-mono text-[11px] text-[#70706A]">{mv.checkWhen}</div>
              <div className="text-[16px] font-medium">{mv.checkTitle}</div>
            </div>
          </div>
          <p className="mt-3 text-[14px] text-[#56564F]">{preset === "cat" ? mv.checkCat : preset === "both" ? mv.checkPets : preset === "none" ? mv.checkNone : mv.checkDog}</p>
          <button onClick={() => setEmployee({ note: mv.noted })} className="mt-3 h-11 w-full rounded-[6px] border border-[#E3E3DE] text-[14px] font-medium">{mv.calendar}</button>
          {employee.note && <p className="mt-2 text-[13px] text-[#0D6A51]">{employee.note}</p>}
        </article>
        <PhoneLink />
      </div>
    </div>
  );
}

export function RouteScreen() {
  const { ready, route, verifyByStop, setRoute } = useZaguan();
  const { m } = useI18n();
  const a = m.agent;
  const [editing, setEditing] = useState<StopId | null>(null);
  const [dragOver, setDragOver] = useState<StopId | null>(null);
  const nextId = nextStopId(route);
  const travel = leg("you", nextId ?? route.order[0]);
  if (!ready) return <div className="min-h-screen bg-white"><StatusBar /></div>;

  function start(id: StopId) {
    setRoute((current) => ({ ...current, active: id, offerNext: false }));
    go("/a/verify");
  }

  function reorder(order: StopId[]) {
    if (order === route.order) return;
    setRoute((current) => ({ ...current, order, times: retime(order, current.times) }));
  }

  function move(id: StopId, dir: -1 | 1) {
    reorder(shiftStop(route.order, id, dir));
  }

  function dropOn(id: StopId, from: string) {
    if (!from || from === id || !route.order.includes(from as StopId)) return;
    const order = route.order.filter((item) => item !== from);
    order.splice(order.indexOf(id), 0, from as StopId);
    reorder(order);
  }

  function mark(id: StopId, kind: StopOutcome, time?: string) {
    setRoute((current) => {
      const times = time ? { ...current.times, [id]: time } : current.times;
      const order = time ? sortByTime(current.order, times) : current.order;
      return {
        ...current,
        times,
        order,
        outcome: { ...current.outcome, [id]: kind },
        offerNext: false,
        log: [...current.log, { id: `${id}-${kind}-${Date.now()}`, stopId: id, kind, time: times[id] }],
      };
    });
  }

  function outcomeLabel(kind: StopOutcome) {
    if (kind === "done") return a.done;
    if (kind === "skipped") return a.skipped;
    if (kind === "no-show") return a.noShowState;
    if (kind === "rescheduled") return a.rescheduled;
    return "";
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <StatusBar />
      <div className="flex items-start justify-between px-5">
        <div>
          <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">{a.when}</div>
          <h1 className="text-[32px] font-medium tracking-[-0.035em]">{a.title}</h1>
        </div>
        <img src="/photos/mariana.jpg" alt="" className="h-11 w-11 rounded-full object-cover" />
      </div>
      <div className="mt-3 flex gap-2 px-5 text-[13px]">
        <span className="rounded-full bg-[#F4F4F1] px-2 py-1">{a.forAiko}</span>
        <span className="rounded-full bg-[#FBF0DC] px-2 py-1 text-[#8F5300]">{a.due}</span>
      </div>
      <div className="mx-5 mt-4 rounded-[12px] bg-[#F4F4F1] p-4">
        <div className="text-[13px] text-[#56564F]">{a.you}</div>
        <div className="text-[18px] font-medium">{a.youLine(travel.min, travel.km)}</div>
      </div>
      {route.offerNext && nextId && (
        <div className="mx-5 mt-4 rounded-[14px] border border-[#0D6A51] bg-[#E4F0EA] p-4">
          <div className="text-[15px] font-medium">{a.stopDone}</div>
          <button type="button" onClick={() => start(nextId)} className="mt-3 h-11 w-full rounded-[6px] bg-[#0D6A51] text-[15px] font-medium text-white">{a.nextStop} · {STOPS[nextId].address}</button>
        </div>
      )}
      <ol className="mt-4 space-y-3 px-5">
        {route.order.map((id, index) => {
          const stop = STOPS[id];
          const items = verifyByStop[id]?.items ?? [];
          const progress = stopProgress(id, items);
          const outcome = route.outcome[id];
          const isNext = id === nextId;
          const from = index === 0 ? "you" : route.order[index - 1];
          const hop = leg(from, id);
          const noise = items.find((item) => item.check === "noise");
          const detail = id === "panuco" ? a.notOnFile : id === "zac-night" ? (noise?.status ? a.noiseDone : a.noiseStop) : a.landlord;
          const progressLine = id === "zac-night" ? (noise?.status ? a.noiseDone : a.of18(progress)) : a.of18(progress);
          const tone = outcome === "done" ? "border-[#0D6A51]" : outcome === "no-show" ? "border-[#8F5300]" : dragOver === id ? "border-[#141413]" : "border-[#E3E3DE]";
          return (
            <li
              key={id}
              data-stop={id}
              data-next={isNext ? "true" : "false"}
              data-progress={progress}
              data-outcome={outcome}
              onDragOver={(event) => { event.preventDefault(); setDragOver(id); }}
              onDragLeave={() => setDragOver((current) => current === id ? null : current)}
              onDrop={(event) => { event.preventDefault(); setDragOver(null); dropOn(id, event.dataTransfer.getData("text/plain")); }}
              className={`rounded-[14px] border p-3 ${tone}`}
            >
              <div className="flex items-start gap-2">
                <div
                  draggable
                  role="button"
                  tabIndex={0}
                  aria-label={a.drag}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowUp") { event.preventDefault(); move(id, -1); }
                    if (event.key === "ArrowDown") { event.preventDefault(); move(id, 1); }
                  }}
                  onDragStart={(event) => { event.dataTransfer.setData("text/plain", id); event.dataTransfer.effectAllowed = "move"; }}
                  className="mt-1 flex w-4 cursor-grab flex-col gap-1"
                >
                  <span className="h-0.5 w-4 bg-[#70706A]" />
                  <span className="h-0.5 w-4 bg-[#70706A]" />
                  <span className="h-0.5 w-4 bg-[#70706A]" />
                </div>
                <button type="button" onClick={() => start(id)} className="min-w-0 flex-1 text-left">
                  <div className={`font-mono text-[12px] ${isNext ? "text-[#0D6A51]" : id === "zac-night" ? "text-[#8F5300]" : "text-[#70706A]"}`}>
                    {route.times[id]}{isNext ? ` · ${a.nextWord}` : ""} · {a.minAway(hop.min)}
                  </div>
                  <div className="text-[18px] font-medium">{stop.address}</div>
                  <div className="text-[14px] text-[#56564F]">{detail}</div>
                  <div className="mt-1 font-mono text-[12px] text-[#141413]">{progressLine}</div>
                  {outcome !== "open" && (
                    <div className={`mt-1 inline-block rounded-[6px] px-2 py-0.5 text-[12px] font-medium ${outcome === "done" ? "bg-[#E4F0EA] text-[#0D6A51]" : outcome === "no-show" ? "bg-[#FBF0DC] text-[#8F5300]" : "bg-[#F4F4F1] text-[#56564F]"}`}>{outcomeLabel(outcome)}</div>
                  )}
                </button>
                <div className="flex flex-col gap-1">
                  <button type="button" aria-label={a.moveUp} disabled={index === 0} onClick={() => move(id, -1)} className="h-8 w-8 rounded-[6px] border border-[#E3E3DE] text-[14px] disabled:text-[#C8C8C2]">↑</button>
                  <button type="button" aria-label={a.moveDown} disabled={index === route.order.length - 1} onClick={() => move(id, 1)} className="h-8 w-8 rounded-[6px] border border-[#E3E3DE] text-[14px] disabled:text-[#C8C8C2]">↓</button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => start(id)} className="h-10 rounded-[6px] bg-[#141413] px-3 text-[13px] font-medium text-white">{started(id, items) && isPending(outcome) ? a.continueStop : a.startHere}</button>
                <button type="button" onClick={() => mark(id, "skipped")} className="h-10 rounded-[6px] border border-[#E3E3DE] px-3 text-[13px] font-medium">{a.skip}</button>
                <button type="button" onClick={() => setEditing((current) => current === id ? null : id)} className="h-10 rounded-[6px] border border-[#E3E3DE] px-3 text-[13px] font-medium">{a.reschedule}</button>
                <button type="button" onClick={() => mark(id, "no-show")} className="h-10 rounded-[6px] border border-[#E3E3DE] px-3 text-[13px] font-medium">{a.noShow}</button>
              </div>
              {editing === id && (
                <label className="mt-2 block text-[13px] font-medium text-[#56564F]">{a.reschedule}
                  <input type="time" value={route.times[id]} onChange={(event) => { if (event.target.value) mark(id, "rescheduled", event.target.value); }} className={`${inputClass} mt-1`} />
                </label>
              )}
              {route.log.some((entry) => entry.stopId === id) && <div className="mt-2 font-mono text-[11px] text-[#70706A]">{a.logged} · {outcomeLabel(route.log.filter((entry) => entry.stopId === id).at(-1)?.kind ?? outcome)} · {route.times[id]}</div>}
            </li>
          );
        })}
      </ol>
      <div className="mt-auto px-5 pb-6 pt-4">
        {nextId && <button type="button" onClick={() => start(nextId)} className="tour-hint flex h-[50px] w-full items-center justify-center rounded-[6px] bg-[#141413] text-[16px] font-medium text-white">{started(nextId, verifyByStop[nextId]?.items ?? []) ? a.continueStop : a.start}</button>}
        <p className="mt-3 text-center text-[13px] text-[#56564F]">{a.mapsLine(travel.min)}</p>
        <PhoneLink />
      </div>
    </div>
  );
}

export function VerifyScreen() {
  const { ready, verifyByStop, route, setVerify, setRoute } = useZaguan();
  const { lang } = useI18n();
  const copy = issueCopy[lang];
  const stopId = route.active;
  const stop = STOPS[stopId];
  const bucket = verifyByStop[stopId];
  const items = bucket?.items?.length ? bucket.items : stop.buildingOnFile ? defaultIssues() : freshIssues();
  const [generalOpen, setGeneralOpen] = useState(false);
  const setVerifyRef = useRef(setVerify);
  setVerifyRef.current = setVerify;
  const decided = items.filter((item) => item.check !== "general" && item.status).length;
  const completed = stopProgress(stopId, items);
  const issues = openIssues(items);
  const current = bucket?.current ?? (stop.kind === "noise" ? "noise" : "water");

  useEffect(() => {
    if (stop.kind !== "noise") return;
    setVerifyRef.current({ current: "noise" });
    document.getElementById("check-noise")?.scrollIntoView({ block: "center" });
  }, [stop.kind, stopId]);

  function update(id: string, patch: Partial<VisitIssue>) {
    const next = items.map((item) => item.id === id ? { ...item, ...patch } : item);
    const water = next.find((item) => item.check === "water");
    setVerify({ items: next, reading: water?.reading ?? bucket?.reading ?? 0, recorded: water?.status === "pass" || water?.status === "issue" });
  }

  function finish() {
    setRoute((currentRoute) => ({
      ...currentRoute,
      outcome: { ...currentRoute.outcome, [currentRoute.active]: "done" },
      offerNext: true,
      log: [...currentRoute.log, { id: `done-${Date.now()}`, stopId: currentRoute.active, kind: "done", time: currentRoute.times[currentRoute.active] }],
    }));
    go("/a");
  }

  function addGeneral(draft: VisitIssue) {
    if (!draft.reason && !draft.note.trim()) return;
    setVerify({ items: [...items, { ...draft, id: `general-${Date.now()}`, check: "general", status: "issue" }] });
    setGeneralOpen(false);
  }

  if (!ready) return <div className="min-h-screen bg-white"><StatusBar /></div>;

  return (
    <div className="bg-white">
      <StatusBar />
      <div className="flex items-center justify-between px-4">
        <Link href="/a" aria-label={copy.backToRoute} className="text-[20px]">‹</Link>
        <div className="font-mono text-[12px] tracking-[0.06em]">{stopKicker(stopId, lang)}</div>
        <span className="w-4" />
      </div>
      <div className="px-5 pb-8">
        <div className="mt-3 flex items-end justify-between">
          <h1 className="text-[32px] font-medium tracking-[-0.035em]">{copy.of18(completed)}</h1>
          <span className="font-mono text-[12px] text-[#70706A]">{copy.items((stop.buildingOnFile ? 28 : 0) + completed)}</span>
        </div>
        <p className="text-[14px] text-[#56564F]">{stop.address}</p>
        <div className="mt-3 flex gap-1">
          {Array.from({ length: 18 }, (_, index) => {
            const tone = index < stop.priorBuilding ? "bg-[#141413]" : index < completed ? "bg-[#0D6A51]" : "bg-[#E3E3DE]";
            return <span key={index} className={`h-1.5 flex-1 rounded-sm ${tone}`} />;
          })}
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-[#56564F]">
          <span>■ {stop.buildingOnFile ? copy.building(stop.priorBuilding) : copy.notOnFile}</span>
          <span className="text-[#0D6A51]">■ {copy.unit(stop.priorUnit + decided)}</span>
          <span>■ {copy.toGo(Math.max(0, 18 - completed))}</span>
        </div>
        <div className="mt-4 flex justify-between text-[13px]"><span className="font-medium text-[#0D6A51]">{stop.buildingOnFile ? copy.onFile : copy.notOnFile}</span>{stop.buildingOnFile && <span className="text-[#56564F]">{copy.show5}</span>}</div>
        <p className="text-[14px] text-[#56564F]">{stop.buildingOnFile ? copy.buildingLine : copy.buildingMissing}</p>
        {stop.kind === "noise" && <div className="mt-3 rounded-[10px] bg-[#FBF0DC] px-3 py-2 text-[13px] text-[#8F5300]">{copy.noiseNow}</div>}
        <div className="mt-4 font-mono text-[11px] text-[#70706A]">{copy.unitToday}</div>
        {CHECKS.map((id) => {
          const item = items.find((row) => row.id === id) ?? blankIssue(id);
          const open = current === id;
          return (
            <div key={id} id={`check-${id}`} className="border-b border-[#E3E3DE]">
              <button type="button" onClick={() => setVerify({ current: open ? "" : id })} className="flex w-full items-center justify-between py-3 text-left">
                <span className="flex items-center gap-2 text-[15px]"><StatusPip status={item.status} />{copy.checks[id].label}</span>
                <span className="font-mono text-[12px] text-[#56564F]">{readingMeta(item, copy.checks[id].unit)}</span>
              </button>
              {open && <CheckCard item={item} lang={lang} onChange={(patch) => update(id, patch)} />}
            </div>
          );
        })}
        <div className="mt-4">
          <div className="text-[15px] font-medium">{copy.summary}</div>
          {issues.length === 0 && <p className="mt-1 text-[13px] text-[#56564F]">{copy.noneYet}</p>}
          <ul className="mt-2">
            {issues.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 border-t border-[#E3E3DE] py-2 text-[14px]">
                <span><span className="block">{issueLabel(item, lang)}</span><span className={`text-[12px] ${item.severity === "dealbreaker" ? "text-[#B42318]" : "text-[#8F5300]"}`}>{severityLabel(item.severity, lang)} · {copy.photo(item.photos)}</span></span>
                <span className="text-[12px] text-[#56564F]">{item.resolved ? copy.fixed : copy.toFix}</span>
              </li>
            ))}
          </ul>
        </div>
        <button type="button" onClick={() => setGeneralOpen((value) => !value)} className="mt-4 h-12 w-full rounded-[6px] border border-[#E3E3DE] text-[15px] font-medium">{copy.general}</button>
        {generalOpen && <GeneralCard lang={lang} onAdd={addGeneral} />}
        <p className="mt-2 text-[13px] text-[#56564F]">{copy.generalHint}</p>
        <button type="button" onClick={finish} className="mt-4 flex h-12 w-full items-center justify-center rounded-[6px] bg-[#141413] text-[15px] font-medium text-white">{copy.finish}</button>
        <Link href="/a/facts" className="tour-hint mt-2 flex h-12 items-center justify-center rounded-[6px] border border-[#E3E3DE] text-[15px] font-medium">{copy.next}</Link>
        <PhoneLink />
      </div>
    </div>
  );
}

function readingMeta(item: VisitIssue, unit: string) {
  if (item.reading === null || !unit) return item.status === "na" ? "N/A" : "";
  return `${item.reading} ${unit}`;
}

function StatusPip({ status }: { status: CheckState | null }) {
  const tone = status === "pass" ? "bg-[#0D6A51] text-white" : status === "issue" ? "bg-[#8F5300] text-white" : "border border-[#E3E3DE] bg-white text-transparent";
  const mark = status === "issue" ? "!" : status === "na" ? "–" : "✓";
  return <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[12px] ${tone}`}>{mark}</span>;
}

function CheckCard({ item, lang, onChange }: { item: VisitIssue; lang: Lang; onChange: (patch: Partial<VisitIssue>) => void }) {
  const copy = issueCopy[lang];
  const meta = copy.checks[item.check];
  const reasons = copy.reasonIds[item.check] ?? [];
  return (
    <div className={`mb-3 rounded-[14px] border p-4 ${item.status === "issue" ? "border-[#8F5300]" : item.status === "pass" ? "border-[#0D6A51]" : "border-[#E3E3DE]"}`}>
      <p className="text-[14px] text-[#56564F]">{meta.hint}</p>
      {meta.unit && (
        <label className="mt-3 block text-[13px] font-medium text-[#56564F]">{meta.unit}
          <input type="number" step={item.check === "water" ? 0.1 : 1} value={item.reading ?? 0} onChange={(e) => onChange({ reading: Number(e.target.value) })} className={`${inputClass} mt-1`} />
        </label>
      )}
      <div className="mt-3 grid grid-cols-3 gap-2">
        {(["pass", "issue", "na"] as const).map((state) => (
          <button key={state} type="button" onClick={() => onChange({ status: state, severity: state === "issue" ? item.severity ?? "fix" : null })} className={`h-10 rounded-[6px] border text-[13px] font-medium ${item.status === state ? (state === "issue" ? "border-[#8F5300] bg-[#FBF0DC] text-[#8F5300]" : state === "pass" ? "border-[#0D6A51] bg-[#E4F0EA] text-[#0D6A51]" : "border-[#141413] bg-[#141413] text-white") : "border-[#E3E3DE]"}`}>{state === "pass" ? copy.pass : state === "issue" ? copy.issue : copy.na}</button>
        ))}
      </div>
      {item.status === "issue" && (
        <IssueFields item={item} reasons={reasons} lang={lang} onChange={onChange} />
      )}
    </div>
  );
}

function IssueFields({ item, reasons, lang, onChange }: { item: VisitIssue; reasons: string[]; lang: Lang; onChange: (patch: Partial<VisitIssue>) => void }) {
  const copy = issueCopy[lang];
  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        {reasons.map((reason) => (
          <button key={reason} type="button" onClick={() => onChange({ reason })} className={`h-8 rounded-[6px] border px-2 text-[13px] ${item.reason === reason ? "border-[#141413] bg-[#141413] text-white" : "border-[#E3E3DE]"}`}>{copy.reasons[reason]}</button>
        ))}
      </div>
      <label className="mt-3 block text-[13px] font-medium text-[#56564F]">{copy.note}
        <textarea value={item.note} placeholder={copy.notePh} onChange={(e) => onChange({ note: e.target.value })} className={`${inputClass} mt-1 h-16 py-2`} />
      </label>
      <button type="button" onClick={() => onChange({ photos: item.photos + 1 })} className="mt-2 h-10 rounded-[6px] border border-[#E3E3DE] px-3 text-[14px] font-medium">{copy.photo(item.photos)}</button>
      <div className="mt-3 text-[13px] font-medium text-[#56564F]">{copy.severity}</div>
      <div className="mt-2 flex flex-col gap-2">
        {(["minor", "fix", "dealbreaker"] as Severity[]).map((severity) => (
          <button key={severity} type="button" onClick={() => onChange({ severity })} className={`h-10 rounded-[6px] border px-3 text-left text-[13px] ${item.severity === severity ? "border-[#141413]" : "border-[#E3E3DE] text-[#56564F]"} ${severity === "dealbreaker" && item.severity === severity ? "text-[#B42318]" : ""}`}>{severityLabel(severity, lang)}</button>
        ))}
      </div>
    </div>
  );
}

function GeneralCard({ lang, onAdd }: { lang: Lang; onAdd: (item: VisitIssue) => void }) {
  const [draft, setDraft] = useState<VisitIssue>({ ...blankIssue("general", "issue"), id: "general-draft", severity: "fix" });
  return (
    <div className="mt-3 rounded-[14px] border border-[#8F5300] p-4">
      <IssueFields item={draft} reasons={issueCopy[lang].reasonIds.general} lang={lang} onChange={(patch) => setDraft({ ...draft, ...patch })} />
      <button type="button" onClick={() => onAdd(draft)} className="mt-3 h-10 rounded-[6px] bg-[#141413] px-3 text-[14px] font-medium text-white">{issueCopy[lang].add}</button>
    </div>
  );
}

function issueLabel(item: VisitIssue, lang: Lang) {
  const copy = issueCopy[lang];
  const name = copy.checks[item.check]?.label ?? copy.general;
  const reason = item.reason ? copy.reasons[item.reason] : "";
  return reason ? `${name} · ${reason}` : name;
}

function severityLabel(severity: Severity | null, lang: Lang) {
  const copy = issueCopy[lang];
  if (severity === "dealbreaker") return copy.dealbreaker;
  if (severity === "minor") return copy.minor;
  return copy.fix;
}

export function FactsScreen() {
  const { listings, facts, saveFacts, verifyByStop, route, ready } = useZaguan();
  const { m, lang } = useI18n();
  const stop = STOPS[route.active];
  const base = listings.find((row) => row.id === stop.listingId) ?? listings[0];
  const verify = verifyByStop[route.active];
  const initial = useMemo(() => {
    const fromListing = factsFromListing(base);
    const saved = facts && facts.listingId === base.id ? facts : fromListing;
    const issues = openIssues(verify?.items ?? []);
    return { ...saved, issues: issues.length ? issues : saved.issues, waterBar: verify?.recorded ? verify.reading : saved.waterBar };
  }, [facts, base, verify]);
  const [draft, setDraft] = useState<FactsDraft>(initial);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!ready) return;
    setDraft(initial);
  }, [ready, route.active, initial]);
  const set = <K extends keyof FactsDraft>(key: K, value: FactsDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const filled = [draft.colonia, draft.m2, draft.bedrooms, draft.asking, draft.waterBar, draft.noiseDb].filter(Boolean).length;
  const pct = Math.min(96, 70 + filled * 2);

  return (
    <div className="bg-white">
      <StatusBar />
      <div className="flex items-center justify-between px-4">
        <Link href="/a/verify" className="text-[20px]">‹</Link>
        <div className="text-center font-mono text-[12px] tracking-[0.06em]">{stopKicker(route.active, lang)}</div>
        <button onClick={() => { saveFacts(draft); setSaved(true); }} className="text-[14px] font-medium">{m.form.save}</button>
      </div>
      <div className="px-5 pb-8">
        <div className="font-mono text-[11px] text-[#70706A]">LISTING ID {draft.listingId} · {m.form.step1}</div>
        <div className="mt-1 flex items-end justify-between">
          <h1 className="text-[32px] font-medium tracking-[-0.035em]">{m.form.listingFacts}</h1>
          <span className="text-[13px] font-medium text-[#0D6A51]">{pct}% {m.form.complete}</span>
        </div>
        {draft.issues?.length > 0 && (
          <div className="mt-4 rounded-[14px] border border-[#E3E3DE] p-4">
            <div className="text-[15px] font-medium">{issueCopy[lang].known}</div>
            <ul className="mt-2">
              {draft.issues.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 border-t border-[#E3E3DE] py-2 text-[14px]">
                  <span>{issueLabel(item, lang)} · {severityLabel(item.severity, lang)} · {issueCopy[lang].photo(item.photos)}</span>
                  <label className="flex items-center gap-2 text-[12px] text-[#56564F]"><input type="checkbox" checked={item.resolved} onChange={(e) => set("issues", draft.issues.map((row) => row.id === item.id ? { ...row, resolved: e.target.checked } : row))} />{issueCopy[lang].resolved}</label>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Block n="01" title={m.agent.facts[0]} done>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Colonia"><select className={inputClass} value={draft.colonia} onChange={(e) => set("colonia", e.target.value)}>{["Roma Norte", "Condesa", "Juárez", "Escandón", "Polanco", "Del Valle", "Narvarte", "Cuauhtémoc"].map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Alcaldía"><input className={inputClass} value={draft.alcaldia} onChange={(e) => set("alcaldia", e.target.value)} /></Field>
            <Field label={m.form.commute}><input className={inputClass} value={draft.commute} onChange={(e) => set("commute", e.target.value)} /></Field>
            <Field label={m.form.metro}><input className={inputClass} value={draft.metro} onChange={(e) => set("metro", e.target.value)} /></Field>
          </div>
        </Block>
        <Block n="02" title={m.agent.facts[1]} done>
          <div className="grid grid-cols-3 gap-2">
            <Num label={m.form.size} value={draft.m2} onChange={(value) => set("m2", value)} />
            <Num label={m.form.bedrooms} value={draft.bedrooms} onChange={(value) => set("bedrooms", value)} />
            <Num label={m.form.baths} value={draft.baths} step={0.5} onChange={(value) => set("baths", value)} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Num label={m.form.floor} value={draft.floor} onChange={(value) => set("floor", value)} />
            <div><div className="mb-1 text-[13px] font-medium text-[#56564F]">{m.form.elevator}</div><Seg value={draft.elevator} options={["Yes", "No"]} labels={{ Yes: m.form.yes, No: m.form.no }} onChange={(value) => set("elevator", value)} /></div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Field label={m.form.age}><select className={inputClass} value={draft.built} onChange={(e) => set("built", e.target.value)}>{["1960–1979", "1980–1999", "2000–2009", "2010–2019"].map((o) => <option key={o}>{o}</option>)}</select></Field>
            <Field label={m.form.landlord}><select className={inputClass} value={draft.landlordType} onChange={(e) => set("landlordType", e.target.value as FactsDraft["landlordType"])}><option value="Individual">{m.form.individual}</option><option value="Company">{m.form.company}</option></select></Field>
          </div>
          <div className="mt-3"><div className="mb-1 text-[13px] font-medium text-[#56564F]">{m.form.furnished}</div><Seg value={draft.furnished} options={["None", "Semi", "Full"]} labels={{ None: m.form.none, Semi: m.form.semi, Full: m.form.full }} onChange={(value) => set("furnished", value)} /></div>
          {draft.furnished === "None" && <label className="mt-2 flex items-center gap-2 text-[14px]"><input type="checkbox" checked={draft.veraCanFurnish} onChange={(e) => set("veraCanFurnish", e.target.checked)} />{m.form.veraFurnish}</label>}
          <div className="mt-3"><div className="mb-1 text-[13px] font-medium text-[#56564F]">{m.form.parking}</div><Seg value={draft.parking} options={["None", "1 spot", "2+ spots", "Street permit"]} labels={{ None: m.form.none, "1 spot": m.form.oneSpot, "2+ spots": m.form.twoSpots, "Street permit": m.form.street }} onChange={(value) => set("parking", value)} /></div>
        </Block>
        <Block n="03" title={m.agent.facts[2]} done>
          <label className="flex items-center justify-between text-[15px]">{m.form.petsAllowed} <input type="checkbox" checked={draft.petsAllowed} onChange={(e) => set("petsAllowed", e.target.checked)} /></label>
          <p className="text-[12px] text-[#70706A]">{m.form.petHelp}</p>
          {draft.petsAllowed && (
            <>
              <div className="mt-2 flex gap-2">
                {([["cats", m.form.cat], ["dogs", m.form.dog], ["otherPets", m.form.other]] as const).map(([key, label]) => (
                  <button key={key} type="button" onClick={() => set(key, !draft[key])} className={`h-9 rounded-[6px] border px-3 text-[14px] ${draft[key] ? "border-[#141413] bg-[#141413] text-white" : "border-[#E3E3DE]"}`}>{label}</button>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Num label={m.form.maxPets} value={draft.maxPets} onChange={(value) => set("maxPets", value)} />
                {draft.dogs && (
                <div>
                  <div className="mb-1 text-[13px] font-medium text-[#56564F]">{m.form.dogLimit}</div>
                  <div className="flex gap-1">{(["S", "M", "L"] as const).map((size) => <button key={size} type="button" onClick={() => set("dogSizeLimit", size)} className={`h-9 flex-1 rounded-[6px] border text-[13px] ${draft.dogSizeLimit === size ? "border-[#141413] bg-[#141413] text-white" : "border-[#E3E3DE]"}`}>{size}</button>)}</div>
                </div>
                )}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Num label={m.form.petDeposit} value={draft.petDeposit} onChange={(value) => set("petDeposit", value)} />
                <Num label={m.form.petRent} value={draft.petMonthly} onChange={(value) => set("petMonthly", value)} />
              </div>
            </>
          )}
        </Block>
        <Block n="04" title={m.agent.facts[3]} done>
          <p className="text-[12px] text-[#0D6A51]">{m.form.synced}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Num label={m.form.water} value={draft.waterBar} step={0.1} onChange={(value) => set("waterBar", value)} />
            <Num label={m.form.noise} value={draft.noiseDb} onChange={(value) => set("noiseDb", value)} />
            <Num label={m.form.sun} value={draft.sunHours} step={0.5} onChange={(value) => set("sunHours", value)} />
            <Num label={m.form.down} value={draft.internetDown} onChange={(value) => set("internetDown", value)} />
            <Num label={m.form.up} value={draft.internetUp} onChange={(value) => set("internetUp", value)} />
          </div>
        </Block>
        <Block n="05" title={m.agent.facts[4]}>
          <div className="grid grid-cols-2 gap-2">
            <Field label={m.form.listed}><input type="date" className={inputClass} value={draft.listedOn} onChange={(e) => set("listedOn", e.target.value)} /></Field>
            <Num label={m.form.days} value={draft.daysOnMarket} onChange={(value) => set("daysOnMarket", value)} />
            <Num label={m.form.askingRent} value={draft.asking} onChange={(value) => set("asking", value)} />
            <Num label={m.form.maintenance} value={draft.maintenance} onChange={(value) => set("maintenance", value)} />
            <Num label={m.form.power} value={draft.power} onChange={(value) => set("power", value)} />
            <Num label={m.form.gas} value={draft.gas} onChange={(value) => set("gas", value)} />
            <Num label={m.form.waterFee} value={draft.waterFee} onChange={(value) => set("waterFee", value)} />
            <Num label={m.form.internet} value={draft.internetFee} onChange={(value) => set("internetFee", value)} />
          </div>
        </Block>
        {saved && <p className="mt-3 text-[14px] text-[#0D6A51]">{m.form.savedFacts}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button onClick={() => { saveFacts(draft); setSaved(true); }} className="h-12 rounded-[6px] border border-[#E3E3DE] text-[15px] font-medium">{m.form.saveDraft}</button>
          <button onClick={() => { saveFacts(draft); go("/a/deal"); }} className="tour-hint h-12 rounded-[6px] bg-[#141413] text-[15px] font-medium text-white">{m.form.nextDeal}</button>
        </div>
        <PhoneLink />
      </div>
    </div>
  );
}

export function DealScreen() {
  const { listings, deal, saveDeal, facts, employee, route, ready } = useZaguan();
  const { m, lang } = useI18n();
  const listing = listings.find((row) => row.id === STOPS[route.active].listingId) ?? listings[0];
  const household = employee.pets ?? priyaPets;
  const initial = deal?.listingId === listing.id ? deal : { ...defaultDeal(listing), pets: household, petType: petSummary(household) };
  const [draft, setDraft] = useState<DealDraft>({ ...initial, asking: facts?.listingId === listing.id ? facts.asking : initial.asking });
  const [saved, setSaved] = useState<"draft" | "sent" | null>(null);
  useEffect(() => {
    if (!ready) return;
    if (deal?.listingId === listing.id) {
      setDraft(deal);
      return;
    }
    setDraft((current) => current.listingId === listing.id ? current : { ...defaultDeal(listing), pets: household, petType: petSummary(household), asking: facts?.listingId === listing.id ? facts.asking : listing.asking });
  }, [ready, deal, listing, household, facts]);
  const set = <K extends keyof DealDraft>(key: K, value: DealDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const savedYear = Math.round((draft.asking - draft.finalRent) * 12);
  const gap = draft.asking ? ((draft.finalRent - draft.asking) / draft.asking) * 100 : 0;

  return (
    <div className="bg-white">
      <StatusBar />
      <div className="flex items-center justify-between px-4">
        <Link href="/a/facts" className="text-[20px]">‹</Link>
        <div className="font-mono text-[12px] tracking-[0.06em]">{stopKicker(route.active, lang)}</div>
        <button onClick={() => { saveDeal(draft, false); setSaved("draft"); }} className="text-[14px] font-medium">{m.form.save}</button>
      </div>
      <div className="px-5 pb-8">
        <div className="font-mono text-[11px] text-[#70706A]">PLACEMENT {draft.placementId} · {m.form.step2}</div>
        <div className="mt-1 flex items-end justify-between">
          <h1 className="text-[30px] font-medium leading-8 tracking-[-0.035em]">{m.form.dealTitle}</h1>
          <span className="text-[13px] font-medium text-[#0D6A51]">100% {m.form.complete}</span>
        </div>
        <Block n="01" title={m.agent.deal[0]} done>
          <div className="grid grid-cols-2 gap-2">
            <Num label={m.form.asking} value={draft.asking} onChange={(value) => set("asking", value)} />
            <Num label={m.form.final} value={draft.finalRent} onChange={(value) => set("finalRent", value)} />
          </div>
          <p className="mt-2 text-[13px] text-[#0D6A51]">{gap.toFixed(1)}% {m.form.negotiated} {savedYear.toLocaleString(lang === "es" ? "es-MX" : "en-US")} {m.form.aYear}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Num label={m.form.deposit} value={draft.deposit} onChange={(value) => set("deposit", value)} />
            <Num label={m.form.months} value={draft.depositMonths} onChange={(value) => set("depositMonths", value)} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Field label={m.form.increase}><select className={inputClass} value={draft.increase} onChange={(e) => set("increase", e.target.value)}><option>INPC</option><option value="Fixed 3%">{m.form.fixed}</option><option value="None">{m.form.noneOpt}</option></select></Field>
            <Field label={m.form.rentDue}><select className={inputClass} value={draft.rentDue} onChange={(e) => set("rentDue", e.target.value)}><option value="By the 5th">{m.form.fifth}</option><option value="By the 1st">{m.form.firstDay}</option></select></Field>
          </div>
        </Block>
        <Block n="02" title={m.agent.deal[1]} done>
          <div className="grid grid-cols-2 gap-2">
            <Num label={m.form.leaseLen} value={draft.leaseMonths} onChange={(value) => set("leaseMonths", value)} />
            <Field label={m.form.start}><input type="date" className={inputClass} value={draft.start} onChange={(e) => set("start", e.target.value)} /></Field>
          </div>
          <div className="mt-3"><div className="mb-1 text-[13px] font-medium text-[#56564F]">{m.form.guarantee}</div><Seg value={draft.guarantee} options={["Póliza", "Either", "None"]} labels={{ "Póliza": "Póliza", Either: m.form.either, None: m.form.none }} onChange={(value) => set("guarantee", value)} /></div>
          <div className="mt-3"><Num label={m.form.polizaCost} value={draft.polizaCost} onChange={(value) => set("polizaCost", value)} /></div>
          <div className="mt-3"><div className="mb-1 text-[13px] font-medium text-[#56564F]">{m.form.paidBy}</div><Seg value={draft.polizaPaidBy} options={["Employer", "Tenant", "Landlord"]} labels={{ Employer: m.form.employer, Tenant: m.form.tenant, Landlord: m.form.landlordPay }} onChange={(value) => set("polizaPaidBy", value)} /></div>
          <div className="mt-3"><div className="mb-1 text-[13px] font-medium text-[#56564F]">{m.form.early}</div><Seg value={draft.earlyExit} options={["1 month", "2 months", "Other"]} labels={{ "1 month": m.form.oneMonth, "2 months": m.form.twoMonths, Other: m.form.otherOpt }} onChange={(value) => set("earlyExit", value)} /></div>
          <div className="mt-3"><div className="mb-1 text-[13px] font-medium text-[#56564F]">{m.form.notice}</div><Seg value={draft.notice} options={["30 days", "60 days"]} labels={{ "30 days": m.form.d30, "60 days": m.form.d60 }} onChange={(value) => set("notice", value)} /></div>
        </Block>
        <Block n="03" title={m.agent.deal[2]} done>
          <PetFields value={draft.pets ?? priyaPets} onChange={(pets) => set("pets", pets)} />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Num label={m.form.petDeposit} value={draft.petDeposit} onChange={(value) => set("petDeposit", value)} />
            <Num label={m.form.petRent} value={draft.petAmount} onChange={(value) => set("petAmount", value)} />
          </div>
        </Block>
        <Block n="04" title={m.agent.deal[3]} done>
          <div className="grid grid-cols-2 gap-2">
            <Field label={m.form.origin}><input className={inputClass} value={draft.origin} onChange={(e) => set("origin", e.target.value)} /></Field>
            <Field label={m.form.employerLabel}><input className={inputClass} value={draft.employer} onChange={(e) => set("employer", e.target.value)} /></Field>
          </div>
          <div className="mt-3"><div className="mb-1 text-[13px] font-medium text-[#56564F]">{m.form.household}</div><Seg value={draft.household} options={["Single", "Couple", "Family", "Shared"]} labels={{ Single: m.form.single, Couple: m.form.couple, Family: m.form.family, Shared: m.form.shared }} onChange={(value) => set("household", value)} /></div>
          <div className="mt-3"><Num label={m.form.children} value={draft.children} onChange={(value) => set("children", value)} /></div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="col-span-2"><div className="mb-1 text-[13px] font-medium text-[#56564F]">{m.form.furnishLease}</div><FurnishChoice mode={draft.furnishMode ?? "as-is"} items={draft.furnishItems ?? []} onMode={(mode) => set("furnishMode", mode)} onItems={(items) => set("furnishItems", items)} /></div>
            <Field label={m.form.budget}><input className={inputClass} value={draft.budget} onChange={(e) => set("budget", e.target.value)} /></Field>
          </div>
        </Block>
        <Block n="05" title={m.agent.deal[4]} done>
          <div className="grid grid-cols-2 gap-2">
            {([["Signed", m.form.signed], ["Lost to other tenant", m.form.lost], ["Tenant declined", m.form.declined], ["Landlord withdrew", m.form.withdrew]] as const).map(([option, label]) => (
              <button key={option} type="button" onClick={() => set("outcome", option)} className={`min-h-10 rounded-[6px] border px-2 py-2 text-[13px] leading-4 ${draft.outcome === option ? "border-[#141413] bg-[#141413] text-white" : "border-[#E3E3DE]"}`}>{label}</button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Num label={m.form.daysToSign} value={draft.daysToSign} onChange={(value) => set("daysToSign", value)} />
            <Num label={m.form.homesShown} value={draft.homesShown} onChange={(value) => set("homesShown", value)} />
            <Field label={m.form.signedOn}><input type="date" className={inputClass} value={draft.signedOn} onChange={(e) => set("signedOn", e.target.value)} /></Field>
            <Field label={m.form.rank}><input className={inputClass} value={draft.rank} onChange={(e) => set("rank", e.target.value)} /></Field>
          </div>
          <label className="mt-4 flex items-center justify-between gap-3 rounded-[10px] bg-[#F4F4F1] p-3 text-[14px]">
            <span><span className="block font-medium">{m.form.share}</span><span className="text-[12px] text-[#56564F]">{m.form.shareNote}</span></span>
            <input type="checkbox" checked={draft.share} onChange={(e) => set("share", e.target.checked)} />
          </label>
        </Block>
        {saved === "sent" && <p className="mt-3 rounded-[10px] bg-[#E4F0EA] p-3 text-[14px]">{draft.placementId} {draft.share ? m.form.savedFacts : m.form.draftKept} <Link href="/ops/insights" className="font-medium">{m.form.openInsights}</Link></p>}
        {saved === "draft" && <p className="mt-3 text-[14px] text-[#0D6A51]">{m.form.draftKept}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button onClick={() => { saveDeal(draft, false); setSaved("draft"); }} className="h-12 rounded-[6px] border border-[#E3E3DE] text-[15px] font-medium">{m.form.saveDraft}</button>
          <button onClick={() => { saveDeal(draft, true); setSaved("sent"); }} className="h-12 rounded-[6px] bg-[#141413] text-[15px] font-medium text-white">{m.form.submit}</button>
        </div>
        <PhoneLink />
      </div>
    </div>
  );
}

function Block({ n, title, done, children }: { n: string; title: string; done?: boolean; children: React.ReactNode }) {
  return (
    <section className="mt-5 border-t border-[#E3E3DE] pt-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="font-mono text-[12px] text-[#70706A]">{n} · <span className="font-sans text-[16px] font-medium text-[#141413]">{title}</span></div>
        {done && <span className="text-[12px] font-medium text-[#0D6A51]">Complete</span>}
      </div>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-[13px] font-medium text-[#56564F]">{label}<span className="mt-1 block font-normal">{children}</span></label>;
}

function Num({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (value: number) => void; step?: number }) {
  return (
    <label className="block text-[13px] font-medium text-[#56564F]">{label}
      <input type="number" step={step} className={`${inputClass} mt-1`} value={Number.isFinite(value) ? value : 0} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}
