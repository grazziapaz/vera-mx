import { samplePlacements } from "./sample";
import { computeInsights } from "./insights";
import { median } from "./stats";

const rows = samplePlacements();
const model = computeInsights(rows);
const pets = rows.filter((row) => row.pet !== "none").length;
console.log(
  JSON.stringify(
    {
      n: rows.length,
      pets,
      gap: model.askingGap,
      days: model.daysToLease,
      furn: model.furnishedPremium,
      furnN: model.furnishedN,
      aval: model.avalFreeShare,
      pet: model.pet,
      rent: model.rentPerM2,
      gaps: model.gapByColonia,
      buckets: model.daysBuckets,
      quality: model.quality,
      slow: model.longMarketGap,
      dayMedianCheck: median(rows.map((row) => row.daysToLease)),
    },
    null,
    2,
  ),
);
