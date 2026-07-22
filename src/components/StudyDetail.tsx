import { Check, Copy, Heart, Lightbulb, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { comparisonMeta, galleryItems } from '@/content/gallery';
import { imageUrl } from '@/lib/gallery';
import { promptPartColors } from '@/lib/prompt';
import type { ComposerDraft, GalleryItem } from '@/types/gallery';

interface StudyDetailProps {
  item: GalleryItem;
  favorite: boolean;
  onClose: () => void;
  onFavorite: (id: string) => void;
  onSelect: (item: GalleryItem) => void;
}

export function StudyDetail({ item, favorite, onClose, onFavorite, onSelect }: StudyDetailProps) {
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')];
        const first = focusable[0];
        const last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus();
    };
  }, [onClose]);

  const copyPrompt = async () => {
    await navigator.clipboard.writeText(item.prompt);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const openComposer = (draft: ComposerDraft) => navigate('/composer', { state: { draft } });
  const related = item.relatedIds.map((id) => galleryItems.find((entry) => entry.id === id)).filter((entry): entry is GalleryItem => Boolean(entry));
  const siblings = galleryItems.filter((entry) => entry.comparisonGroup === item.comparisonGroup);
  const variantIndex = siblings.findIndex((entry) => entry.id === item.id);
  const lab = comparisonMeta[item.comparisonGroup];
  const labIndex = Object.keys(comparisonMeta).indexOf(item.comparisonGroup);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 p-0 backdrop-blur-sm md:p-5" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="study-title" className="mx-auto min-h-screen max-w-7xl bg-ink shadow-lift outline-none md:min-h-0 md:border md:border-line">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-ink/95 px-4 py-3 backdrop-blur sm:px-6">
          <span className="min-w-0 truncate pr-2 text-[10px] font-medium uppercase tracking-[.16em] text-muted sm:text-xs sm:tracking-[.2em]">Image study / {item.comparisonGroup.replaceAll('-', ' ')}</span>
          <div className="flex gap-2">
            <button onClick={() => onFavorite(item.id)} aria-label="Toggle favorite" aria-pressed={favorite} className="grid size-10 place-items-center rounded-full border border-line hover:border-muted"><Heart size={18} fill={favorite ? 'currentColor' : 'none'} /></button>
            <button onClick={onClose} aria-label="Close detail" className="grid size-10 place-items-center rounded-full border border-line hover:border-muted"><X size={20} /></button>
          </div>
        </header>

        <div className="grid lg:grid-cols-[1.1fr_.9fr]">
          <div className="bg-[#080808] lg:sticky lg:top-[65px] lg:flex lg:h-[calc(100vh-85px)] lg:items-center">
            <img src={imageUrl(item.image.src)} width={item.image.width} height={item.image.height} alt={item.image.alt} className="max-h-full w-full object-contain" />
          </div>
          <div className="px-4 py-8 xs:px-5 sm:px-10 sm:py-10 lg:px-12">
            <p className="mb-3 text-xs uppercase tracking-[.2em] text-accent">{item.style[0]} · {item.category}</p>
            <h2 id="study-title" className="font-display text-3xl leading-[1.05] sm:text-5xl">{item.title}</h2>
            <p className="mt-5 leading-relaxed text-muted">{item.description}</p>

            <aside className="mt-7 rounded-xl border border-line bg-panel p-4 sm:p-5" aria-label="Study context">
              <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-accent">Lab {String(labIndex + 1).padStart(2, '0')} · Variant {variantIndex + 1} of {siblings.length}</p>
              <h3 className="mt-2 font-display text-xl">{lab?.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted">{lab?.lesson}</p>
              {siblings.length > 1 && <div className="mt-4 flex flex-wrap gap-2">{siblings.map((sibling, index) => <button key={sibling.id} onClick={() => onSelect(sibling)} aria-current={sibling.id === item.id ? 'true' : undefined} className={`rounded-full border px-3 py-1.5 text-xs transition ${sibling.id === item.id ? 'border-accent bg-accent text-ink' : 'border-line text-muted hover:border-accent hover:text-bone'}`}>0{index + 1} · {sibling.title}</button>)}</div>}
              <button onClick={() => navigate(`/labs?group=${item.comparisonGroup}`)} className="mt-4 text-xs font-semibold text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent">Compare this group in Visual Labs →</button>
            </aside>

            <section className="mt-10" aria-labelledby="prompt-heading">
              <div className="mb-3 flex items-center justify-between">
                <h3 id="prompt-heading" className="text-xs font-semibold uppercase tracking-[.18em]">Full prompt</h3>
                <button onClick={copyPrompt} className="flex items-center gap-2 text-xs text-muted hover:text-bone">{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'Copied' : 'Copy'}</button>
              </div>
              <p className="break-words border-l-2 border-accent bg-panel p-4 text-sm leading-7 text-bone/90 sm:p-5">{item.prompt}</p>
              <details className="mt-3 text-sm text-muted"><summary className="cursor-pointer py-2">Negative prompt</summary><p className="rounded-lg border border-line p-4">{item.negativePrompt}</p></details>
            </section>

            <section className="mt-12" aria-labelledby="anatomy-heading">
              <h3 id="anatomy-heading" className="font-display text-2xl">Prompt anatomy</h3>
              <p className="mt-2 text-sm text-muted">Each phrase has one clear job. Color labels help reveal the instruction hierarchy.</p>
              <div className="mt-5 space-y-3">
                {item.promptParts.map((part, index) => (
                  <div key={`${part.type}-${index}`} className="grid gap-2 border-b border-line pb-4 sm:grid-cols-[110px_1fr]">
                    <span className={`h-fit w-fit rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${promptPartColors[part.type]}`}>{part.type}</span>
                    <div><p className="text-sm text-bone">{part.text}</p><p className="mt-1 text-xs leading-relaxed text-muted">{part.explanation}</p></div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-12">
              <h3 className="font-display text-2xl">Technical recipe</h3>
              <p className="mt-2 rounded-md border border-acid/20 bg-acid/5 p-3 text-xs leading-relaxed text-acid/80">These are prompt and generation settings—not physical camera EXIF. Models interpret photography terms semantically.</p>
              <dl className="mt-5 grid grid-cols-1 gap-px overflow-hidden border border-line bg-line text-sm xs:grid-cols-2">
                {[
                  ['Shot', item.photography.shotType], ['Lens', item.photography.focalLength], ['Aperture', item.photography.aperture], ['Depth of field', item.photography.depthOfField],
                  ['Shutter cue', item.photography.shutterSpeed], ['ISO cue', item.photography.iso], ['Angle', item.photography.cameraAngle], ['Composition', item.photography.composition.join(', ')],
                  ['Light', item.photography.lighting.join(', ')], ['Temperature', item.photography.colorTemperature], ['Model', item.generation.model.replace('fal-ai/', '')], ['Seed', String(item.generation.seed)],
                  ['Steps', String(item.generation.steps)], ['Guidance', String(item.generation.guidance)], ['Ratio', item.generation.aspectRatio], ['Resolution', `${item.generation.width} × ${item.generation.height}`],
                ].map(([label, value]) => <div key={label} className="bg-panel p-3"><dt className="text-[10px] uppercase tracking-wider text-muted">{label}</dt><dd className="mt-1 truncate text-bone">{value}</dd></div>)}
              </dl>
            </section>

            <section className="mt-12">
              <h3 className="flex items-center gap-2 font-display text-2xl"><Lightbulb className="text-acid" size={21} /> What to notice</h3>
              <ol className="mt-5 space-y-4">
                {item.observations.map((observation, index) => <li key={observation} className="flex gap-4 text-sm leading-relaxed text-muted"><span className="font-display text-xl text-accent">0{index + 1}</span>{observation}</li>)}
              </ol>
            </section>

            <section className="mt-12">
              <h3 className="font-display text-2xl">Try changing one thing</h3>
              <div className="mt-4 grid gap-3">
                {item.variations.map((variation) => {
                  const parts = item.promptParts.map((part) => ({ ...part, text: variation.changes[part.type] ?? part.text }));
                  return <button key={variation.label} onClick={() => openComposer({ title: `${item.title} — ${variation.label}`, parts, negativePrompt: item.negativePrompt ?? '' })} className="group flex items-center justify-between gap-5 border border-line p-4 text-left transition hover:border-accent"><div><strong className="text-sm">{variation.label}</strong><p className="mt-1 text-xs text-muted">{variation.explanation}</p></div><SlidersHorizontal className="shrink-0 text-muted group-hover:text-accent" size={18} /></button>;
                })}
              </div>
              <button onClick={() => openComposer({ title: item.title, parts: item.promptParts, negativePrompt: item.negativePrompt ?? '' })} className="mt-3 w-full rounded-full bg-bone px-5 py-3 text-sm font-semibold text-ink transition hover:bg-accent">Start from this image in Composer</button>
            </section>
          </div>
        </div>

        {related.length > 0 && <section className="border-t border-line px-4 py-8 sm:px-10 sm:py-10"><h3 className="font-display text-2xl">Related studies</h3><div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">{related.map((entry) => <button key={entry.id} onClick={() => onSelect(entry)} className="text-left"><img src={imageUrl(entry.image.src)} alt="" className="aspect-square w-full object-cover" /><span className="mt-2 block text-sm">{entry.title}</span></button>)}</div></section>}
      </div>
    </div>
  );
}
