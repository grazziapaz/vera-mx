"use client";

import { Link } from "./anchor";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LangToggle, useI18n } from "@/lib/i18n";

export function Mark({ className = "h-[22px] w-[22px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 22 22" className={className} aria-hidden>
      <path d="M4.5 20V10a6.5 6.5 0 0 1 13 0v10" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="M1.5 20.5h19" fill="none" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}

export function Wordmark({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className={`flex items-center gap-2.5 ${light ? "text-white" : "text-[#141413]"}`}>
      <Mark />
      <span className="text-[17px] font-semibold tracking-[-0.03em]">Vera</span>
    </Link>
  );
}

export function HrBar({ active }: { active: "moves" | "request" | "invoices" }) {
  const { m } = useI18n();
  const item = (key: typeof active, href: string, label: string) => (
    <Link href={href} className={`flex h-16 items-center text-[14px] ${active === key ? "font-medium text-[#141413] shadow-[inset_0_-2px_0_#141413]" : "text-[#56564F]"}`}>
      {label}
    </Link>
  );
  return (
    <header className="flex h-16 items-center justify-between border-b border-[#E3E3DE] bg-white px-10">
      <div className="flex items-center gap-10">
        <div className="flex items-center gap-2.5">
          <Wordmark href="/hr/moves" />
          <span className="mx-1 h-4 w-px bg-[#E3E3DE]" />
          <span className="text-[14px] text-[#56564F]">Nuvia Health</span>
        </div>
        <nav className="flex gap-7">
          {item("moves", "/hr/moves", m.nav.moves)}
          {item("request", "/hr/request", m.nav.request)}
          {item("invoices", "/hr/invoices", m.nav.invoices)}
        </nav>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right">
          <div className="text-[14px] font-medium leading-[18px]">Lucía Fernández</div>
          <div className="text-[12px] leading-4 text-[#56564F]">{m.nav.role}</div>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F4F1] text-[12px] font-medium">LF</div>
        <LangToggle />
      </div>
    </header>
  );
}

export function OpsBar({ active }: { active: "ops" | "moves" | "listings" | "placements" | "insights" }) {
  const { m } = useI18n();
  const pathname = usePathname() || "";
  const hintInsights = pathname.replace(/\/$/, "") === "/ops/listings";
  const item = (key: typeof active, href: string, label: string) => (
    <Link href={href} className={`flex h-16 items-center text-[14px] ${hintInsights && key === "insights" ? "tour-hint " : ""}${active === key ? "font-medium text-[#141413] shadow-[inset_0_-2px_0_#141413]" : "text-[#56564F]"}`}>
      {label}
    </Link>
  );
  return (
    <header className="flex h-16 items-center justify-between border-b border-[#E3E3DE] bg-white px-8">
      <div className="flex items-center gap-8">
        <Wordmark href="/" />
        <nav className="flex gap-6">
          {item("ops", "/ops", m.nav.ops)}
          {item("moves", "/hr/moves", m.nav.moves)}
          {item("listings", "/ops/listings", m.nav.listings)}
          {item("placements", "/ops/placements", m.nav.placements)}
          {item("insights", "/ops/insights", m.nav.insights)}
        </nav>
      </div>
      <div className="flex items-center gap-3">
        <LangToggle />
        <span className="text-[14px] font-medium">Mariana Cortés</span>
        <img src="/photos/mariana.jpg" alt="" className="h-8 w-8 rounded-full object-cover" />
      </div>
    </header>
  );
}

export function StatusBar({ light = false }: { light?: boolean }) {
  const color = light ? "text-white" : "text-[#141413]";
  return (
    <div className={`flex h-11 items-center justify-between px-6 pt-2 text-[15px] font-semibold ${color}`}>
      <span>9:41</span>
      <span className="flex items-center gap-1.5">
        <svg width="17" height="12" viewBox="0 0 17 12" aria-hidden><rect x="0" y="7" width="3" height="5" rx="0.5" fill="currentColor" /><rect x="4.5" y="5" width="3" height="7" rx="0.5" fill="currentColor" /><rect x="9" y="2.5" width="3" height="9.5" rx="0.5" fill="currentColor" /><rect x="13.5" y="0" width="3" height="12" rx="0.5" fill="currentColor" /></svg>
        <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden><path d="M8 10.2l1.4-1.5a3.2 3.2 0 0 0-2.8 0L8 10.2z" fill="currentColor" /><path d="M3.2 6.4A6.8 6.8 0 0 1 8 4.4c1.8 0 3.5.7 4.8 2" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /><path d="M.8 4A9.6 9.6 0 0 1 8 1.2 9.6 9.6 0 0 1 15.2 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
        <svg width="25" height="12" viewBox="0 0 25 12" aria-hidden><rect x="0.5" y="0.5" width="21" height="11" rx="2.5" fill="none" stroke="currentColor" /><rect x="2" y="2" width="16" height="8" rx="1" fill="currentColor" /><rect x="22.5" y="4" width="1.5" height="4" rx="0.5" fill="currentColor" /></svg>
      </span>
    </div>
  );
}

export function PhoneLink() {
  const { m } = useI18n();
  return (
    <div className="px-5 pb-6 pt-2 text-center">
      <Link href="/" className="text-[13px] text-[#70706A]">{m.switchRole}</Link>
    </div>
  );
}

export function Btn({ children, href, onClick, kind = "primary", type = "button", className = "" }: { children: React.ReactNode; href?: string; onClick?: () => void; kind?: "primary" | "ghost" | "green"; type?: "button" | "submit"; className?: string }) {
  const styles = kind === "primary"
    ? "bg-[#141413] text-white"
    : kind === "green"
      ? "bg-[#0D6A51] text-white"
      : "border border-[#E3E3DE] bg-white text-[#141413]";
  const classNames = `inline-flex h-12 items-center justify-center gap-2 rounded-[6px] px-5 text-[16px] font-medium ${styles} ${className}`;
  if (href) return <Link href={href} className={classNames}>{children}</Link>;
  return <button type={type} onClick={onClick} className={classNames}>{children}</button>;
}

export function Sheet({ title, body, onClose, action }: { title: string; body: string; onClose: () => void; action?: React.ReactNode }) {
  const { m } = useI18n();
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[#141413]/40 p-4 sm:items-center" onClick={onClose}>
      <div className="w-full max-w-md rounded-[14px] bg-white p-6" onClick={(event) => event.stopPropagation()}>
        <div className="font-mono text-[12px] font-medium tracking-[0.08em] text-[#0D6A51]">VERA</div>
        <h2 className="mt-2 text-[28px] font-medium tracking-[-0.03em]">{title}</h2>
        <p className="mt-3 text-[16px] leading-6 text-[#56564F]">{body}</p>
        <div className="mt-6 flex gap-3">
          {action}
          <button onClick={onClose} className="h-11 rounded-[6px] border border-[#E3E3DE] px-4 text-[14px] font-medium">{m.close}</button>
        </div>
      </div>
    </div>
  );
}

export function useToast() {
  const [message, setMessage] = useState<string | null>(null);
  const node = message ? (
    <div className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-[10px] bg-[#141413] px-4 py-3 text-[14px] text-white">{message}</div>
  ) : null;
  return { node, show: (text: string) => { setMessage(text); window.setTimeout(() => setMessage(null), 2400); } };
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-1 flex-col gap-2">
      <span className="text-[13px] font-medium text-[#56564F]">{label}</span>
      {children}
    </label>
  );
}

export const inputClass = "h-11 w-full rounded-[6px] border border-[#E3E3DE] bg-white px-3.5 text-[15px] text-[#141413] outline-none focus:border-[#141413]";

export function Seg<T extends string>({ value, options, labels, onChange }: { value: T; options: T[]; labels?: Partial<Record<T, string>>; onChange: (value: T) => void }) {
  return (
    <div className="flex rounded-[8px] bg-[#F4F4F1] p-[3px]">
      {options.map((option) => (
        <button key={option} type="button" onClick={() => onChange(option)} className={`h-9 flex-1 rounded-[5px] px-2 text-[14px] ${value === option ? "bg-white font-medium text-[#141413] shadow-[0_1px_2px_rgba(20,20,19,0.12)]" : "text-[#56564F]"}`}>
          {labels?.[option] ?? option}
        </button>
      ))}
    </div>
  );
}

export function MiniLine({ stage, attention = false }: { stage: number; attention?: boolean }) {
  return (
    <div className="flex gap-[3px]">
      {Array.from({ length: 6 }, (_, index) => {
        const background = index < stage ? "#141413" : index === stage ? (attention ? "#8F5300" : "#0D6A51") : "#E3E3DE";
        return <span key={index} className="h-1 w-[22px] rounded-[2px]" style={{ background }} />;
      })}
    </div>
  );
}

export function ScreensFooter() {
  const { m } = useI18n();
  return (
    <div className="border-t border-[#E3E3DE] px-8 py-4 text-[13px] text-[#70706A]">
      <Link href="/">{m.allScreens}</Link>
      <span>{m.fictional}</span>
    </div>
  );
}
