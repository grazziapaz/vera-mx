# Vera

Clickable prototype of a Mexico City corporate relocation housing desk. Employers request a move and pay a placement fee. Landlords pay commission. The relocating employee pays only rent. A named advisor visits every home, sends a shortlist of three, and stays accountable until day 30.

Tagline: Home sorted before day one.

People, homes, and market figures are fictional sample data.

## Run

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317). The home screen asks which seat you are in: HR, the relocating employee, a Vera agent, or a renter with no employer. A tour bar then walks that flow.

Pets are a mix, not a single choice: none, or any of cat, dog, and other, with a count and a dog size. A listing stores which types it allows, a max count, a dog size limit, and any pet deposit or monthly pet rent. A renter can also take an unfurnished home that Vera furnishes: a monthly package, a checklist of pieces, or a one-time buy. That choice is stored on the placement and compared with the furnished premium in Market insights.

No backend. Listing edits, verification readings, and submitted placements stay in `localStorage` under `vera.v1`. A placement with “Share anonymised data” turned on is added to Market insights on top of the bundled sample. Addresses and names are not written into that dataset.

A static copy is `npm run build`, which writes the site to `out/`.

## Screens

Desktop: employer landing, request a relocation, move board, Priya’s move, listing records, market insights.

Employee phone (`/m`): welcome, shortlist, dossier, visit day, lease, move-in.

Advisor phone (`/a`): today’s route (each stop opens its own verification; reorder, skip, reschedule, or log a no-show), listing facts, deal terms.

## Insights

Filters for colonia, bedrooms, furnishing, and date range recompute the sample. Groups with fewer than 8 placements are hidden. Every insight figure is labelled as fictional sample data.
