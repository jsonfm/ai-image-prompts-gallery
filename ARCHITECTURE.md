# PromptFrame architecture

## Runtime boundary

The React application is deliberately static. It reads typed curriculum data from `src/content/gallery.ts`, the complete image registry from `src/content/assets-manifest.json`, and images from `public/images`. It does not know or receive `FAL_KEY`.

The Python CLI is the only fal.ai boundary. It runs through uv, reads human-approved requests from `data/generation-manifest.json`, verifies complete asset coverage, and uses an AnyIO task group with bounded concurrency. It makes paid calls only after `--confirm-cost`, stores raw responses outside Git, creates optimized WebP assets, and updates only the asset registry. Educational copy remains untouched.

## Frontend structure

- `src/pages`: route-level views
- `src/components`: reusable navigation, filtering, cards, and detail UI
- `src/content`: hand-authored study curriculum and complete asset manifest
- `src/lib`: pure filtering, asset URL, and prompt-analysis helpers
- `src/hooks`: resilient local persistence and favorites
- `src/types`: domain contracts

Imports use the `@/` alias configured in both `vite.config.ts` and `tsconfig.app.json`.

## Hosting

`HashRouter` avoids server rewrite requirements. Vite prepends `VITE_BASE_PATH` to local assets, and the Pages workflow sets it to the repository name. The site has no runtime network requirement.

## Content model

A `GalleryItem` combines four layers: editorial identity, prompt anatomy, model generation parameters, and explicitly simulated photography metadata. Comparison groups make controlled visual lessons. Generated assets can be replaced independently by ID.
