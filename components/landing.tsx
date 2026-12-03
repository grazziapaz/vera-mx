"use client";

import { Link } from "./anchor";
import { useState } from "react";
import { LangToggle, useI18n } from "@/lib/i18n";
import { Btn, Mark, Sheet } from "./chrome";

export function Landing() {
  const { m } = useI18n();
  const L = m.landing;
  const [mail, setMail] = useState(false);
  const [sign, setSign] = useState(false);

  return (
    <div className="min-h-screen bg-white text-[#141413]">
      <header className="flex h-[72px] items-center justify-between border-b border-[#E3E3DE] px-6 md:px-16">
        <Link href="/" className="flex items-center gap-2.5">
          <Mark />
          <span className="text-[20px] font-semibold tracking-[-0.03em]">Vera</span>
        </Link>
        <nav className="hidden items-center gap-9 text-[15px] text-[#56564F] md:flex">
          <a href="#line">{L.how}</a>
          <a href="#pays">{L.pricing}</a>
          <a href="#evidence">{L.evidence}</a>
          <Link href="/m/home/zacatecas">{L.sample}</Link>
        </nav>
        <div className="flex items-center gap-3">
          <LangToggle />
          <button onClick={() => setSign(true)} className="text-[15px]">{L.signIn}</button>
          <Link href="/hr/request" className="flex h-10 items-center whitespace-nowrap rounded-[6px] bg-[#141413] px-3 text-[14px] font-medium text-white md:px-4 md:text-[15px]">{L.request}</Link>
        </div>
      </header>

      <section className="grid items-stretch gap-10 px-6 pb-16 pt-12 md:grid-cols-[560px_1fr] md:gap-16 md:px-16 md:pb-24 md:pt-[72px]">
        <div className="flex flex-col justify-between gap-12 pt-2">
          <div className="flex flex-col gap-7">
            <div className="flex items-center gap-2.5 text-[14px] text-[#56564F]">
              <span className="h-2 w-2 rounded-full bg-[#0D6A51]" />
              {L.desk}
            </div>
            <h1 className="text-[46px] font-medium leading-[0.98] tracking-[-0.045em] md:text-[76px] md:leading-[76px]">{L.hero}</h1>
            <p className="max-w-[500px] text-[18px] leading-[28px] text-[#56564F] md:text-[20px] md:leading-[30px]">{L.sub}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Btn href="/hr/request" className="tour-hint">{L.request} <span aria-hidden>→</span></Btn>
              <Btn href="/m/home/zacatecas" kind="ghost">{L.seeDossier}</Btn>
            </div>
            <Link href="/r" className="text-[14px] text-[#56564F] underline-offset-2 hover:underline">{L.yourself}</Link>
          </div>
          <div className="grid grid-cols-3 gap-6 border-t border-[#E3E3DE] pt-6">
            {[["72 h", L.briefTo], ["18", L.checks], ["MXN 0", L.paidBy]].map(([n, l]) => (
              <div key={l}>
                <div className="text-[28px] font-medium tracking-[-0.03em]">{n}</div>
                <div className="text-[14px] text-[#56564F]">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative h-[420px] md:h-[640px]">
          <div className="h-full overflow-hidden rounded-[14px] bg-[#EEEEEC]" style={{ backgroundImage: "url(/photos/hero-living.jpg)", backgroundSize: "cover", backgroundPosition: "center" }} />
          <div className="absolute bottom-4 left-4 w-[min(360px,calc(100%-2rem))] overflow-hidden rounded-[12px] bg-white shadow-[0_12px_32px_rgba(20,20,19,0.14)]">
            <div className="flex items-center gap-3 border-b border-[#E3E3DE] px-[18px] py-4">
              <img src="/photos/mariana.jpg" alt="" className="h-9 w-9 rounded-full object-cover" />
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-medium">Calle Zacatecas, Roma Norte</div>
                <div className="text-[13px] text-[#56564F]">{L.verifiedBy}</div>
              </div>
              <span className="rounded-full bg-[#E4F0EA] px-2 py-1 font-mono text-[12px] font-medium text-[#0D6A51]">18/18</span>
            </div>
            {[[L.water, "2.4 bar"], [L.night, "38 dB · 22:15"], [L.internet, "412 / 380 Mbps"]].map(([k, v], index) => (
              <div key={k} className={`flex items-center justify-between px-[18px] py-3 text-[14px] ${index < 2 ? "border-b border-[#E3E3DE]" : ""}`}>
                <span className="text-[#56564F]">{k}</span>
                <span className="font-mono font-medium">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="line" className="bg-[#F4F4F1] px-6 py-20 md:px-16 md:py-28">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-[720px]">
            <div className="font-mono text-[12px] font-medium tracking-[0.08em] text-[#0D6A51]">{L.lineKicker}</div>
            <h2 className="mt-4 text-[36px] font-medium leading-[1.08] tracking-[-0.035em] md:text-[48px] md:leading-[52px]">{L.lineTitle}</h2>
          </div>
          <p className="max-w-[380px] text-[17px] leading-[26px] text-[#56564F]">{L.lineBody}</p>
        </div>
        <div className="mt-12 grid gap-6 rounded-[14px] border border-[#E3E3DE] bg-white p-6 md:grid-cols-6 md:p-8">
          {L.stops.map(([title, sub], index) => {
            const state = index < 2 ? "ink" : index === 2 ? "now" : "next";
            return (
              <div key={title} className="flex flex-col gap-4">
                <div className={`h-1 rounded-[2px] ${state === "ink" ? "bg-[#141413]" : state === "now" ? "bg-[#0D6A51]" : "bg-[#E3E3DE]"}`} />
                <div>
                  <div className="flex h-[22px] items-center justify-between">
                    <span className="font-mono text-[12px] font-medium text-[#70706A]">0{index + 1}</span>
                    {state === "now" && <span className="rounded-full bg-[#E4F0EA] px-2 text-[12px] font-medium text-[#0D6A51]">{L.priyaHere}</span>}
                  </div>
                  <div className={`mt-1.5 text-[20px] font-medium tracking-[-0.02em] ${state === "next" ? "text-[#56564F]" : ""}`}>{title}</div>
                  <div className="text-[14px] text-[#56564F]">{sub}</div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-[640px_1fr]">
          <div className="relative flex min-h-[420px] flex-col justify-end overflow-hidden rounded-[14px]">
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(/photos/mariana.jpg)" }} />
            <div className="relative bg-gradient-to-b from-transparent via-[#0E0E0D]/80 to-[#0E0E0D]/90 px-8 pb-8 pt-32 text-white">
              <div className="font-mono text-[12px] font-medium tracking-[0.08em] text-white/80">{L.advisorKicker}</div>
              <h3 className="mt-2 max-w-[480px] text-[30px] font-medium leading-9 tracking-[-0.03em]">{L.advisorTitle}</h3>
              <p className="mt-2 max-w-[500px] text-[16px] leading-6 text-white/85">{L.advisorBody}</p>
            </div>
          </div>
          <div className="grid gap-4">
            <article className="grid gap-6 rounded-[14px] border border-[#E3E3DE] bg-white p-8 md:grid-cols-[1fr_250px]">
              <div>
                <div className="font-mono text-[12px] font-medium tracking-[0.08em] text-[#70706A]">{L.leaseKicker}</div>
                <h3 className="mt-2 text-[24px] font-medium tracking-[-0.025em]">{L.leaseTitle}</h3>
                <p className="mt-2 text-[15px] leading-[22px] text-[#56564F]">{L.leaseBody}</p>
              </div>
              <div className="overflow-hidden rounded-[10px] border border-[#E3E3DE] text-[13px] leading-[19px]">
                <div className="bg-[#F4F4F1] p-3.5">
                  <div className="font-mono text-[11px] font-medium tracking-[0.06em] text-[#70706A]">{L.legalLabel}</div>
                  <p className="mt-1.5">{L.legal}</p>
                </div>
                <div className="p-3.5">
                  <div className="font-mono text-[11px] font-medium tracking-[0.06em] text-[#0D6A51]">{L.plainLabel}</div>
                  <p className="mt-1.5">{L.plain}</p>
                </div>
              </div>
            </article>
            <article className="grid gap-6 rounded-[14px] border border-[#E3E3DE] bg-white p-8 md:grid-cols-[1fr_250px]">
              <div>
                <div className="font-mono text-[12px] font-medium tracking-[0.08em] text-[#70706A]">{L.accountableKicker}</div>
                <h3 className="mt-2 text-[24px] font-medium tracking-[-0.025em]">{L.accountableTitle}</h3>
                <p className="mt-2 text-[15px] leading-[22px] text-[#56564F]">{L.accountableBody}</p>
              </div>
              <ul className="flex flex-col justify-center gap-3 text-[14px]">
                {[[L.keysHanded, "10:15", true], [L.meters, "10:40", true], [L.fiber, "13 JAN", false], [L.day30, "11 FEB", false]].map(([label, time, done]) => (
                  <li key={label as string} className="flex items-center gap-2.5">
                    {done ? (
                      <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#0D6A51] text-white">
                        <svg width="10" height="10" viewBox="0 0 10 10"><path d="M2 5.2l2 2L8 3" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
                      </span>
                    ) : <span className="h-[18px] w-[18px] rounded-full border-[1.5px] border-[#70706A]" />}
                    <span className="flex-1 text-[#56564F]">{label}</span>
                    <span className="font-mono text-[12px] text-[#70706A]">{time}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section id="pays" className="grid gap-12 bg-[#1B1B19] px-6 py-20 text-white md:grid-cols-[440px_1fr] md:gap-24 md:px-16 md:py-28">
        <div>
          <div className="font-mono text-[12px] font-medium tracking-[0.08em] text-[#7FD1B0]">{L.paysKicker}</div>
          <h2 className="mt-4 text-[36px] font-medium leading-[1.08] tracking-[-0.035em] md:text-[44px] md:leading-[48px]">{L.paysTitle}</h2>
          <p className="mt-4 text-[17px] leading-[26px] text-white/70">{L.paysBody}</p>
        </div>
        <div className="border-b border-white/15">
          {L.payRows.map(([who, body, price], index) => (
            <div key={who} className="grid items-center gap-4 border-t border-white/15 py-7 md:grid-cols-[160px_1fr_220px] md:gap-8">
              <div className="text-[15px] font-medium">{who}</div>
              <div className="text-[16px] leading-6 text-white/70">{body}</div>
              <div className={`text-[28px] font-medium tracking-[-0.03em] md:text-right md:text-[32px] ${index === 2 ? "text-[#7FD1B0]" : ""}`}>{price}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="evidence" className="px-6 py-20 md:px-16 md:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-[760px]">
            <div className="font-mono text-[12px] font-medium tracking-[0.08em] text-[#0D6A51]">{L.evidenceKicker}</div>
            <h2 className="mt-4 text-[36px] font-medium leading-[1.08] tracking-[-0.035em] md:text-[48px] md:leading-[52px]">{L.evidenceTitle}</h2>
          </div>
          <p className="max-w-[380px] text-[17px] leading-[26px] text-[#56564F]">{L.evidenceBody}</p>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-4">
          <Reading kicker={L.readings[0][0]} value="38" unit="dB" note={L.readings[0][1]} stamp={L.readings[0][2]}>
            <div className="flex h-16 items-end gap-1">{[8, 14, 22, 28, 18, 36, 24, 16, 20, 12].map((h, i) => <span key={i} className="flex-1 rounded-sm bg-[#0D6A51]" style={{ height: h, opacity: i === 5 ? 1 : 0.35 }} />)}</div>
          </Reading>
          <Reading kicker={L.readings[1][0]} value="2.4" unit="bar" note={L.readings[1][1]} stamp={L.readings[1][2]}>
            <div className="relative h-16"><div className="absolute bottom-3 left-0 right-0 h-1 rounded bg-[#F4F4F1]" /><div className="absolute bottom-3 left-0 h-1 w-[60%] rounded bg-[#0D6A51]" /><div className="absolute bottom-1.5 left-[60%] h-4 w-4 -translate-x-1/2 rounded-full border-2 border-[#0D6A51] bg-white" /></div>
          </Reading>
          <Reading kicker={L.readings[2][0]} value="4.5" unit="h" note={L.readings[2][1]} stamp={L.readings[2][2]}>
            <svg viewBox="0 0 120 64" className="h-16 w-full"><path d="M8 56a52 52 0 0 1 104 0" fill="none" stroke="#E3E3DE" strokeWidth="6" strokeLinecap="round" /><path d="M8 56a52 52 0 0 1 62-48" fill="none" stroke="#0D6A51" strokeWidth="6" strokeLinecap="round" /></svg>
          </Reading>
          <Reading kicker={L.readings[3][0]} value="412" unit="Mbps" note={L.readings[3][1]} stamp={L.readings[3][2]}>
            <div className="font-mono text-[13px] text-[#56564F]">398 · 412 · 426 down</div>
          </Reading>
        </div>
      </section>

      <section className="px-6 pb-8 md:px-16">
        <div className="flex flex-col justify-between gap-6 rounded-[14px] bg-[#F4F4F1] px-8 py-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-[28px] font-medium tracking-[-0.03em]">{L.q1}</h2>
            <p className="mt-1 text-[16px] text-[#56564F]">{L.q1body}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Btn kind="ghost" onClick={() => setMail(true)}>{L.whatsapp}</Btn>
            <Btn href="/hr/request">{L.request} <span aria-hidden>→</span></Btn>
          </div>
        </div>
        <footer className="flex flex-col justify-between gap-3 py-6 text-[14px] text-[#56564F] md:flex-row">
          <div>{L.footer}</div>
          <div className="flex items-center gap-4">
            <a href="mailto:hola@vera.mx">hola@vera.mx</a>
            <button onClick={() => setMail(true)}>{L.privacy}</button>
            <LangToggle />
          </div>
        </footer>
      </section>
      {mail && <Sheet title={L.mailTitle} body={L.mailBody} onClose={() => setMail(false)} action={<a className="inline-flex h-11 items-center rounded-[6px] bg-[#141413] px-4 text-[14px] font-medium text-white" href="mailto:hola@vera.mx">{L.email}</a>} />}
      {sign && <Sheet title={L.signTitle} body={L.signBody} onClose={() => setSign(false)} action={<span className="flex gap-2"><Btn href="/hr/moves" className="h-11 text-[14px]">{L.asLucia}</Btn><Btn href="/ops" kind="ghost" className="h-11 text-[14px]">{L.asMariana}</Btn></span>} />}
    </div>
  );
}

function Reading({ kicker, value, unit, note, stamp, children }: { kicker: string; value: string; unit: string; note: string; stamp: string; children: React.ReactNode }) {
  return (
    <article className="flex min-h-[280px] flex-col justify-between rounded-[14px] border border-[#E3E3DE] p-6">
      <div>
        <div className="font-mono text-[12px] font-medium tracking-[0.06em] text-[#70706A]">{kicker}</div>
        {children}
      </div>
      <div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-[40px] font-medium tracking-[-0.04em]">{value}</span>
          <span className="text-[16px] text-[#56564F]">{unit}</span>
        </div>
        <p className="mt-2 text-[14px] leading-5 text-[#56564F]">{note}</p>
        <div className="mt-3 font-mono text-[11px] font-medium tracking-[0.04em] text-[#70706A]">{stamp}</div>
      </div>
    </article>
  );
}
