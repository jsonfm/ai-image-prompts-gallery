import { BookOpen, MoveRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const lessons = [
  { term: 'Shot size & framing', short: 'Decides how much of the subject and world we see.', detail: 'Close-ups emphasize expression or texture. Medium shots balance gesture and context. Wide shots let environment carry the story.', prompt: 'wide environmental portrait, subject small in frame' },
  { term: 'Focal length', short: 'A perspective cue—not just “zoom.”', detail: 'Wide-lens language tends to expand foregrounds and exaggerate near–far distance. Telephoto language often flattens and layers the scene.', prompt: '24mm wide-angle language, close foreground, deep spatial layers' },
  { term: 'Aperture & depth', short: 'Suggests how quickly focus falls away.', detail: 'Models associate f/1.4 with creamy shallow focus and f/11 with broad sharpness. It is a semantic simulation, not an optical guarantee.', prompt: '85mm portrait language, f/1.8 depth cues, soft background separation' },
  { term: 'Shutter & motion', short: 'Describes whether movement freezes or flows.', detail: 'Use a fast-shutter phrase for crisp action, or slow-shutter language for trails and intentional blur. Describe the desired visible effect too.', prompt: 'cyclist sharply frozen, rain streaking with subtle directional blur' },
  { term: 'ISO & texture', short: 'A shorthand for clean or grainy response.', detail: 'ISO is not physically measured in generated images. “Fine film grain” is usually more direct than adding a random high ISO number.', prompt: 'low-light documentary photograph, restrained fine-grain texture' },
  { term: 'Camera angle', short: 'Changes status, scale, and intimacy.', detail: 'Low angles can make subjects monumental. Eye level feels equal. High angles reveal patterns and may make a subject feel exposed.', prompt: 'low camera angle, figure rising above the horizon' },
  { term: 'Composition', short: 'Organizes attention inside the frame.', detail: 'Leading lines, negative space, symmetry, layering, and frame-within-frame are useful when connected to a subject—not piled together.', prompt: 'off-center subject, generous negative space toward their gaze' },
  { term: 'Light quality', short: 'Softness is mostly about transition and shadow edge.', detail: 'Large diffused sources produce gradual transitions; small hard sources carve crisp shadows. Add direction for a clearer result.', prompt: 'large softbox camera-left, gentle falloff, subtle rim separation' },
  { term: 'Color temperature', short: 'Uses warm/cool relationships to set emotional context.', detail: 'Kelvin values are interpreted loosely. Pair them with visual language such as amber practicals or cool overcast daylight.', prompt: 'warm 3200K interior practicals against cool blue-hour windows' },
  { term: 'Aspect ratio', short: 'The shape of the canvas changes the composition.', detail: 'Portrait ratios suit figures and vertical architecture. Landscape ratios support travel and lateral movement. Square frames feel stable and graphic.', prompt: 'vertical 4:5 frame, full-length figure, breathing room overhead' },
  { term: 'Style & medium', short: 'Defines the image-making logic.', detail: '“Photograph,” “watercolor,” and “3D render” imply different edges, materials, and light behavior. Pick one lead medium before adding references.', prompt: 'tactile stop-motion clay animation, visible fingerprints' },
  { term: 'Seed', short: 'A reproducibility input when the model supports it.', detail: 'The same seed can help comparisons stay related, but results still change with model versions, dimensions, and prompt edits.', prompt: 'Keep model, dimensions, and seed constant while testing one phrase.' },
  { term: 'Steps & guidance', short: 'Control processing and prompt adherence differently by model.', detail: 'More steps are not always better. High guidance may become rigid or oversaturated. Always read the selected model’s documentation.', prompt: 'Compare guidance 3, 5, and 8 with every other setting held steady.' },
  { term: 'Negative prompts', short: 'State exclusions selectively.', detail: 'Use negatives for recurring artifacts or firm constraints. Positive, concrete direction is often more useful than a huge generic blacklist.', prompt: 'negative: watermark, duplicated product, illegible packaging text' },
];

export function LearnPage() {
  return (
    <main>
      <section className="border-b border-line px-4 py-12 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-[1600px]"><p className="mb-4 flex items-center gap-2 text-[11px] uppercase tracking-[.2em] text-accent sm:mb-5 sm:text-xs sm:tracking-[.22em]"><BookOpen size={15} /> Visual language glossary</p><h1 className="max-w-4xl font-display text-[clamp(2.75rem,13vw,4.5rem)] leading-[.95] tracking-[-.03em]">Learn the language<br /><em className="font-normal text-muted">behind the image.</em></h1><p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:mt-7 sm:text-lg">A practical field guide to photography language and generation controls. No mystique, no magic-word recipes.</p></div>
      </section>
      <section className="mx-auto max-w-[1600px] px-4 py-12 sm:px-6 lg:px-10 lg:py-20">
        <div className="grid gap-px overflow-hidden border border-line bg-line md:grid-cols-2 xl:grid-cols-3">
          {lessons.map((lesson, index) => <article key={lesson.term} className="group bg-ink p-6 transition hover:bg-panel sm:p-8"><span className="font-display text-xl text-accent/70">{String(index + 1).padStart(2, '0')}</span><h2 className="mt-6 font-display text-2xl sm:mt-8 sm:text-3xl">{lesson.term}</h2><p className="mt-2 text-sm font-medium text-bone/80">{lesson.short}</p><p className="mt-5 text-sm leading-relaxed text-muted">{lesson.detail}</p><div className="mt-6 border-l border-accent pl-4"><span className="text-[10px] uppercase tracking-[.18em] text-muted">Try this</span><p className="mt-2 text-xs italic leading-relaxed text-bone/80">“{lesson.prompt}”</p></div></article>)}
        </div>
        <div className="mt-14 flex flex-col items-start justify-between gap-6 border-y border-line py-8 sm:flex-row sm:items-center"><div><h2 className="font-display text-2xl">Ready to see the differences?</h2><p className="mt-1 text-sm text-muted">Put the concepts beside each other in controlled visual labs.</p></div><Link to="/labs" className="flex w-full items-center justify-center gap-3 rounded-full bg-bone px-5 py-3 text-sm font-semibold text-ink hover:bg-accent sm:w-auto">Open visual labs <MoveRight size={17} /></Link></div>
      </section>
    </main>
  );
}
