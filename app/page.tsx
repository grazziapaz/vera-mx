"use client";

import { Link } from "@/components/anchor";
import { Mark } from "@/components/chrome";
import { LangToggle, useI18n } from "@/lib/i18n";
import { FLOWS, ROLES } from "@/lib/tour";

export default function Home() {
  const { m } = useI18n();
  const main = ROLES.filter((role) => role.weight !== "quiet");
  const quiet = ROLES.filter((role) => role.weight === "quiet");
  return (
    <main className="min-h-screen bg-white text-[#141413]">
      <header className="flex h-[72px] items-center justify-between border-b border-[#E3E3DE] px-6 md:px-16">
        <div className="flex items-center gap-2.5">
          <Mark />
          <span className="text-[20px] font-semibold tracking-[-0.03em]">Vera</span>
        </div>
        <div className="flex items-center gap-4">
          <LangToggle />
          <span className="font-mono text-[12px] tracking-[0.06em] text-[#70706A]">{m.prototype}</span>
        </div>
      </header>
      <section className="px-6 py-14 md:px-16 md:py-20">
        <p className="font-mono text-[12px] font-medium tracking-[0.08em] text-[#0D6A51]">{m.picker.kicker}</p>
        <h1 className="mt-4 max-w-3xl text-[44px] font-medium leading-[1.02] tracking-[-0.045em] md:text-[64px]">{m.picker.title}</h1>
        <p className="mt-4 max-w-xl text-[18px] leading-7 text-[#56564F]">{m.picker.body}</p>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {main.map((role) => (
            <Link key={role.id} href={FLOWS[role.id][0].href} className={`flex flex-col rounded-[14px] p-6 hover:bg-[#F4F4F1] ${role.weight === "lead" ? "border border-[#0D6A51] bg-[#F4F4F1]" : "border border-[#E3E3DE]"}`}>
              <div className="font-mono text-[12px] font-medium tracking-[0.06em] text-[#0D6A51]">{role.weight === "lead" ? m.forCompanies : ""}{role.steps} {m.steps}</div>
              <div className={`mt-3 font-medium leading-8 tracking-[-0.03em] ${role.weight === "lead" ? "text-[30px]" : "text-[26px]"}`}>{m.roles[role.id].title}</div>
              <p className="mt-2 flex-1 text-[15px] leading-6 text-[#56564F]">{m.roles[role.id].body}</p>
              <div className="mt-6 text-[14px] font-medium">{m.start}</div>
            </Link>
          ))}
        </div>
        <div className="mt-4">
          {quiet.map((role) => (
            <Link key={role.id} href={FLOWS[role.id][0].href} className="flex flex-col gap-2 rounded-[14px] border border-[#E3E3DE] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-mono text-[11px] tracking-[0.06em] text-[#70706A]">{role.steps} {m.noEmployer}</div>
                <div className="mt-1 text-[18px] font-medium tracking-[-0.02em]">{m.roles[role.id].title}</div>
                <p className="text-[14px] leading-5 text-[#56564F]">{m.roles[role.id].body}</p>
              </div>
              <div className="text-[14px] text-[#56564F]">{m.start}</div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
