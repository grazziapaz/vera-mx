"use client";

import { Link } from "./anchor";
import { useMemo, useState } from "react";
import { HOMES, MOVES, STOPS } from "@/lib/content";
import { briefQuestionLine, householdLine, type FurnishMode, type PetMix } from "@/lib/household";
import { useI18n } from "@/lib/i18n";
import { useZaguan } from "@/lib/store";
import { FurnishChoice, PetFields } from "./household";
import { Btn, Field, HrBar, MiniLine, ScreensFooter, Seg, inputClass, useToast } from "./chrome";

export function RequestScreen() {
  const { markBrief, briefSent, employee, setEmployee } = useZaguan();
  const { m, lang } = useI18n();
  const h = m.hr;
  const { node, show } = useToast();
  const [name, setName] = useState("Priya Raman");
  const [email, setEmail] = useState("priya.raman@nuviahealth.com");
  const [phone, setPhone] = useState("+91 98450 00000");
  const [from, setFrom] = useState("Bengaluru, India");
  const [arrival, setArrival] = useState("2027-01-12");
  const [office, setOffice] = useState("Paseo de la Reforma 222, Juárez");
  const [partner, setPartner] = useState(true);
  const [kids, setKids] = useState(0);
  const [openFurnish, setOpenFurnish] = useState(false);
  const [furnishMode, setFurnishMode] = useState<FurnishMode>("as-is");
  const [furnishItems, setFurnishItems] = useState<string[]>([]);
  const [min, setMin] = useState(24000);
  const [max, setMax] = useState(32000);
  const [furnished, setFurnished] = useState("Semi");
  const parking = employee.parkingNeed ?? "No";
  const [desk, setDesk] = useState("Yes");
  const [note, setNote] = useState("Needs a washer hookup.");
  const [sent, setSent] = useState(briefSent);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || !email.includes("@") || !arrival) {
      show(h.need);
      return;
    }
    markBrief();
    setSent(true);
  }

  return (
    <div className="min-h-screen bg-white">
      <HrBar active="request" />
      <form onSubmit={submit} className="mx-auto grid max-w-[1280px] gap-8 px-6 py-12 lg:grid-cols-[1fr_380px] lg:px-20">
        <div>
          <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">{h.kicker}</div>
          <h1 className="mt-2 text-[40px] font-medium tracking-[-0.035em]">{h.title}</h1>
          <p className="mt-2 text-[17px] text-[#56564F]">{h.sub}</p>
          <Section n="01" title={h.who}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={h.name}><input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} /></Field>
              <Field label={h.email}><input className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={h.phone}><input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
              <Field label={h.from}><input className={inputClass} value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
            </div>
          </Section>
          <Section n="02" title={h.when}>
            <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
              <Field label={h.arrival}><input type="date" className={inputClass} value={arrival} onChange={(e) => setArrival(e.target.value)} /></Field>
              <Field label={h.office}><input className={inputClass} value={office} onChange={(e) => setOffice(e.target.value)} /></Field>
            </div>
          </Section>
          <Section n="03" title={h.along}>
            <div className="flex flex-wrap gap-2.5">
              <Toggle on={partner} onClick={() => setPartner((v) => !v)}>{h.partner}</Toggle>
              <div className="flex h-10 items-center gap-3 rounded-[6px] border border-[#E3E3DE] pl-3.5 pr-1.5 text-[14px] font-medium">
                {h.children}
                <Stepper value={kids} setValue={setKids} />
              </div>
            </div>
            <div className="mt-3">
              <div className="mb-2 text-[13px] font-medium text-[#56564F]">{h.pets}</div>
              <PetFields value={employee.pets} onChange={(pets: PetMix) => setEmployee({ pets, dog: pets.dog ? (pets.dogSize === "M" ? "Medium" : pets.dogSize === "L" ? "Large" : "Under 10 kg") : employee.dog })} />
            </div>
          </Section>
          <Section n="04" title={h.band} aside={h.policy}>
            <div className="flex flex-wrap items-baseline gap-3">
              <div className="text-[32px] font-medium tracking-[-0.03em]">MXN {min.toLocaleString("en-US")} – {max.toLocaleString("en-US")}</div>
              <div className="text-[14px] text-[#56564F]">{h.rentOnly}</div>
            </div>
            <div className="mt-4 grid gap-3">
              <input className="accent-[#141413]" type="range" min={12000} max={52000} step={500} value={min} onChange={(e) => setMin(Math.min(Number(e.target.value), max - 1000))} />
              <input className="accent-[#141413]" type="range" min={12000} max={52000} step={500} value={max} onChange={(e) => setMax(Math.max(Number(e.target.value), min + 1000))} />
              <div className="flex justify-between font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]"><span>12,000</span><span>52,000</span></div>
            </div>
          </Section>
          <Section n="05" title={h.prefs}>
            <div className="grid gap-4 md:grid-cols-3">
              <Field label={h.furnished}><Seg value={furnished} options={["No", "Semi", "Full"]} labels={{ No: h.no, Semi: h.semi, Full: h.full }} onChange={setFurnished} /></Field>
              <Field label={h.parking}><Seg value={parking} options={["No", "1 spot", "2 spots"]} labels={{ No: h.no, "1 spot": lang === "es" ? "1 lugar" : "1 spot", "2 spots": lang === "es" ? "2 lugares" : "2 spots" }} onChange={(parkingNeed) => setEmployee({ parkingNeed })} /></Field>
              <Field label={h.desk}><Seg value={desk} options={["Yes", "No"]} labels={{ Yes: h.yes, No: h.no }} onChange={setDesk} /></Field>
            </div>
            <label className="flex items-center gap-2 text-[14px]">
              <input type="checkbox" checked={openFurnish} onChange={(e) => { setOpenFurnish(e.target.checked); if (e.target.checked && furnishMode === "as-is") setFurnishMode("essentials"); }} />
              {h.openFurnish}
            </label>
            {openFurnish && <FurnishChoice mode={furnishMode === "as-is" ? "essentials" : furnishMode} items={furnishItems} onMode={setFurnishMode} onItems={setFurnishItems} />}
            <Field label={h.else}>
              <textarea className={`${inputClass} h-[88px] py-3`} value={note} onChange={(e) => setNote(e.target.value)} />
            </Field>
          </Section>
        </div>
        <aside className="lg:pt-28">
          <div className="overflow-hidden rounded-[14px] border border-[#E3E3DE]">
            <div className="space-y-5 p-6">
              <div className="font-mono text-[12px] font-medium tracking-[0.08em] text-[#70706A]">{h.next}</div>
              {[
                ["1", h.steps[0][0], briefQuestionLine(employee.pets, lang)],
                ["2", h.steps[1][0], h.steps[1][1]],
                ["3", h.steps[2][0], h.steps[2][1]],
              ].map(([n, t, b]) => (
                <div key={n} className="flex gap-3.5">
                  <div className="font-mono text-[12px] font-medium text-[#70706A]">{n}</div>
                  <div>
                    <div className="text-[15px] font-medium">{t}</div>
                    <div className="text-[14px] text-[#56564F]">{b}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between bg-[#E4F0EA] px-6 py-5">
              <div>
                <div className="text-[13px] font-medium text-[#0D6A51]">{h.first}</div>
                <div className="text-[14px] text-[#56564F]">{h.by}</div>
              </div>
              <div className="text-[36px] font-medium tracking-[-0.03em] text-[#0D6A51]">72 h</div>
            </div>
            <div className="space-y-2.5 border-t border-[#E3E3DE] px-6 py-5 text-[14px]">
              <Row k="Placement fee" v="MXN 30,000" />
              <Row k="Póliza jurídica" v="at cost" />
              <Row k="Employee pays" v="MXN 0" />
              {sent ? (
                <div className="pt-3">
                  <div className="rounded-[10px] bg-[#E4F0EA] p-3 text-[14px]">Brief sent. Mariana takes {name.split(" ")[0]} from here.</div>
                  <Btn href="/hr/moves" className="mt-3 w-full">Open the move board</Btn>
                </div>
              ) : (
                <button type="submit" className="tour-hint mt-3 flex h-12 w-full items-center justify-center rounded-[6px] bg-[#141413] text-[16px] font-medium text-white">{h.send}</button>
              )}
            </div>
          </div>
        </aside>
      </form>
      {node}
      <ScreensFooter />
    </div>
  );
}

function Section({ n, title, aside, children }: { n: string; title: string; aside?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-6 border-t border-[#E3E3DE] py-8 md:grid-cols-[200px_1fr]">
      <div>
        <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">{n}</div>
        <div className="mt-1 text-[17px] font-medium">{title}</div>
        {aside && <div className="mt-2 inline-flex h-6 items-center rounded-full bg-[#E4F0EA] px-2 text-[12px] font-medium text-[#0D6A51]">{aside}</div>}
      </div>
      <div className="flex flex-col gap-5">{children}</div>
    </div>
  );
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={`flex h-10 items-center gap-2 rounded-[6px] border px-3.5 text-[14px] font-medium ${on ? "border-[#141413]" : "border-[#E3E3DE]"}`}>
      <span className={`flex h-4 w-4 items-center justify-center rounded-full ${on ? "bg-[#141413] text-white" : "border border-[#E3E3DE]"}`}>
        {on && <svg width="9" height="9" viewBox="0 0 10 10"><path d="M2 5.2l2 2L8 3" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>}
      </span>
      {children}
    </button>
  );
}

function Stepper({ value, setValue }: { value: number; setValue: (n: number) => void }) {
  return (
    <span className="flex items-center gap-1">
      <button type="button" onClick={() => setValue(Math.max(0, value - 1))} className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[#F4F4F1]">−</button>
      <span className="w-6 text-center font-mono text-[14px]">{value}</span>
      <button type="button" onClick={() => setValue(value + 1)} className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[#F4F4F1]">+</button>
    </span>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between"><span className="text-[#56564F]">{k}</span><span className="font-mono text-[13px] font-medium">{v}</span></div>;
}

export function BoardScreen() {
  const { m } = useI18n();
  const h = m.hr;
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <HrBar active="moves" />
      <div className="px-6 py-12 lg:px-20">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">{h.boardWhen}</div>
            <h1 className="mt-2 text-[40px] font-medium tracking-[-0.035em]">{h.open}</h1>
          </div>
          <div className="flex flex-wrap">
            {[
              ["5", h.open],
              ["3", h.arriving],
              ["11", h.avg],
              ["4.8", h.rating, "/5"],
            ].map(([n, l, s]) => (
              <div key={l} className="border-l border-[#E3E3DE] px-6">
                <div className="text-[32px] font-medium tracking-[-0.03em]">{n}{s && <span className="text-[15px] font-normal text-[#70706A]"> {s}</span>}</div>
                <div className="text-[13px] text-[#56564F]">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-10 grid items-start gap-8 xl:grid-cols-[1fr_360px]">
          <div className="overflow-hidden rounded-[14px] border border-[#E3E3DE]">
            <div className="hidden h-10 items-center gap-4 bg-[#F4F4F1] px-5 font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A] md:flex">
              <div className="flex-1">{h.person}</div>
              <div className="w-[90px]">{h.arrivalCol}</div>
              <div className="w-[250px]">{h.line}</div>
              <div className="w-[110px]">{h.advisor}</div>
              <div className="w-[170px] text-right">{h.status}</div>
            </div>
            {MOVES.map((move) => (
              <Link key={move.id} href={`/hr/moves/${move.id}`} className={`flex flex-col gap-2 border-b border-[#E3E3DE] px-5 py-4 last:border-0 md:h-[68px] md:flex-row md:items-center md:gap-4 md:py-0 ${move.id === "priya" ? "tour-hint bg-[#FAFAF8]" : "hover:bg-[#FAFAF8]"}`}>
                <div className="flex flex-1 items-center gap-3">
                  <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full text-[13px] font-medium" style={{ background: move.tint }}>{move.initials}</span>
                  <span>
                    <span className="block text-[15px] font-medium">{move.name}</span>
                    <span className="block text-[13px] text-[#56564F]">{h.fromWord} {move.from}</span>
                  </span>
                </div>
                <div className="w-[90px] font-mono text-[13px] font-medium">{move.arrivalShort}</div>
                <div className="flex w-[250px] items-center gap-3">
                  <MiniLine stage={move.stage} attention={move.status === "attention"} />
                  <span className="text-[14px] font-medium">{h.stages[move.stage] ?? move.stageLabel}</span>
                </div>
                <div className="w-[110px] text-[14px] text-[#56564F]">Mariana C.</div>
                <div className="flex w-[170px] justify-end">
                  <span className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2 text-[12px] font-medium ${move.status === "attention" ? "bg-[#FBF0DC] text-[#8F5300]" : "bg-[#E4F0EA] text-[#0D6A51]"}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${move.status === "attention" ? "bg-[#8F5300]" : "bg-[#0D6A51]"}`} />
                    {move.status === "attention" ? (move.id === "tomas" ? h.waiting : h.needs) : h.onTrack}
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <aside className="rounded-[14px] border border-[#E3E3DE] p-5">
            <div className="font-mono text-[12px] font-medium tracking-[0.08em] text-[#8F5300]">NEEDS YOUR ATTENTION</div>
            {MOVES.filter((move) => move.status === "attention").map((move) => (
              <Link key={move.id} href={`/hr/moves/${move.id}`} className="mt-4 block border-t border-[#E3E3DE] pt-4">
                <div className="text-[15px] font-medium">{move.name}</div>
                <p className="mt-1 text-[14px] leading-5 text-[#56564F]">{move.note}</p>
              </Link>
            ))}
          </aside>
        </div>
      </div>
      <div className="mt-auto"><ScreensFooter /></div>
    </div>
  );
}

export function MoveDetail({ id }: { id: string }) {
  const move = MOVES.find((item) => item.id === id) ?? MOVES[2];
  const { node, show } = useToast();
  const { employee } = useZaguan();
  const { lang } = useI18n();
  const priya = move.id === "priya";
  const stops = useMemo(() => {
    if (!priya) return STOPS.map((label, index) => ({ label, meta: index === move.stage ? "Now" : index < move.stage ? "Done" : "Ahead", state: index < move.stage ? "done" : index === move.stage ? "now" : "next" }));
    return [
      { label: "Brief", meta: "23 NOV", state: "done" },
      { label: "Shortlist", meta: "26 NOV", state: "done" },
      { label: "Visits", meta: "FRI 4 DEC", state: "now" },
      { label: "Contract", meta: "TARGET 15 DEC", state: "next" },
      { label: "Keys", meta: "12 JAN", state: "next" },
      { label: "Day 30", meta: "11 FEB", state: "next" },
    ];
  }, [move.stage, priya]);

  return (
    <div className="min-h-screen bg-white">
      <HrBar active="moves" />
      <div className="flex flex-col justify-between gap-6 px-6 pb-7 pt-9 lg:flex-row lg:items-end lg:px-20">
        <div>
          <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">OPEN MOVES / {move.name.toUpperCase()} · THU 3 DEC</div>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-[36px] font-medium tracking-[-0.035em]">{move.name}</h1>
            <span className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2 text-[12px] font-medium ${move.status === "attention" ? "bg-[#FBF0DC] text-[#8F5300]" : "bg-[#E4F0EA] text-[#0D6A51]"}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${move.status === "attention" ? "bg-[#8F5300]" : "bg-[#0D6A51]"}`} />
              {move.statusLabel}
            </span>
          </div>
          <p className="mt-2 text-[15px] text-[#56564F]">{move.role} · {move.from} → Reforma 222, Juárez · Arrives {move.arrival}{priya ? ` · ${lang === "es" ? "Pareja y" : "Partner and"} ${householdLine(employee.pets, lang).toLowerCase()}` : ""}</p>
        </div>
        <div className="flex gap-2.5">
          <button onClick={() => downloadSummary(move.name)} className="h-10 rounded-[6px] border border-[#E3E3DE] px-4 text-[14px] font-medium">Download summary</button>
          <button onClick={() => show("Message left for Mariana. She replies on the move thread.")} className="h-10 rounded-[6px] bg-[#141413] px-4 text-[14px] font-medium text-white">Message Mariana</button>
        </div>
      </div>
      <div className="grid gap-4 border-b border-[#E3E3DE] px-6 py-6 md:grid-cols-6 lg:px-20">
        {stops.map((stop) => (
          <div key={stop.label}>
            <div className={`h-1 rounded-[2px] ${stop.state === "done" ? "bg-[#141413]" : stop.state === "now" ? "bg-[#0D6A51]" : "bg-[#E3E3DE]"}`} />
            <div className="mt-3 flex items-center justify-between">
              <div className={`text-[15px] font-medium ${stop.state === "next" ? "text-[#56564F]" : ""}`}>{stop.label}</div>
              {stop.state === "now" && <span className="rounded-full bg-[#E4F0EA] px-2 text-[12px] font-medium text-[#0D6A51]">Now</span>}
            </div>
            <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">{stop.meta}</div>
          </div>
        ))}
      </div>
      {priya ? <PriyaBody /> : (
        <div className="grid gap-8 px-6 py-8 lg:grid-cols-[260px_1fr] lg:px-20">
          <div>
            <div className="font-mono text-[12px] font-medium tracking-[0.08em] text-[#70706A]">NOTE</div>
            <p className="mt-3 text-[15px] leading-6">{move.note}</p>
            <Link href="/hr/moves" className="mt-6 inline-block text-[14px] font-medium">← Open moves</Link>
          </div>
          <div className="rounded-[14px] border border-[#E3E3DE] p-5 text-[15px] text-[#56564F]">
            {move.stage < 2 ? "The shortlist is not with the employee yet." : "This move is past the shortlist. Priya's file is the full sample."}
          </div>
        </div>
      )}
      {node}
      <ScreensFooter />
    </div>
  );
}

function PriyaBody() {
  return (
    <div className="grid items-start gap-8 px-6 py-8 lg:grid-cols-[260px_1fr_340px] lg:px-20">
      <div>
        <div className="font-mono text-[12px] font-medium tracking-[0.08em] text-[#70706A]">TIMELINE</div>
        <ol className="mt-4">
          {[
            ["MON 23 NOV", "Brief received", "Sent by Lucía. Band MXN 24–32k rent."],
            ["24–25 NOV", "Units re-checked in person", "Home 1's building already on file since 12 Nov."],
            ["THU 26 NOV", "Shortlist sent · 3 homes", "Within 72 hours of the brief."],
          ].map(([d, t, b]) => (
            <li key={d} className="flex gap-3.5">
              <div className="flex w-2.5 flex-col items-center">
                <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#141413]" />
                <span className="w-px flex-1 bg-[#E3E3DE]" />
              </div>
              <div className="pb-5">
                <div className="font-mono text-[12px] font-medium text-[#70706A]">{d}</div>
                <div className="text-[15px] font-medium">{t}</div>
                <div className="text-[13px] leading-[19px] text-[#56564F]">{b}</div>
              </div>
            </li>
          ))}
          <li className="flex gap-3.5">
            <span className="mt-1 h-2.5 w-2.5 rounded-full border-2 border-[#0D6A51]" />
            <div className="flex-1 rounded-[10px] bg-[#E4F0EA] p-3">
              <div className="font-mono text-[12px] font-medium text-[#0D6A51]">NEXT · FRI 4 DEC</div>
              <div className="text-[15px] font-medium">Video visits, all 3 homes</div>
              <div className="text-[13px] leading-[19px] text-[#56564F]">08:30–12:00 CDMX · 20:00–23:30 Bengaluru. Included in the fee.</div>
            </div>
          </li>
        </ol>
      </div>
      <div>
        <div className="mb-4 flex justify-between font-mono text-[12px] font-medium tracking-[0.06em] text-[#70706A]">
          <span>SHORTLIST · PICKED BY MARIANA</span>
          <span>3 OF 3 IN BAND</span>
        </div>
        <div className="flex flex-col gap-4">
          {HOMES.map((home) => (
            <Link key={home.id} href={`/m/home/${home.id}`} className="flex gap-4 rounded-[14px] border border-[#E3E3DE] p-3.5">
              <img src={home.photo} alt="" className="h-[100px] w-[132px] rounded-[8px] object-cover" />
              <div className="flex flex-1 flex-col justify-center gap-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[16px] font-medium">{home.name}{home.id === "zacatecas" ? ", Roma Norte" : ""}</div>
                  <span className="rounded-full bg-[#F4F4F1] px-2 text-[12px] font-medium text-[#56564F]">{home.tag}</span>
                </div>
                <div className="text-[20px] font-medium tracking-[-0.015em]">MXN {home.rent.toLocaleString("en-US")} <span className="text-[13px] font-normal text-[#56564F]">rent · {home.allIn.toLocaleString("en-US")} all-in</span></div>
                <div className="text-[13px] text-[#56564F]">{home.bedsLabel} · {home.size} m² · {home.feature.toLowerCase()} · {home.commute} · {home.pet}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <aside className="rounded-[14px] border border-[#E3E3DE] p-5">
        <div className="font-mono text-[12px] font-medium tracking-[0.08em] text-[#70706A]">COST OF THIS MOVE</div>
        <Cost k="Placement fee" v="MXN 30,000" d="Video visits, lease, póliza setup, day-30 check-in." />
        <Cost k="Póliza jurídica" v="MXN 11,400" d="At cost, for Home 1. About 40% of one month's rent." />
        <Cost k="Rent band" v="24,000–32,000" quiet />
        <Cost k="Home 1 all-in / month" v="31,799" quiet />
        <Cost k="Priya's first-month cash" v="58,800" d="Rent + 1-month deposit + maintenance. No commission." quiet />
        <div className="mt-3 flex gap-2.5 rounded-[10px] bg-[#E4F0EA] p-3 text-[13px] leading-[19px]">
          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#0D6A51] text-white">
            <svg width="9" height="9" viewBox="0 0 10 10"><path d="M2 5.2l2 2L8 3" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
          </span>
          No aval needed. A póliza jurídica covers the lease. We prepare the file from Priya&apos;s offer letter.
        </div>
      </aside>
    </div>
  );
}

function Cost({ k, v, d, quiet }: { k: string; v: string; d?: string; quiet?: boolean }) {
  return (
    <div className="border-t border-[#E3E3DE] py-3">
      <div className="flex items-baseline justify-between gap-3">
        <span className={quiet ? "text-[14px] text-[#56564F]" : "text-[14px] font-medium"}>{k}</span>
        <span className={quiet ? "font-mono text-[13px] font-medium" : "text-[20px] font-medium tracking-[-0.015em]"}>{v}</span>
      </div>
      {d && <p className="text-[12px] leading-[17px] text-[#56564F]">{d}</p>}
    </div>
  );
}

function downloadSummary(name: string) {
  const text = `Vera summary — ${name}\nSample data. Employer Nuvia Health. Advisor Mariana Cortés.\nPlacement fee MXN 30,000. Employee pays rent only.\n`;
  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name.toLowerCase().replace(" ", "-")}-summary.txt`;
  link.click();
  URL.revokeObjectURL(url);
}

export function InvoicesScreen() {
  return (
    <div className="min-h-screen bg-white">
      <HrBar active="invoices" />
      <div className="px-6 py-12 lg:px-20">
        <div className="font-mono text-[12px] font-medium tracking-[0.04em] text-[#70706A]">NUVIA HEALTH · SAMPLE</div>
        <h1 className="mt-2 text-[40px] font-medium tracking-[-0.035em]">Invoices</h1>
        <p className="mt-2 max-w-xl text-[16px] text-[#56564F]">One placement fee per move, billed when the lease is signed. The póliza is passed through at cost. Nothing here is a real invoice.</p>
        <div className="mt-8 overflow-hidden rounded-[14px] border border-[#E3E3DE]">
          {[
            ["Camila Duarte", "Signed 12 Oct", "MXN 30,000", "Paid"],
            ["Marcus Hill", "Due at keys, 15 Dec", "MXN 30,000", "Scheduled"],
            ["Priya Raman", "Not signed yet", "MXN 30,000", "Not issued"],
          ].map(([name, when, amount, status]) => (
            <div key={name} className="grid grid-cols-2 gap-2 border-b border-[#E3E3DE] px-5 py-4 last:border-0 md:grid-cols-4">
              <div className="font-medium">{name}</div>
              <div className="text-[#56564F]">{when}</div>
              <div className="font-mono text-[13px]">{amount}</div>
              <div className="text-[#56564F]">{status}</div>
            </div>
          ))}
        </div>
      </div>
      <ScreensFooter />
    </div>
  );
}
