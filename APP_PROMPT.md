# Build Prompt: AI Image Prompt Gallery & Visual Photography Lab

You are a senior product designer and full-stack engineer. Build a polished, responsive static web app called **PromptFrame**: an educational AI image gallery that helps people explore generated images, inspect the prompts behind them, and learn photography and prompt-engineering concepts visually.

The final product must feel like a real, thoughtfully designed creative tool—not a generic dashboard or a basic image grid.

## Product goals

Create an app where users can:

1. Browse a visually rich masonry-style gallery of AI-generated images.
2. Filter images by photography concepts, generation settings, and visual style.
3. Open an image and understand exactly how its prompt was constructed.
4. Compare related images to learn how changing one variable affects the result.
5. Compose and refine a structured image prompt in an interactive **Prompt Composer**.
6. Generate gallery assets offline with a Python script using the **fal.ai API**.
7. Deploy the frontend as a fully static site on **GitHub Pages**.

## Technology and architecture

Use:

- **React + TypeScript + Vite** for the frontend.
- **Tailwind CSS** for styling.
- A lightweight icon package such as **Lucide React**.
- Static JSON data for gallery metadata.
- Local static image assets under `public/images/`.
- A Python asset-generation script under `scripts/` using the current official fal.ai Python client.
- GitHub Actions for type checking, production build, and GitHub Pages deployment.
- Client-side state only; no database or runtime backend.

The GitHub Pages build must work correctly when hosted under a repository subpath. Configure Vite’s `base` from an environment variable or repository name, and use routing that is compatible with GitHub Pages (for example, hash routing). Never expose the fal.ai API key in frontend code. The generation script runs locally or in a protected CI environment and writes finalized assets into the static site.

## Information architecture

Include these primary views:

### 1. Explore gallery

This is the home view and should include:

- A strong editorial hero with the product name, a concise educational value proposition, and a featured image/comparison.
- A compact summary such as number of studies, styles, and concepts.
- Search across title, prompt, concept, subject, and tags.
- Filter controls for:
  - category: portrait, landscape, architecture, product, food, wildlife, fashion, abstract
  - medium/style: hyperreal photo, cinematic, film, editorial, 3D render, anime, illustration, watercolor, clay, pixel art
  - shot type/camera distance: extreme close-up, close-up, medium, full shot, wide, extreme wide, macro
  - lens/focal length: macro, 24mm, 35mm, 50mm, 85mm, 135mm, telephoto
  - aperture/depth of field
  - lighting: golden hour, blue hour, studio softbox, hard light, rim light, neon, overcast, low-key, high-key
  - color temperature: warm, neutral, cool, or Kelvin range
  - aspect ratio
  - AI model
- Active filter chips, clear-all action, and a result count.
- Sort options: featured, newest, title, and focal length.
- A responsive masonry or editorial grid with tasteful variation in card size.
- Each card should show the image, title, category/style, and two or three useful technical chips. Reveal prompt-related actions on hover without hiding essential mobile controls.
- Useful empty and no-results states.

Persist filters and favorites in the URL and/or local storage when practical.

### 2. Image study detail

Opening a gallery item should produce a deep, educational detail experience as a modal, drawer, or dedicated route. Include:

- Large image presentation that respects its aspect ratio.
- Title, short creative intent, style, model, creation date, and favorite button.
- Full prompt with one-click copy and clear copied feedback.
- Negative prompt when available.
- Generation parameters: model, seed, guidance/CFG, inference steps, aspect ratio, resolution, and any model-specific settings.
- Photography metadata: shot type, focal length, aperture, shutter speed, ISO, lighting, color temperature, composition, depth of field, and camera angle. Clearly label these as prompt/simulated metadata rather than claiming they came from a physical camera.
- A **Prompt Anatomy** section that breaks the prompt into color-coded semantic parts:
  - subject
  - action/pose
  - environment
  - composition
  - camera/lens
  - lighting
  - color
  - style/medium
  - mood
  - quality/detail
  - constraints/negative prompt
- For every populated part, provide a concise explanation of what it contributes to the output.
- A **What to notice** educational section with 2–4 observations specific to that image.
- A **Try changing** section with actionable variations such as “replace 24mm with 85mm to compress the background.” Clicking a suggestion should send the modified structure to the Prompt Composer.
- Related studies based on shared subject, technique, or style.

### 3. Visual concept labs / comparisons

Create a section for controlled visual comparisons. Each comparison should use the same core subject and alter one primary variable. Include studies for at least:

- 24mm vs 50mm vs 85mm focal length
- extreme close-up vs medium shot vs wide shot
- f/1.4 vs f/4 vs f/11 depth of field
- warm (around 3200K) vs neutral (around 5000K) vs cool (around 7000K) color treatment
- hard light vs soft light
- low camera angle vs eye level vs high angle
- low vs moderate vs high generation guidance, with a note that behavior varies by model
- photographic vs 3D-rendered vs anime/illustrated rendering

Allow side-by-side comparison and an interactive slider where it is useful. Clearly state what was held constant, what changed, and what viewers should observe. Avoid presenting focal length, aperture, Kelvin, or camera settings as perfectly physically accurate in generated imagery; explain that they are semantic controls interpreted by the model.

### 4. Prompt Composer

Create a serious but approachable structured prompt-building workspace. It should include:

- A freeform “Describe your idea” input.
- Editable structured fields matching the Prompt Anatomy categories.
- Helpful examples/placeholders and optional quick-pick chips for lenses, camera distance, lighting, palette, composition, style, and mood.
- A live assembled prompt preview.
- Color highlighting that maps each phrase in the assembled prompt to its category.
- Drag-and-drop or up/down controls to reorder prompt sections.
- Controls to disable optional sections without deleting their content.
- Negative prompt editor.
- Prompt quality guidance that is rule-based and transparent—not presented as AI analysis. Examples:
  - warn if no clear subject is present
  - flag conflicting lighting or style instructions
  - suggest a composition or camera distance
  - avoid treating long prompts as automatically better
- A compact “Why this works” panel that explains clarity, hierarchy, specificity, and possible conflicts.
- Copy prompt, copy negative prompt, reset, save locally, duplicate, export JSON, and import JSON actions.
- “Start from this image” support from gallery detail pages.
- A few useful templates: cinematic portrait, studio product photo, atmospheric landscape, anime scene, and 3D character render.

Because the deployed app has no backend, do not pretend to generate an image from the browser. If a Generate button is shown, make it an explicit **Export generation request** action that downloads a JSON request for use with the Python script. Explain this clearly in the UI.

### 5. Learn section

Include a concise visual glossary for:

- shot size and framing
- focal length and perspective
- aperture and depth of field
- shutter-speed language and motion
- ISO/noise language
- camera angle
- composition techniques
- lighting direction and softness
- color temperature
- aspect ratio
- style and medium
- seed, steps, and guidance
- negative prompts

Each entry should use plain language, a practical prompt example, and links to relevant gallery studies. Keep lessons concise and visual rather than turning the app into a textbook.

## Visual design direction

Design a premium creative-tool interface with an editorial photography sensibility:

- Dark, near-black neutral canvas with warm off-white text and one restrained accent color (for example electric coral, amber, or chartreuse).
- Let artwork provide most of the color.
- Use a distinctive display typeface paired with a highly legible sans-serif. Load fonts responsibly and provide fallbacks.
- Strong hierarchy, generous spacing, crisp chips, subtle borders, and layered translucent surfaces used sparingly.
- Purposeful asymmetry and varied image proportions, while controls remain orderly.
- Small, polished transitions for filtering, opening details, copying, and favoriting.
- Avoid generic gradients, excessive glow, glassmorphism everywhere, huge rounded cards, and repetitive dashboard boxes.
- Provide an accessible light/dark theme toggle only if both themes are equally polished; otherwise prioritize one excellent dark theme.
- Fully responsive from 360px mobile screens through wide desktop displays.
- Use skeleton loading and avoid layout shifts by reserving image dimensions.

## Accessibility and usability

- Meet WCAG AA contrast targets.
- Support keyboard navigation, visible focus styles, skip links, and reduced-motion preferences.
- Use semantic HTML and meaningful headings.
- Add useful alt text describing image content, not prompt keywords or filenames.
- Trap focus and restore it correctly in dialogs.
- Label icon-only controls and announce copy/favorite/filter changes where appropriate.
- Make comparison controls operable by keyboard and touch.

## Data model

Define a documented TypeScript schema and matching JSON format. A gallery item should support fields similar to:

```ts
interface GalleryItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  image: {
    src: string;
    width: number;
    height: number;
    alt: string;
    blurDataUrl?: string;
  };
  category: string;
  style: string[];
  tags: string[];
  featured: boolean;
  createdAt: string;
  prompt: string;
  negativePrompt?: string;
  promptParts: Array<{
    type: "subject" | "action" | "environment" | "composition" | "camera" | "lighting" | "color" | "style" | "mood" | "quality" | "constraint";
    text: string;
    explanation: string;
  }>;
  generation: {
    provider: string;
    model: string;
    seed?: number;
    steps?: number;
    guidance?: number;
    width: number;
    height: number;
    aspectRatio: string;
  };
  photography: {
    shotType?: string;
    focalLength?: string;
    aperture?: string;
    shutterSpeed?: string;
    iso?: string;
    cameraAngle?: string;
    lighting?: string[];
    colorTemperature?: string;
    composition?: string[];
    depthOfField?: string;
  };
  observations: string[];
  variations: Array<{
    label: string;
    explanation: string;
    changes: Partial<Record<string, string>>;
  }>;
  comparisonGroup?: string;
  relatedIds: string[];
}
```

The exact schema may be improved, but keep frontend types, validation, generated JSON, and documentation aligned. Validate imported data and fail with useful messages rather than silently accepting malformed files.

## Seed content

Provide enough realistic local seed data for the product to feel complete even before the user runs fal.ai generation:

- At least 24 gallery records across photography, product, animation/illustration, abstract, and 3D styles.
- At least 8 complete comparison groups with 2–3 variants each.
- Diverse subjects and people; avoid stereotypes and clichéd “AI art” imagery.
- Every record must have a thoughtfully written prompt, prompt anatomy explanations, technical metadata, observations, and useful variations.
- Do not use the same metadata on every item.
- If final generated assets are unavailable, use clearly labeled local demo placeholders with appropriate aspect ratios and an easy replacement path. Do not depend on remote hotlinked images that may disappear.

## Python fal.ai asset pipeline

Add a documented Python CLI script, for example `scripts/generate_assets.py`, and a requirements file or `pyproject.toml`.

The script should:

- Read generation requests from a versioned JSON manifest.
- Read `FAL_KEY` only from the environment or a local `.env` file excluded by `.gitignore`.
- Use the current official fal.ai client and configurable model endpoint; do not invent deprecated API methods.
- Support generating all missing assets, one item by ID, a comparison group, or a dry run.
- Skip existing files by default and offer an explicit overwrite flag.
- Limit concurrency, retry transient failures with exponential backoff, and show clear progress and errors.
- Download outputs safely, normalize filenames, and preserve the original output when sensible.
- Create web-friendly derivatives/thumbnails and record width, height, file size, and generation response metadata.
- Update or emit gallery JSON deterministically without destroying hand-authored educational fields.
- Make seeds reproducible when the selected model supports them.
- Save raw provider responses under a gitignored metadata directory for debugging.
- Never commit credentials and never print the full API key.
- Explain estimated cost awareness and require an explicit confirmation flag before paid generation unless `--dry-run` is used.

Separate human-authored study definitions from provider results so regenerating images does not overwrite explanations. Include example commands in the README.

## Performance

- Lazy-load below-the-fold images.
- Generate multiple image sizes and use `srcset`/`sizes` where appropriate.
- Keep initial JavaScript and data payloads reasonable; lazy-load large views.
- Avoid fetching full-resolution originals for thumbnails.
- Ensure search and filtering remain responsive.
- Run without network access after the production assets have been built.

## Repository deliverables

Create a clean project containing:

- Complete React application and reusable components.
- Static content and image manifests.
- Python generation pipeline.
- `.env.example` with placeholder values only.
- `.gitignore` covering credentials and raw generation artifacts.
- GitHub Pages deployment workflow.
- A thorough `README.md` with setup, development, asset generation, content authoring, build, and deployment instructions.
- A short architecture/data guide.
- Basic tests for filtering, prompt assembly, schema validation, and key accessible interactions.
- ESLint, formatting, TypeScript checks, and working production build scripts.

## Quality bar and constraints

- Build working functionality; do not leave core interactions as visual stubs.
- Do not expose secrets or call fal.ai directly from the static frontend.
- Do not make false claims that generated camera metadata is EXIF or physically measured.
- Do not rely on an unavailable server, database, paid font, or private image host.
- Avoid `any` where strong TypeScript types are practical.
- Handle malformed content, missing images, empty filters, and unavailable local storage gracefully.
- Keep all sample copy specific and educational; avoid lorem ipsum.
- Favor reusable components without over-engineering.

## Acceptance criteria

The app is complete when:

1. It installs and runs locally with documented commands.
2. The production build succeeds with no TypeScript errors.
3. It deploys and loads correctly from a GitHub Pages repository subpath.
4. Users can search, combine filters, sort, clear filters, and open image details on desktop and mobile.
5. Prompt anatomy, photography explanations, related studies, and controlled comparisons are genuinely useful.
6. The Prompt Composer can build, reorder, explain, copy, save, import, and export structured prompts.
7. Favorites and composer drafts survive refreshes locally.
8. No secret or fal.ai credential is included in the frontend bundle or repository.
9. The Python CLI supports dry runs and safe, resumable asset generation.
10. Core workflows are keyboard-accessible and tested.

Before finishing, run linting, tests, type checking, and a production build. Fix all errors, then summarize the architecture, key design choices, commands, and any remaining optional enhancements.
