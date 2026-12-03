"use client";

import { go, Link } from "./anchor";
import { useMemo, useState } from "react";
import { COLONIA_OPTIONS, LISTINGS, type Listing } from "@/lib/content";
import { applyFilters, describe, insightsFor, rangeLabel } from "@/lib/insights";
import { dataPct } from "@/lib/content";
import { samplePlacements } from "@/lib/sample";
import { useZaguan } from "@/lib/store";
import type { Placement } from "@/lib/types";
import type { DateRange, Furnished, InsightFilters } from "@/lib/types";
import { DATE_RANGE_LABEL } from "@/lib/types";
import { FURNISH_PRICE } from "@/lib/household";
import { mxn, pctLabel, round1 } from "@/lib/stats";
import { useI18n } from "@/lib/i18n";
import { SAMPLE_ISSUES, issueCopy, issueLabel, openIssues, severityLabel } from "@/lib/issues";
import { leg, nextStopId, STOPS, stopProgress, type StopId } from "@/lib/route";
import { Btn, OpsBar, ScreensFooter, useToast } from "./chrome";

export function OpsHome() {
  const { route, verifyByStop, setRoute } = useZaguan();
  const { m } = useI18n();
  const a = m.agent;
  const nextId = nextStopId(route);
  function openStop(id: StopId) {
    setRoute((current) => ({ ...current, active: id, offerNext: false }));
    go("/a/verify");
  }
  return (
    <div className="min-h-screen bg-white">
      <OpsBar active="ops" />
      <div className="px-6 py-12 lg:px-16">
        <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">{a.when}</div>
        <h1 className="mt-2 text-[40px] font-medium tracking-[-0.035em]">{a.desk}</h1>
        <p className="mt-2 max-w-xl text-[16px] text-[#56564F]">{a.deskBody}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {route.order.map((id, index) => {
            const stop = STOPS[id];
            const progress = stopProgress(id, verifyByStop[id]?.items ?? []);
            const from = index === 0 ? "you" : route.order[index - 1];
            const hop = leg(from, id);
            return (
              <button key={id} type="button" onClick={() => openStop(id)} className="rounded-[14px] border border-[#E3E3DE] p-5 text-left">
                <div className={`font-mono text-[12px] font-medium ${id === nextId ? "text-[#0D6A51]" : "text-[#70706A]"}`}>{route.times[id]}{id === nextId ? ` · ${a.nextWord}` : ""} · {a.minAway(hop.min)}</div>
                <div className="mt-2 text-[18px] font-medium">{stop.address}</div>
                <p className="mt-1 text-[14px] text-[#56564F]">{id === "panuco" ? `${a.notOnFile} · ${a.of18(progress)}` : id === "zac-night" ? a.noiseStop : `${a.landlord} · ${a.of18(progress)}`}</p>
              </button>
            );
          })}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Btn href="/a">{a.openRoute}</Btn>
          <Btn href="/ops/listings" kind="ghost">{a.records}</Btn>
          <Btn href="/ops/insights" kind="ghost">{a.insights}</Btn>
        </div>
      </div>
      <ScreensFooter />
    </div>
  );
}

export function ListingsScreen() {
  const { listings, patchListing, addListings } = useZaguan();
  const { node, show } = useToast();
  const [selected, setSelected] = useState(listings[0]?.id ?? LISTINGS[0].id);
  const [colonia, setColonia] = useState("all");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [missingOnly, setMissingOnly] = useState(false);
  const current = listings.find((row) => row.id === selected) ?? listings[0];
  const missingCount = listings.filter((row) => dataPct(row) < 100).length;
  const shown = listings.filter((row) => {
    if (colonia !== "all" && row.colonia !== colonia) return false;
    if (verifiedOnly && row.verifiedChecks < 18) return false;
    if (missingOnly && dataPct(row) >= 100) return false;
    return true;
  });

  function onImport(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      const lines = text.split(/\r?\n/).filter(Boolean);
      const header = lines.shift()?.split(",").map((cell) => cell.trim().toLowerCase()) ?? [];
      const idx = (name: string) => header.indexOf(name);
      const rows: Listing[] = lines.slice(0, 20).map((line, index) => {
        const cells = line.split(",").map((cell) => cell.trim());
        const base = { ...LISTINGS[0] };
        base.id = `ZAG-IMP-${index + 1}`;
        base.address = cells[idx("address")] || `Imported ${index + 1}`;
        base.colonia = cells[idx("colonia")] || "Roma Norte";
        base.asking = Number(cells[idx("asking")] || 25000);
        base.m2 = Number(cells[idx("m2")] || 60);
        base.bedrooms = Number(cells[idx("bedrooms")] || 1);
        base.finalRent = null;
        base.placed = false;
        base.photo = "/photos/bedroom.jpg";
        return base;
      });
      if (!rows.length) {
        show("That CSV had no data rows.");
        return;
      }
      addListings(rows);
      show(`Imported ${rows.length} listings.`);
    };
    reader.readAsText(file);
  }

  return (
    <div className="min-h-screen bg-white">
      <OpsBar active="listings" />
      <div className="grid gap-6 px-6 py-8 xl:grid-cols-[1fr_380px] xl:px-8">
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">ADVISOR / OPS · THU 3 DEC</div>
              <h1 className="mt-1 text-[40px] font-medium tracking-[-0.035em]">Listing records</h1>
              <p className="mt-1 text-[15px] text-[#56564F]">Every verified home as structured data. Edit inline, bulk import, or fill from the field app.</p>
            </div>
            <div className="flex gap-2">
              <label className="flex h-10 cursor-pointer items-center rounded-[6px] border border-[#E3E3DE] px-3 text-[14px] font-medium">
                Import CSV
                <input type="file" accept=".csv,text/csv" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) onImport(file); }} />
              </label>
              <Link href="/a/facts" className="flex h-10 items-center rounded-[6px] bg-[#141413] px-3 text-[14px] font-medium text-white">New listing</Link>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <select className="h-9 rounded-full border border-[#E3E3DE] bg-white px-3 text-[13px]" value={colonia} onChange={(e) => setColonia(e.target.value)}>
              <option value="all">All colonias</option>
              {COLONIA_OPTIONS.map((name) => <option key={name}>{name}</option>)}
            </select>
            <button onClick={() => setVerifiedOnly((value) => !value)} className={`h-9 rounded-full border px-3 text-[13px] ${verifiedOnly ? "border-[#141413] bg-[#141413] text-white" : "border-[#E3E3DE]"}`}>{verifiedOnly ? "Verified only" : "All statuses"}</button>
            <button onClick={() => setMissingOnly((value) => !value)} className={`h-9 rounded-full px-3 text-[13px] ${missingOnly ? "bg-[#FBF0DC] text-[#8F5300]" : "bg-[#FBF0DC]/70 text-[#8F5300]"}`}>Missing fields · {missingCount}</button>
            <span className="ml-auto text-[13px] text-[#70706A]">214 listings · {shown.length} shown</span>
          </div>
          <div className="mt-4 overflow-x-auto rounded-[14px] border border-[#E3E3DE]">
            <table className="w-full min-w-[760px] text-left text-[14px]">
              <thead className="bg-[#F4F4F1] font-mono text-[11px] font-medium tracking-[0.04em] text-[#70706A]">
                <tr>{["Listing", "Colonia", "m²", "Bd", "Asking", "Final", "Pets", "Furn.", "Noise", "Data"].map((h) => <th key={h} className="px-3 py-2 font-medium">{h.toUpperCase()}</th>)}</tr>
              </thead>
              <tbody>
                {shown.map((row) => {
                  const pct = dataPct(row);
                  const active = row.id === current?.id;
                  return (
                    <tr key={row.id} onClick={() => setSelected(row.id)} className={`cursor-pointer border-t border-[#E3E3DE] ${active ? "bg-[#FAFAF8]" : "hover:bg-[#FAFAF8]"}`}>
                      <td className="px-3 py-3 font-medium">{active && <span className="mr-2 inline-block h-4 w-0.5 bg-[#0D6A51] align-middle" />}{row.address}</td>
                      <td className="px-3 py-3 text-[#56564F]">{row.colonia}</td>
                      <td className="px-3 py-3">{row.m2}</td>
                      <td className="px-3 py-3">{row.bedrooms}</td>
                      <td className="px-3 py-3">{row.asking.toLocaleString("en-US")}</td>
                      <td className="px-3 py-3 font-medium">{row.finalRent ? row.finalRent.toLocaleString("en-US") : "—"}</td>
                      <td className="px-3 py-3">{row.petsLabel}</td>
                      <td className="px-3 py-3">{row.furnished}</td>
                      <td className="px-3 py-3">{row.noiseDb ? `${row.noiseDb} dB` : "—"}</td>
                      <td className="px-3 py-3">
                        <span className="flex items-center gap-2">
                          <span className="h-1 w-12 rounded bg-[#E3E3DE]"><span className="block h-1 rounded" style={{ width: `${pct}%`, background: pct >= 90 ? "#0D6A51" : "#8F5300" }} /></span>
                          {pct}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {shown.length === 0 && <tr><td colSpan={10} className="px-3 py-8 text-[#56564F]">No listings in this slice.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
        {current && <Editor key={`${current.id}:${(current.issues ?? []).map((item) => item.id + String(item.resolved)).join("|")}`} listing={current} onSave={(patch) => { patchListing(current.id, patch); show("Changes saved on this browser."); }} />}
      </div>
      {node}
      <ScreensFooter />
    </div>
  );
}

function IssueCard({ listings, lang }: { listings: Listing[]; lang: "en" | "es" }) {
  const copy = issueCopy[lang];
  const live = listings.flatMap((row) => openIssues(row.issues ?? []).map((item) => ({ ...item, address: row.address })));
  const bars = SAMPLE_ISSUES.map((row) => ({ ...row, n: row.n + live.filter((item) => item.check === row.check && item.reason === row.reason).length })).filter((row) => row.n >= 8);
  const max = Math.max(...bars.map((row) => row.n), 1);
  return (
    <div className="mt-3 rounded-[14px] border border-[#E3E3DE] bg-white p-5">
      <div className="text-[15px] font-medium">{copy.common}</div>
      <p className="mt-1 text-[14px] text-[#56564F]">{copy.perListing}. {copy.perListingBody}</p>
      <div className="mt-4 space-y-2">
        {bars.map((row) => (
          <div key={row.check + row.reason} className="grid grid-cols-[1fr_120px_36px] items-center gap-2 text-[13px]">
            <span>{issueLabel({ id: row.check, check: row.check, status: "issue", reason: row.reason, note: "", photos: 0, severity: null, resolved: false, reading: null }, lang)}</span>
            <span className="h-2 rounded bg-[#F4F4F1]"><span className="block h-2 rounded bg-[#8F5300]" style={{ width: `${(row.n / max) * 100}%` }} /></span>
            <span className="text-right font-medium">{row.n}</span>
          </div>
        ))}
      </div>
      {live.length > 0 && (
        <div className="mt-4 border-t border-[#E3E3DE] pt-3">
          <div className="font-mono text-[11px] tracking-[0.04em] text-[#70706A]">{copy.thisVisit}</div>
          {live.map((item) => (
            <div key={item.id + item.address} className="mt-2 flex justify-between gap-3 text-[14px]">
              <span>{item.address} · {issueLabel(item, lang)}</span>
              <span className="text-[12px] text-[#8F5300]">{severityLabel(item.severity, lang)} · {item.photos}</span>
            </div>
          ))}
        </div>
      )}
      <div className="mt-3 font-mono text-[11px] tracking-[0.04em] text-[#70706A]">{copy.sample}</div>
    </div>
  );
}

function Editor({ listing, onSave }: { listing: Listing; onSave: (patch: Partial<Listing>) => void }) {
  const { lang } = useI18n();
  const [draft, setDraft] = useState(listing);
  const set = <K extends keyof Listing>(key: K, value: Listing[K]) => setDraft((current) => ({ ...current, [key]: value }));
  return (
    <aside className="rounded-[14px] border border-[#E3E3DE] p-4">
      <div className="font-mono text-[12px] text-[#70706A]">{listing.id}</div>
      <img src={draft.photo} alt="" className="mt-3 h-28 w-full rounded-[10px] object-cover" />
      <div className="mt-3 text-[18px] font-medium">{draft.address}</div>
      <div className="mt-2 flex gap-2 text-[12px]">
        <span className="rounded-full bg-[#E4F0EA] px-2 py-1 font-medium text-[#0D6A51]">Verified {draft.verifiedChecks}/18</span>
        {draft.placed && <span className="rounded-full bg-[#F4F4F1] px-2 py-1 text-[#56564F]">Placed</span>}
      </div>
      {(draft.issues ?? []).filter((item) => item.status === "issue" || item.check === "general").length > 0 && (
        <div className="mt-4">
          <div className="font-mono text-[11px] tracking-[0.06em] text-[#70706A]">{issueCopy[lang].known.toUpperCase()}</div>
          <ul className="mt-2">
            {(draft.issues ?? []).filter((item) => item.status === "issue" || item.check === "general").map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-2 border-t border-[#E3E3DE] py-2 text-[13px]">
                <span>{issueLabel(item, lang)} · {severityLabel(item.severity, lang)} · {item.photos}</span>
                <label className="flex items-center gap-1 text-[12px] text-[#56564F]"><input type="checkbox" checked={item.resolved} onChange={(e) => set("issues", (draft.issues ?? []).map((row) => row.id === item.id ? { ...row, resolved: e.target.checked } : row))} />{issueCopy[lang].resolved}</label>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-4 font-mono text-[11px] tracking-[0.06em] text-[#70706A]">UNIT</div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        <Mini label="Size" value={String(draft.m2)} suffix="m²" onChange={(value) => set("m2", Number(value))} />
        <Mini label="Bd / bath" value={`${draft.bedrooms} / ${draft.baths}`} onChange={() => undefined} readOnly />
        <Mini label="Floor" value={String(draft.floor)} onChange={(value) => set("floor", Number(value))} />
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        <Select label="Elevator" value={draft.elevator} options={["Yes", "No"]} onChange={(value) => set("elevator", value as Listing["elevator"])} />
        <Select label="Built" value={draft.built} options={["1920–1949", "1950–1959", "1960–1979", "1980–1999", "2000–2009", "2010–2019"]} onChange={(value) => set("built", value)} />
        <Select label="Furnished" value={draft.furnished} options={["None", "Semi", "Full"]} onChange={(value) => set("furnished", value as Listing["furnished"])} />
      </div>
      <div className="mt-4 font-mono text-[11px] tracking-[0.06em] text-[#70706A]">PETS & TERMS</div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Mini label="Pets" value={draft.petsLabel} onChange={(value) => set("petsLabel", value)} />
        <Mini label="Size limit" value={draft.dogSize} onChange={(value) => set("dogSize", value)} />
        <Select label="Pet cost" value={draft.petCost} options={["None", "Deposit", "Rent premium"]} onChange={(value) => set("petCost", value as Listing["petCost"])} />
        <Select label="Guarantee" value={draft.guarantee} options={["Póliza", "Either", "None"]} onChange={(value) => set("guarantee", value as Listing["guarantee"])} />
      </div>
      <div className="mt-4 font-mono text-[11px] tracking-[0.06em] text-[#70706A]">MONEY</div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        <Mini label="Asking" value={String(draft.asking)} onChange={(value) => set("asking", Number(value))} />
        <Mini label="Final" value={draft.finalRent ? String(draft.finalRent) : ""} onChange={(value) => set("finalRent", value ? Number(value) : null)} />
        <Mini label="Maint." value={String(draft.maintenance)} onChange={(value) => set("maintenance", Number(value))} />
        <Mini label="Deposit" value={draft.depositLabel} onChange={(value) => set("depositLabel", value)} />
        <Mini label="Utilities" value={String(draft.power + draft.gas + draft.waterFee + draft.internetFee)} readOnly onChange={() => undefined} />
        <Mini label="On market" value={String(draft.daysOnMarket)} suffix="d" onChange={(value) => set("daysOnMarket", Number(value))} />
      </div>
      <div className="mt-4 flex gap-2">
        <Link href={`/a/facts?listing=${listing.id}`} className="flex h-11 flex-1 items-center justify-center rounded-[6px] border border-[#E3E3DE] text-[14px] font-medium">Open full record</Link>
        <button onClick={() => onSave(draft)} className="h-11 flex-1 rounded-[6px] bg-[#141413] text-[14px] font-medium text-white">Save changes</button>
      </div>
    </aside>
  );
}

function Mini({ label, value, onChange, suffix, readOnly }: { label: string; value: string; onChange: (value: string) => void; suffix?: string; readOnly?: boolean }) {
  return (
    <label className="block">
      <span className="text-[11px] text-[#70706A]">{label}</span>
      <span className="mt-1 flex h-9 items-center rounded-[6px] border border-[#E3E3DE] px-2">
        <input readOnly={readOnly} value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-transparent text-[13px] outline-none" />
        {suffix && <span className="text-[11px] text-[#70706A]">{suffix}</span>}
      </span>
    </label>
  );
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="text-[11px] text-[#70706A]">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 h-9 w-full rounded-[6px] border border-[#E3E3DE] bg-white px-2 text-[13px]">
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}

export function PlacementsScreen() {
  const { placements, listings } = useZaguan();
  const rows = [
    ...placements.map((row) => ({ id: row.id, colonia: row.colonia, closed: row.closed, when: row.signedOn, shared: row.shared !== false, source: "Recorded on this browser" })),
    { id: "ZAG-PL-0187", colonia: "Roma Norte", closed: 28500, when: "2026-12-15", shared: true, source: "Sample · Zacatecas" },
  ];
  return (
    <div className="min-h-screen bg-white">
      <OpsBar active="placements" />
      <div className="px-6 py-12 lg:px-16">
        <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">SAMPLE · ANONYMISED WHEN SHARED</div>
        <h1 className="mt-2 text-[40px] font-medium tracking-[-0.035em]">Placements</h1>
        <p className="mt-2 max-w-xl text-[16px] text-[#56564F]">A submitted deal from the phone is stored here. If anonymised sharing is on, it joins Market insights.</p>
        <div className="mt-8 overflow-hidden rounded-[14px] border border-[#E3E3DE]">
          {rows.map((row) => (
            <Link key={row.id + row.when} href="/a/deal" className="grid grid-cols-2 gap-2 border-b border-[#E3E3DE] px-5 py-4 last:border-0 md:grid-cols-5">
              <div className="font-medium">{row.id}</div>
              <div>{row.colonia}</div>
              <div className="font-mono text-[13px]">MXN {row.closed.toLocaleString("en-US")}</div>
              <div className="text-[#56564F]">{row.when}</div>
              <div className={row.shared ? "text-[#0D6A51]" : "text-[#8F5300]"}>{row.shared ? "In insights" : "Kept private"} · {row.source}</div>
            </Link>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-[#70706A]">{listings.filter((row) => row.placed).length} placed homes in the listing sample.</p>
      </div>
      <ScreensFooter />
    </div>
  );
}

export function InsightsScreen() {
  const { placements, listings } = useZaguan();
  const { lang } = useI18n();
  const es = lang === "es";
  const [filters, setFilters] = useState<InsightFilters>({ colonia: "all", bedrooms: "any", furnished: "any", range: "jun-dec", channel: "any" });
  const model = useMemo(() => insightsFor(filters, placements), [filters, placements]);
  const notes = describe(model, lang);
  const maxRent = Math.max(...model.rentPerM2.map((row) => row.value), 1);
  const maxDays = Math.max(...model.daysBuckets.map((row) => row.count), 1);
  const petMax = Math.max(...model.pet.splits.map((row) => Math.abs(row.premium ?? 0)), 0.01);

  function exportCsv() {
    const header = "colonia,bedrooms,furnished,signed_on,m2,asking,closed,days_to_lease,pet,aval_free,night_noise,water_bar,channel,source";
    const lines = insightsRows(filters, placements).map((row) => [row.colonia, row.bedrooms, row.furnished, row.signedOn, row.m2, row.asking, row.closed, row.daysToLease, row.pet, row.avalFree, row.nightNoise, row.waterBar, row.channel ?? "employer", row.source].join(","));
    const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "vera-insights-sample.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      <OpsBar active="insights" />
      <div className="px-6 py-8 lg:px-10">
        <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">{es ? "OPERACIÓN · LECTURA DE MERCADO · ACTUALIZADO JUE 3 DIC" : "OPS · MARKET INSIGHTS · UPDATED THU 3 DEC"}</div>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-[40px] font-medium tracking-[-0.035em]">{es ? "Lectura de mercado" : "Market insights"}</h1>
          <span className="rounded-full bg-[#E4F0EA] px-2 py-1 text-[12px] font-medium text-[#0D6A51]">{es ? "Muestra · ficticia" : "Sample data · fictional"}</span>
        </div>
        <p className="mt-1 text-[15px] text-[#56564F]">{es ? "Patrones de cada anuncio y colocación que registran las asesoras." : "Patterns from every listing and placement your advisors record."}</p>
        <div className="mt-5 flex flex-wrap items-center gap-2 rounded-[14px] border border-[#E3E3DE] bg-white p-3">
          <select className={select} value={filters.colonia} onChange={(e) => setFilters({ ...filters, colonia: e.target.value })}>
            <option value="all">{es ? "Las 8 colonias" : "All 8 colonias"}</option>
            {COLONIA_OPTIONS.map((name) => <option key={name}>{name}</option>)}
          </select>
          <select className={select} value={String(filters.bedrooms)} onChange={(e) => setFilters({ ...filters, bedrooms: e.target.value === "any" ? "any" : Number(e.target.value) })}>
            <option value="any">{es ? "Cualquier recámara" : "Any bedrooms"}</option>
            <option value="1">{es ? "1 recámara" : "1 bedroom"}</option>
            <option value="2">{es ? "2 recámaras" : "2 bedrooms"}</option>
            <option value="3">{es ? "3 recámaras" : "3 bedrooms"}</option>
          </select>
          <select className={select} value={filters.furnished} onChange={(e) => setFilters({ ...filters, furnished: e.target.value as Furnished | "any" })}>
            <option value="any">{es ? "Cualquier amueblado" : "Any furnishing"}</option>
            <option value="none">{es ? "Sin amueblar" : "Unfurnished"}</option>
            <option value="semi">Semi</option>
            <option value="full">{es ? "Completo" : "Full"}</option>
          </select>
          <select className={select} value={filters.channel} onChange={(e) => setFilters({ ...filters, channel: e.target.value as InsightFilters["channel"] })}>
            <option value="any">{es ? "Todos los canales" : "All channels"}</option>
            <option value="employer">{es ? "Empresa" : "Employer"}</option>
            <option value="direct">{es ? "Inquilino directo" : "Direct renter"}</option>
          </select>
          <select className={select} value={filters.range} onChange={(e) => setFilters({ ...filters, range: e.target.value as DateRange })}>
            {(Object.keys(DATE_RANGE_LABEL) as DateRange[]).map((key) => <option key={key} value={key}>{rangeLabel(key, lang)}</option>)}
          </select>
          <button onClick={exportCsv} className="ml-auto h-10 rounded-[6px] border border-[#E3E3DE] px-3 text-[14px] font-medium">{es ? "Exportar CSV" : "Export CSV"}</button>
        </div>
        <p className="mt-2 text-[12px] text-[#70706A]">{es ? `Cada número de abajo sale de una muestra ficticia${model.recordedCount ? ` más ${model.recordedCount} colocación${model.recordedCount === 1 ? "" : "es"} registrada${model.recordedCount === 1 ? "" : "s"}` : ""}. Los grupos de menos de 8 se ocultan.` : `Every number below is computed from fictional sample data${model.recordedCount ? ` plus ${model.recordedCount} recorded placement${model.recordedCount === 1 ? "" : "s"}` : ""}. Groups under 8 placements are hidden.`} {rangeLabel(filters.range, lang)}. N={model.n}.</p>

        <div className="mt-4 rounded-[14px] border border-[#E3E3DE] bg-white p-4">
          <div className="text-[15px] font-medium">Channel</div>
          <p className="mt-1 text-[13px] text-[#56564F]">Employer moves versus people who came to Vera on their own. Sample data, fictional.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {model.channels.map((row) => (
              <div key={row.channel} className="rounded-[10px] border border-[#E3E3DE] px-3 py-3">
                <div className="font-mono text-[11px] tracking-[0.06em] text-[#70706A]">{row.channel === "direct" ? "DIRECT RENTER" : "EMPLOYER"}</div>
                <div className="mt-1 text-[28px] font-medium tracking-[-0.03em]">{row.n}</div>
                <div className="text-[13px] text-[#56564F]">placements · median closed MXN {Math.round(row.medianClosed).toLocaleString("en-US")}</div>
              </div>
            ))}
            {model.channels.length === 0 && <p className="text-[13px] text-[#70706A]">No channel has 8 or more placements in this slice.</p>}
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <Kpi value={model.askingGap === null ? "—" : pctLabel(model.askingGap)} label="median negotiated gap" n={model.n} title="Asking vs closed" />
          <Kpi value={model.daysToLease === null ? "—" : String(Math.round(model.daysToLease))} label="median, listed to signed" n={model.n} title="Days to lease" />
          <Kpi value={model.furnishedPremium === null ? "—" : pctLabel(model.furnishedPremium)} label="full vs unfurnished" n={model.furnishedN} title="Furnished premium" />
          <Kpi value={model.avalFreeShare === null ? "—" : `${Math.round(model.avalFreeShare * 100)}%`} label="leases with póliza or none" n={model.n} title="Aval-free share" green />
        </div>
        <div className="mt-3 rounded-[14px] border border-[#E3E3DE] bg-white p-5">
          <div className="text-[15px] font-medium">Furnished premium vs a Vera package</div>
          <p className="mt-2 text-[14px] leading-6 text-[#56564F]">
            {model.furnishedPremium === null || model.furnishGapMxn === null
              ? "Not enough full and unfurnished placements in this slice to compare."
              : `A furnished listing runs ${pctLabel(model.furnishedPremium)} higher, about MXN ${Math.round(model.furnishGapMxn).toLocaleString("en-US")} a month on a typical unfurnished closing. Vera's package is Essentials MXN ${FURNISH_PRICE.essentials.toLocaleString("en-US")}/mo or Complete MXN ${FURNISH_PRICE.complete.toLocaleString("en-US")}/mo, or MXN ${FURNISH_PRICE.buy.toLocaleString("en-US")} to buy. ${model.furnishGapMxn > FURNISH_PRICE.complete ? "Both rental packages sit under that furnished premium." : "Compare the package against that premium before paying for a furnished listing."}`}
          </p>
          <div className="mt-3 font-mono text-[11px] tracking-[0.04em] text-[#70706A]">SAMPLE · N {model.furnishedN} FULL + UNFURNISHED</div>
        </div>
        <IssueCard listings={listings} lang={lang} />

        <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_1.3fr]">
          <article className="rounded-[14px] border border-[#E3E3DE] bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="text-[15px] font-medium">Pet-friendly rent premium</div>
              <span className="rounded-full bg-[#E4F0EA] px-2 py-0.5 text-[12px] font-medium text-[#0D6A51]">Headline</span>
            </div>
            <div className="mt-3 text-[40px] font-medium tracking-[-0.04em] text-[#0D6A51]">{model.pet.headline === null ? "—" : pctLabel(model.pet.headline)} <span className="text-[16px] font-normal text-[#56564F]">median</span></div>
            <p className="mt-1 text-[14px] text-[#56564F]">{model.pet.extraMxn === null ? "Not enough comparable 2-bedrooms in this slice." : `Pet-friendly 2-bedrooms close at MXN ${mxn(model.pet.extraMxn)} more a month than comparable no-pet units.`}</p>
            <div className="mt-4 space-y-2">
              {model.pet.splits.map((split) => (
                <div key={split.key} className="grid grid-cols-[140px_1fr_52px] items-center gap-2 text-[13px]">
                  <span>{split.label}</span>
                  <span className="h-2 rounded bg-[#F4F4F1]"><span className="block h-2 rounded bg-[#0D6A51]" style={{ width: `${Math.min(100, (Math.abs(split.premium ?? 0) / petMax) * 100)}%`, opacity: split.key === "deposit" ? 0.45 : 1 }} /></span>
                  <span className="text-right font-medium text-[#0D6A51]">{split.premium === null ? "" : pctLabel(split.premium)}</span>
                </div>
              ))}
              {model.pet.splits.length === 0 && <p className="text-[13px] text-[#70706A]">No pet group has 8 or more placements in this slice.</p>}
              {model.pet.household.map((split) => (
                <div key={split.key} className="grid grid-cols-[140px_1fr_52px] items-center gap-2 border-t border-[#E3E3DE] pt-2 text-[13px]">
                  <span>{split.label}</span>
                  <span className="h-2 rounded bg-[#F4F4F1]"><span className="block h-2 rounded bg-[#141413]" style={{ width: `${Math.min(100, (Math.abs(split.premium ?? 0) / petMax) * 100)}%` }} /></span>
                  <span className="text-right font-medium">{split.premium === null ? "" : pctLabel(split.premium)}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 font-mono text-[11px] tracking-[0.04em] text-[#70706A]">N · {model.n} PLACEMENTS · {model.pet.withPets} WITH PETS · SAMPLE</div>
          </article>
          <article className="rounded-[14px] border border-[#E3E3DE] bg-white p-5">
            <div className="flex justify-between"><div className="text-[15px] font-medium">Closed rent per m², by colonia</div><div className="font-mono text-[11px] text-[#70706A]">MXN / M² / MONTH</div></div>
            <div className="mt-4 space-y-2.5">
              {model.rentPerM2.map((row) => (
                <div key={row.label} className="grid grid-cols-[110px_1fr_48px] items-center gap-3 text-[13px]">
                  <span>{row.label}</span>
                  <span className="h-2.5 rounded bg-[#F4F4F1]"><span className="block h-2.5 rounded bg-[#141413]" style={{ width: `${(row.value / maxRent) * 100}%`, background: row.label === "Polanco" || row.label === "Roma Norte" ? "#0D6A51" : "#141413" }} /></span>
                  <span className="text-right font-medium">{Math.round(row.value)}</span>
                </div>
              ))}
            </div>
          </article>
        </div>

        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          <article className="rounded-[14px] border border-[#E3E3DE] bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="text-[15px] font-medium">Asking vs closed</div>
              <div className="flex gap-4 text-[13px] text-[#56564F]"><span>○ Asking</span><span className="text-[#0D6A51]">● Closed</span></div>
            </div>
            <div className="mt-4 space-y-3">
              {model.gapByColonia.map((row) => (
                <div key={row.label} className="grid grid-cols-[100px_1fr_52px] items-center gap-3 text-[13px]">
                  <span>{row.label}</span>
                  <span className="relative h-3">
                    <span className="absolute left-0 right-0 top-1/2 h-px bg-[#E3E3DE]" />
                    <span className="absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-[#141413] bg-white" style={{ left: `${50 + row.gap * 400}%` }} />
                    <span className="absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-[#0D6A51]" style={{ left: "62%" }} />
                  </span>
                  <span className="text-right">{pctLabel(row.gap)}</span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[13px] text-[#56564F]">Median gap {model.askingGap === null ? "—" : pctLabel(model.askingGap)}. {model.longMarketGap === null ? "Not enough listings past day 30." : `Biggest discounts on listings over 30 days, about ${pctLabel(model.longMarketGap)}.`}</p>
          </article>
          <article className="rounded-[14px] border border-[#E3E3DE] bg-white p-5">
            <div className="flex justify-between"><div className="text-[15px] font-medium">Days to lease</div><div className="text-[13px] text-[#0D6A51]">Median {model.daysToLease === null ? "—" : Math.round(model.daysToLease)} days</div></div>
            <div className="mt-6 flex h-40 items-end gap-3">
              {model.daysBuckets.map((bucket) => (
                <div key={bucket.label} className="flex flex-1 flex-col items-center gap-2">
                  <div className="flex w-full items-end" style={{ height: 120 }}>
                    <div className="w-full rounded-t-[4px]" style={{ height: `${Math.max(6, (bucket.count / maxDays) * 120)}px`, background: bucket.highlight ? "#0D6A51" : "#141413" }} />
                  </div>
                  <div className="font-mono text-[11px] text-[#70706A]">{bucket.label}</div>
                </div>
              ))}
            </div>
          </article>
        </div>

        <div className="mt-3 grid gap-3 lg:grid-cols-[1.2fr_0.8fr]">
          <article className="rounded-[14px] border border-[#E3E3DE] bg-white p-5">
            <div className="text-[15px] font-medium">Quality by colonia</div>
            <div className="mt-3 grid grid-cols-[120px_1fr_1fr_72px] gap-3 font-mono text-[11px] tracking-[0.04em] text-[#70706A]"><span>COLONIA</span><span>NIGHT NOISE, DB</span><span>WATER, BAR</span><span className="text-right">AVAL-FREE</span></div>
            {model.quality.map((row) => (
              <div key={row.colonia} className="mt-2 grid grid-cols-[120px_1fr_1fr_72px] items-center gap-3 text-[13px]">
                <span>{row.colonia}</span>
                <Bar value={row.noise} max={50} />
                <Bar value={row.water} max={3} tint="#C47B2B" />
                <span className="text-right">{Math.round(row.avalFree * 100)}%</span>
              </div>
            ))}
          </article>
          <article className="rounded-[14px] border border-[#E3E3DE] bg-white p-5">
            <div className="flex justify-between"><div className="text-[15px] font-medium">What this means</div><div className="text-[12px] text-[#70706A]">4 insights</div></div>
            <ol className="mt-3 space-y-4">
              {notes.map((note) => (
                <li key={note.n}>
                  <div className="font-mono text-[12px] text-[#0D6A51]">{note.n}</div>
                  <div className="text-[15px] font-medium">{note.title}</div>
                  <p className="text-[14px] leading-5 text-[#56564F]">{note.body}</p>
                </li>
              ))}
            </ol>
          </article>
        </div>
        {model.hiddenNote && <p className="mt-3 text-[12px] text-[#70706A]">{model.hiddenNote}</p>}
        <p className="mt-6 text-center text-[12px] text-[#70706A]">All figures are fictional sample data for prototype purposes. {model.askingGap !== null && `Asking gap ${pctLabel(model.askingGap)} on n=${model.n}.`}</p>
      </div>
    </div>
  );
}

function insightsRows(filters: InsightFilters, recorded: Placement[]) {
  return applyFilters([...samplePlacements(), ...recorded.filter((row) => row.shared !== false)], filters);
}

const select = "h-10 rounded-[6px] border border-[#E3E3DE] bg-white px-3 text-[14px]";

function Kpi({ title, value, label, n, green }: { title: string; value: string; label: string; n: number; green?: boolean }) {
  return (
    <article className="rounded-[14px] border border-[#E3E3DE] bg-white p-4">
      <div className="text-[13px] text-[#56564F]">{title}</div>
      <div className={`mt-2 text-[36px] font-medium tracking-[-0.04em] ${green ? "text-[#0D6A51]" : ""}`}>{value}</div>
      <div className="mt-2 flex justify-between text-[12px] text-[#70706A]"><span>{label}</span><span>N={n}</span></div>
    </article>
  );
}

function Bar({ value, max, tint = "#141413" }: { value: number; max: number; tint?: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="h-1.5 flex-1 rounded bg-[#F4F4F1]"><span className="block h-1.5 rounded" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: tint }} /></span>
      <span className="w-8 text-right">{round1(value)}</span>
    </span>
  );
}

