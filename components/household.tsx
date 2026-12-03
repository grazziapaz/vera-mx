"use client";

import { FURNISH_ITEMS, FURNISH_PRICE, checklistMonthly, clearPets, furnishLabel, furnishMonthly, petSummary, togglePet, withPetCount, type FurnishMode, type PetMix, type PetSize } from "@/lib/household";
import { useI18n } from "@/lib/i18n";

export function PetFields({ value, onChange }: { value: PetMix; onChange: (value: PetMix) => void }) {
  const { m, lang } = useI18n();
  const types = [
    ["cat", m.pets.cat],
    ["dog", m.pets.dog],
    ["other", m.pets.other],
  ] as const;
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onChange(clearPets(value.dogSize))} className={`h-9 rounded-[6px] border px-3 text-[14px] ${value.none ? "border-[#141413] bg-[#141413] text-white" : "border-[#E3E3DE]"}`}>{m.pets.none}</button>
        {types.map(([key, label]) => {
          const on = !value.none && value[key] > 0;
          return (
            <button key={key} type="button" onClick={() => onChange(togglePet(value, key))} className={`h-9 rounded-[6px] border px-3 text-[14px] ${on ? "border-[#141413] bg-[#141413] text-white" : "border-[#E3E3DE]"}`}>{label}</button>
          );
        })}
      </div>
      {!value.none && (
        <div className="mt-3 space-y-2">
          {types.filter(([key]) => value[key] > 0).map(([key, label]) => (
            <div key={key} className="flex items-center justify-between gap-3 rounded-[10px] border border-[#E3E3DE] px-3 py-2">
              <span className="text-[14px]">{label}</span>
              <span className="flex items-center gap-1">
                <button type="button" onClick={() => onChange(withPetCount(value, key, value[key] - 1))} className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[#F4F4F1]">−</button>
                <span className="w-6 text-center font-mono text-[14px]">{value[key]}</span>
                <button type="button" onClick={() => onChange(withPetCount(value, key, value[key] + 1))} className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[#F4F4F1]">+</button>
              </span>
            </div>
          ))}
          {value.dog > 0 && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] text-[#56564F]">{m.pets.dogSize}</span>
              <span className="flex gap-1">
                {(["S", "M", "L"] as PetSize[]).map((size) => (
                  <button key={size} type="button" onClick={() => onChange({ ...value, dogSize: size })} className={`h-8 w-8 rounded-[6px] border text-[13px] font-medium ${value.dogSize === size ? "border-[#141413] bg-[#141413] text-white" : "border-[#E3E3DE]"}`}>{size}</button>
                ))}
              </span>
            </div>
          )}
          <p className="text-[13px] text-[#56564F]">{petSummary(value, lang)}</p>
        </div>
      )}
    </div>
  );
}

export function FurnishChoice({ mode, items, onMode, onItems }: { mode: FurnishMode; items: string[]; onMode: (mode: FurnishMode) => void; onItems: (items: string[]) => void }) {
  const { m, lang } = useI18n();
  const money = (n: number) => n.toLocaleString(lang === "es" ? "es-MX" : "en-US");
  const itemLabel: Record<string, string> = lang === "es"
    ? { bed: "Cama", sofa: "Sofá", dining: "Comedor", desk: "Escritorio", fridge: "Refri", washer: "Lavadora", kitchen: "Kit de cocina", internet: "Internet" }
    : { bed: "Bed", sofa: "Sofa", dining: "Dining set", desk: "Desk", fridge: "Fridge", washer: "Washer", kitchen: "Kitchen kit", internet: "Internet setup" };
  function toggle(id: string) {
    onItems(items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
  }
  return (
    <div className="space-y-2">
      <Choice on={mode === "essentials" || mode === "complete"} onClick={() => onMode(mode === "complete" ? "complete" : "essentials")} title={m.pets.furnishForMe} detail={m.pets.furnishForMeDetail(money(FURNISH_PRICE.essentials), money(FURNISH_PRICE.complete))} />
      {mode === "essentials" || mode === "complete" ? (
        <div className="flex gap-2 pl-1">
          {(["essentials", "complete"] as const).map((tier) => (
            <button key={tier} type="button" onClick={() => onMode(tier)} className={`h-9 flex-1 rounded-[6px] border text-[13px] ${mode === tier ? "border-[#0D6A51] bg-[#E4F0EA] text-[#0D6A51]" : "border-[#E3E3DE]"}`}>{tier === "essentials" ? m.pets.essentialsBtn : m.pets.completeBtn}</button>
          ))}
        </div>
      ) : null}
      <Choice on={mode === "checklist"} onClick={() => onMode("checklist")} title={m.pets.pickEssentials} detail={mode === "checklist" ? `MXN ${money(checklistMonthly(items))}${lang === "es" ? "/mes" : "/mo"}` : m.pets.pickDetail} />
      {mode === "checklist" && (
        <div className="grid grid-cols-2 gap-2">
          {FURNISH_ITEMS.map((item) => {
            const on = items.includes(item.id);
            return (
              <button key={item.id} type="button" onClick={() => toggle(item.id)} className={`rounded-[8px] border px-2 py-2 text-left text-[13px] ${on ? "border-[#141413]" : "border-[#E3E3DE] text-[#56564F]"}`}>
                <span className="block">{itemLabel[item.id] ?? item.label}</span>
                <span className="font-mono text-[11px]">{item.monthly}{lang === "es" ? "/mes" : "/mo"}</span>
              </button>
            );
          })}
        </div>
      )}
      <Choice on={mode === "buy"} onClick={() => onMode("buy")} title={m.pets.buyInstead} detail={m.pets.buyDetail(money(FURNISH_PRICE.buy))} />
      <p className="text-[13px] text-[#56564F]">{furnishLabel(mode, items, lang)}</p>
    </div>
  );
}

function Choice({ on, onClick, title, detail }: { on: boolean; onClick: () => void; title: string; detail: string }) {
  return (
    <button type="button" onClick={onClick} className={`w-full rounded-[12px] border p-3 text-left ${on ? "border-[#0D6A51] bg-[#E4F0EA]" : "border-[#E3E3DE]"}`}>
      <span className="block text-[15px] font-medium">{title}</span>
      <span className="mt-1 block text-[13px] leading-5 text-[#56564F]">{detail}</span>
    </button>
  );
}

export function furnishAddOn(mode: FurnishMode, items: string[]): number {
  return furnishMonthly(mode, items);
}
