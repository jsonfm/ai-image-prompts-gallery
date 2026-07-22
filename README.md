# PromptFrame

A static, educational AI image prompt gallery and visual photography lab. Explore 100 prompt studies, compare controlled visual variables, inspect prompt anatomy, and build structured prompts without exposing an API key in the browser.

> The included SVG artwork is intentionally labeled demo content. Run the local fal.ai pipeline to replace selected studies with generated WebP assets.

## Features

- Responsive editorial/masonry gallery with search, compound filters, sort, favorites, and detail views
- Prompt anatomy, copy actions, negative prompts, simulated camera metadata, observations, and variations
- Thirty-five controlled concept labs with side-by-side and draggable comparisons
- Prompt Composer with templates, categorized fields, ordering, opt-out controls, rule-based guidance, local saving, JSON import/export, and generation-request export
- Practical glossary of photography and generation concepts
- Light-first theme with a persistent accessible dark-theme toggle
- Offline static assets, hash routing, accessible controls, reduced-motion support, and GitHub Pages deployment
- Safe, resumable Python fal.ai generation CLI using uv and structured AnyIO concurrency

## Frontend setup

Requirements: Node.js 20+ (22 recommended) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

### Quality commands

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run preview
```

All internal frontend imports use the `@/` alias for `src/`.

## Generate images with fal.ai

Requirements: Python 3.11+, [uv](https://docs.astral.sh/uv/), and a fal.ai account. API calls may incur charges. Verify current model pricing and availability in fal.ai before generation.

```bash
uv sync --locked
cp .env.example .env
# Edit .env and set FAL_KEY. Never commit this file.

# Validate all 100 requests and asset coverage; no network/API call
uv run scripts/generate_assets.py --dry-run

# Generate every missing study; existing WebP assets are skipped
uv run scripts/generate_assets.py --concurrency 2 --confirm-cost

# Generate one approved study
uv run scripts/generate_assets.py --id cyclist-frozen --confirm-cost

# Generate a controlled comparison group (maximum concurrency is capped at 4)
uv run scripts/generate_assets.py --group focal-length --concurrency 2 --confirm-cost
```

`uv.lock` pins the Python environment. The pipeline uses an AnyIO task group and capacity limiter for structured concurrency; blocking fal.ai client and image-processing calls are isolated in worker threads.

Existing outputs are skipped. Use `--overwrite` deliberately to regenerate. Transient calls retry with exponential backoff. Raw provider responses go to `.generation-metadata/`, which is ignored by Git.

The CLI uses the official `fal-client` package and its queue-aware `subscribe` helper. Because provider clients and model schemas evolve, check fal.ai’s current endpoint documentation before upgrading the dependency or changing models.

### Authoring generation requests

`data/generation-manifest.json` contains generation requests for every gallery image. IDs must match both the gallery records and `src/content/assets-manifest.json`. The committed asset manifest is the frontend source of truth and initially points every ID to a local demo SVG. After generation, the script writes optimized files under `public/images/generated/` and updates only that ID to use the generated WebP while retaining its fallback path.

The CLI and frontend tests reject coverage drift between gallery records, generation requests, and asset entries. Keep prompts and paid-provider parameters in the generation manifest; keep educational explanations in gallery content.

Generated image files are ignored by default to avoid accidentally committing large outputs. If they should ship on Pages, force-add reviewed derivatives or adjust `.gitignore` according to the repository’s asset policy:

```bash
git add -f public/images/generated/*.webp
git add src/content/assets-manifest.json
```

## Prompt Composer requests

The browser never calls fal.ai. **Export generation request** downloads JSON that can be reviewed and copied into the manifest. Composer drafts and favorites are stored in local storage and continue to work if storage is unavailable (without persistence).

## GitHub Pages

1. Push the repository to GitHub with `main` as the default branch.
2. In **Settings → Pages**, set Source to **GitHub Actions**.
3. Push to `main` or run the workflow manually.

`.github/workflows/deploy.yml` runs lint, tests, and production build, then sets:

```bash
VITE_BASE_PATH=/<repository-name>/
```

Hash routing and base-aware image URLs allow all routes and assets to work under the repository subpath. For a user/organization root site, set `VITE_BASE_PATH=/`.

## Content and metadata note

Focal length, aperture, ISO, shutter speed, and Kelvin fields in PromptFrame are **prompt cues and simulated metadata**, not physical EXIF or proof of a real camera setup. Their interpretation differs across image models. The visual labs are educational comparisons, not optical measurements.

## Project map

See [`ARCHITECTURE.md`](ARCHITECTURE.md) for boundaries and directory structure. The original product brief is preserved in [`APP_PROMPT.md`](APP_PROMPT.md).
