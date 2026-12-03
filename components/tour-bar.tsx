"use client";

import { usePathname } from "next/navigation";
import { go as navigate, Link } from "./anchor";
import { useEffect, useState } from "react";
import { LangToggle, useI18n } from "@/lib/i18n";
import { FLOWS, ROLES, readRole, roleFromPath, rolesForPath, stepFor, writeRole, type RoleId } from "@/lib/tour";

export function TourShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const home = pathname === "/";
  return (
    <>
      {home ? null : <TourBar />}
      <div className={home ? "" : "pt-[104px] md:pt-[72px]"}>{children}</div>
    </>
  );
}

function TourBar() {
  const pathname = usePathname() || "/";
  const { m } = useI18n();
  const [role, setRole] = useState<RoleId>("hr");

  useEffect(() => {
    const matches = rolesForPath(pathname);
    const stored = readRole();
    const next = matches.length === 1 ? matches[0] : stored && matches.includes(stored) ? stored : stored || roleFromPath(pathname) || "hr";
    setRole(next);
    writeRole(next);
  }, [pathname]);

  const flow = FLOWS[role];
  const { index, step, off } = stepFor(role, pathname);
  const last = !off && index === flow.length - 1;
  const roleName = role === "hr" ? m.roleHr : role === "employee" ? m.roleEmployee : role === "agent" ? m.roleAgent : m.roleRenter;
  const current = pathname.replace(/\/$/, "") || "/";
  const named = !off && m.flows[role][index] ? m.flows[role][index] : null;
  const another = role === "employee" && current.startsWith("/m/home/") && !current.endsWith("/zacatecas")
    || role === "renter" && current.startsWith("/r/home/") && !current.endsWith("/ZAG-CDMX-0412")
    || role === "hr" && current.startsWith("/hr/moves/") && current !== "/hr/moves" && !current.endsWith("/priya");
  const stepName = off ? m.outside : another ? (role === "hr" ? m.aMoveFile : m.anotherHome) : named?.name ?? step.name;
  const stepExplain = off ? m.outsideExplain : named?.explain ?? step.explain;
  const others = ROLES.filter((item) => item.id !== role);

  function go(nextRole: RoleId) {
    writeRole(nextRole);
    navigate(FLOWS[nextRole][0].href);
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#E3E3DE] bg-white">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 md:px-6">
        <Link href="/" className="text-[13px] text-[#56564F] underline-offset-2 hover:underline">{m.switchRole}</Link>
        <div className="min-w-[200px] flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <span className="font-mono text-[11px] font-medium tracking-[0.08em] text-[#0D6A51]">
              {roleName}{off ? "" : ` · ${index + 1} ${m.of} ${flow.length}`}
            </span>
            <span className="text-[14px] font-medium tracking-[-0.01em] text-[#141413]">{stepName}</span>
          </div>
          <p className="text-[13px] leading-5 text-[#56564F]">{stepExplain}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LangToggle />
          <button
            type="button"
            disabled={off || index <= 0}
            onClick={() => navigate(flow[index - 1].href)}
            className="h-9 rounded-[6px] border border-[#E3E3DE] px-3 text-[14px] font-medium text-[#141413] disabled:cursor-default disabled:text-[#70706A]"
          >
            {m.back}
          </button>
          {last ? (
            others.map((item) => (
              <button key={item.id} type="button" onClick={() => go(item.id)} className="h-9 rounded-[6px] bg-[#0D6A51] px-3 text-[14px] font-medium text-white">
                {m.roles[item.id].title}
              </button>
            ))
          ) : (
            <button
              type="button"
              onClick={() => {
                if (off) {
                  navigate(flow[0].href);
                  return;
                }
                navigate(flow[index + 1].href);
              }}
              className="h-9 rounded-[6px] bg-[#0D6A51] px-3 text-[14px] font-medium text-white"
            >
              {off ? m.startTour : m.next}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
