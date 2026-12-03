"use client";

import { Device } from "./device";
import { useI18n } from "@/lib/i18n";

export function PhoneFrame({ who, children }: { who: "priya" | "diego"; children: React.ReactNode }) {
  const { m } = useI18n();
  return <Device caption={who === "priya" ? m.devicePriya : m.deviceDiego}>{children}</Device>;
}
