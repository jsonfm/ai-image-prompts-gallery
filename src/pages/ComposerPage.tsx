import { ArrowDown, ArrowUp, Check, Clipboard, Download, FileJson, Lightbulb, RotateCcw, Save, Sparkles, Upload } from 'lucide-react';
import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { assemblePrompt, getPromptGuidance, promptPartColors } from '@/lib/prompt';
import type { ComposerDraft, PromptPart, PromptPartType } from '@/types/gallery';

const explanations: Record<PromptPartType, string> = {
  subject: 'The visual anchor: who or what is the image about?', action: 'Gesture, pose, or behavior.', environment: 'Place, surfaces, weather, and context.', composition: 'Framing and visual hierarchy.', camera: 'Shot size, lens, aperture, and angle language.', lighting: 'Direction, source size, softness, and contrast.', color: 'Palette and temperature.', style: 'Medium and visual conventions.', mood: 'The emotional reading.', quality: 'Specific surface or rendering detail.', constraint: 'Things to minimize or exclude.',
};

const defaultParts: PromptPart[] = (Object.keys(explanations) as PromptPartType[]).map((type) => ({ type, text: '', explanation: explanations[type] }));
const templates: Record<string, Partial<Record<PromptPartType, string>>> = {
  'Cinematic portrait': { subject: 'a night-shift baker with flour-dusted hands', action: 'pausing beside the oven, direct but relaxed gaze', environment: 'a narrow working bakery before sunrise', composition: 'medium portrait, off-center framing, layered foreground', camera: '50mm lens language, f/2.8, eye level', lighting: 'warm oven glow as key light, cool window fill', color: 'amber and slate-blue palette', style: 'cinematic editorial photograph', mood: 'tired, proud, quietly intimate' },
  'Studio product': { subject: 'a sculptural refillable perfume bottle in smoked glass', environment: 'charcoal seamless studio with a travertine plinth', composition: 'close-up, asymmetrical negative space', camera: '85mm lens language, f/8', lighting: 'large softbox from camera left, narrow rim light', color: 'neutral stone and deep umber palette', style: 'premium product advertising photograph', quality: 'clean glass edges, controlled reflections, true material texture' },
  'Atmospheric landscape': { subject: 'a small weather station on a grassy ridge', environment: 'a vast coastal plateau as fog breaks after rain', composition: 'extreme wide shot, leading path, low horizon', camera: '24mm lens language, f/11, eye level', lighting: 'diffused dawn backlight through fog', color: 'cool moss, silver, and one safety-orange accent', style: 'naturalistic landscape photograph', mood: 'solitary, fresh, quietly optimistic' },
  'Anime scene': { subject: 'a teenage radio repairer with oversized headphones', action: 'tuning a handmade receiver while walking', environment: 'a lively rooftop market beneath summer storm clouds', composition: 'medium-wide framing, dynamic diagonal, foreground cables', camera: '35mm perspective language, low angle', lighting: 'late-afternoon sun with stormy ambient fill', color: 'cobalt, marigold, and weathered concrete', style: 'hand-drawn anime illustration, expressive linework', mood: 'curious and kinetic' },
  '3D character': { subject: 'a tiny archivist creature made of folded paper and brass', action: 'carrying a stack of labels twice its height', environment: 'an immense cabinet of botanical specimens', composition: 'full shot, frame within frame, strong scale contrast', camera: '50mm perspective, f/4 depth cues', lighting: 'soft skylight with warm practical lamps', color: 'parchment, oxidized green, and brass', style: 'tactile stylized 3D render', quality: 'paper fibers, worn metal, subtle contact shadows' },
};

const quickPicks: Partial<Record<PromptPartType, string[]>> = {
  camera: ['24mm wide-angle language', '50mm natural perspective', '85mm compressed portrait', 'macro lens language', 'low camera angle'],
  lighting: ['large diffused softbox', 'hard noon sunlight', 'golden-hour backlight', 'neon practical lighting', 'soft overcast light'],
  composition: ['rule of thirds', 'central symmetry', 'layered foreground', 'negative space', 'leading lines'],
  style: ['hyperreal photograph', 'editorial photograph', 'tactile 3D render', 'anime illustration', 'loose watercolor'],
  mood: ['quiet and contemplative', 'energetic and playful', 'tense and cinematic', 'warm and nostalgic'],
};

const emptyDraft: ComposerDraft = { title: 'Untitled prompt', parts: defaultParts, negativePrompt: 'watermark, illegible text, duplicated subjects, malformed anatomy' };

function isDraft(value: unknown): value is ComposerDraft {
  if (!value || typeof value !== 'object') return false;
  const draft = value as Partial<ComposerDraft>;
  return typeof draft.title === 'string' && typeof draft.negativePrompt === 'string' && Array.isArray(draft.parts) && draft.parts.every((part) => part && typeof part.type === 'string' && typeof part.text === 'string');
}

export function ComposerPage() {
  const location = useLocation();
  const incoming = (location.state as { draft?: ComposerDraft } | null)?.draft;
  const [storedDraft, setStoredDraft] = useLocalStorage<ComposerDraft>('promptframe:composer', emptyDraft);
  const [draft, setDraft] = useState<ComposerDraft>(() => incoming && isDraft(incoming) ? incoming : storedDraft);
  const [disabled, setDisabled] = useState<PromptPartType[]>([]);
  const [notice, setNotice] = useState('');
  const [idea, setIdea] = useState('');
  const uploadRef = useRef<HTMLInputElement>(null);

  const activeParts = useMemo(() => draft.parts.filter((part) => !disabled.includes(part.type)), [draft.parts, disabled]);
  const assembled = assemblePrompt(activeParts);
  const guidance = getPromptGuidance({ ...draft, parts: activeParts });

  useEffect(() => {
    setStoredDraft(draft);
  }, [draft, setStoredDraft]);

  const updatePart = (index: number, text: string) => setDraft((current) => ({ ...current, parts: current.parts.map((part, partIndex) => partIndex === index ? { ...part, text } : part) }));
  const move = (index: number, delta: number) => setDraft((current) => {
    const target = index + delta;
    if (target < 0 || target >= current.parts.length) return current;
    const parts = [...current.parts];
    [parts[index], parts[target]] = [parts[target], parts[index]];
    return { ...current, parts };
  });
  const flash = (message: string) => { setNotice(message); window.setTimeout(() => setNotice(''), 1800); };
  const copy = async () => { await navigator.clipboard.writeText(assembled); flash('Prompt copied'); };
  const applyTemplate = (name: string) => setDraft({ title: name, negativePrompt: emptyDraft.negativePrompt, parts: defaultParts.map((part) => ({ ...part, text: templates[name][part.type] ?? '' })) });
  const download = (payload: object, filename: string) => {
    const href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a'); anchor.href = href; anchor.download = filename; anchor.click(); URL.revokeObjectURL(href);
  };
  const importDraft = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]; if (!file) return;
    try { const parsed: unknown = JSON.parse(await file.text()); if (!isDraft(parsed)) throw new Error('Invalid draft'); setDraft(parsed); flash('Draft imported'); } catch { flash('That file is not a valid PromptFrame draft'); }
    event.target.value = '';
  };

  return (
    <main className="min-h-screen">
      <section className="border-b border-line px-4 py-11 sm:px-6 sm:py-14 lg:px-10">
        <div className="mx-auto max-w-[1600px]"><p className="mb-4 flex items-center gap-2 text-[11px] uppercase tracking-[.2em] text-accent sm:text-xs sm:tracking-[.22em]"><Sparkles size={15} /> Structured prompt workspace</p><div className="flex flex-wrap items-end justify-between gap-6"><div><h1 className="font-display text-[clamp(2.7rem,13vw,4.5rem)] leading-none">Prompt Composer</h1><p className="mt-4 max-w-2xl text-muted">Give every phrase a job. Build a clear visual hierarchy instead of a bag of keywords.</p></div><span className="rounded-full border border-line px-4 py-2 text-xs text-muted">Local only · no API call</span></div></div>
      </section>

      <div className="mx-auto grid max-w-[1600px] xl:grid-cols-[1.05fr_.95fr]">
        <section className="border-b border-line p-4 py-8 sm:p-8 lg:p-10 xl:border-b-0 xl:border-r">
          <div className="mb-8">
            <label className="text-xs font-semibold uppercase tracking-[.18em] text-muted">Describe your core idea
              <div className="mt-2 grid gap-2 sm:flex"><input value={idea} onChange={(event) => setIdea(event.target.value)} className="h-12 min-w-0 flex-1 rounded-lg border border-line bg-panel px-4 text-sm outline-none focus:border-accent" placeholder="e.g. a botanist cataloguing impossible flowers" /><button disabled={!idea.trim()} onClick={() => { const index = draft.parts.findIndex((part) => part.type === 'subject'); updatePart(index, idea); setIdea(''); }} className="h-11 rounded-lg bg-bone px-4 text-sm font-semibold text-ink disabled:opacity-40 sm:h-12">Use as subject</button></div>
            </label>
          </div>
          <div className="mb-7 flex flex-wrap gap-2"><span className="w-full text-xs text-muted sm:w-auto sm:py-2">Start with</span>{Object.keys(templates).map((name) => <button key={name} onClick={() => applyTemplate(name)} className="rounded-full border border-line px-3 py-2 text-xs text-muted transition hover:border-accent hover:text-bone">{name}</button>)}</div>
          <label className="mb-6 block text-xs font-semibold uppercase tracking-[.18em] text-muted">Draft title<input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} className="mt-2 h-11 w-full border-b border-line bg-transparent font-display text-2xl normal-case tracking-normal text-bone outline-none focus:border-accent" /></label>

          <div className="space-y-3">
            {draft.parts.map((part, index) => {
              const isDisabled = disabled.includes(part.type);
              return <div key={part.type} className={`rounded-lg border p-3 transition sm:p-4 ${isDisabled ? 'border-line opacity-45' : 'border-line bg-panel'}`}>
                <div className="grid grid-cols-[1fr_auto] items-start gap-2 sm:flex sm:items-center">
                  <div className="min-w-0 sm:contents"><button onClick={() => setDisabled((current) => current.includes(part.type) ? current.filter((type) => type !== part.type) : [...current, part.type])} className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${promptPartColors[part.type]}`} aria-pressed={!isDisabled}>{part.type}</button><span className="mt-1 block truncate text-xs text-muted sm:mt-0 sm:flex-1">{part.explanation}</span></div>
                  <div className="flex"><button onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move ${part.type} up`} className="grid size-8 place-items-center text-muted disabled:opacity-20"><ArrowUp size={15} /></button>
                  <button onClick={() => move(index, 1)} disabled={index === draft.parts.length - 1} aria-label={`Move ${part.type} down`} className="grid size-8 place-items-center text-muted disabled:opacity-20"><ArrowDown size={15} /></button></div>
                </div>
                <textarea value={part.text} onChange={(event) => updatePart(index, event.target.value)} disabled={isDisabled} rows={2} placeholder={`Add ${part.type} instruction…`} className="mt-3 w-full resize-y bg-transparent text-sm leading-relaxed outline-none placeholder:text-muted/50" />
                {quickPicks[part.type] && <div className="mt-2 flex flex-wrap gap-1.5">{quickPicks[part.type]?.map((pick) => <button key={pick} onClick={() => updatePart(index, pick)} className="rounded border border-line px-2 py-1 text-[10px] text-muted hover:text-bone">+ {pick}</button>)}</div>}
              </div>;
            })}
          </div>
          <label className="mt-6 block text-xs font-semibold uppercase tracking-[.18em] text-muted">Negative prompt<textarea value={draft.negativePrompt} onChange={(event) => setDraft({ ...draft, negativePrompt: event.target.value })} rows={3} className="mt-2 w-full rounded-lg border border-line bg-panel p-4 text-sm font-normal normal-case tracking-normal text-bone outline-none focus:border-accent" /></label>
        </section>

        <aside className="p-4 py-8 sm:p-8 lg:p-10 xl:sticky xl:top-16 xl:h-[calc(100vh-64px)] xl:overflow-y-auto">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">Live assembly</p>
          <h2 className="mt-3 font-display text-3xl">{draft.title}</h2>
          <div className="mt-6 min-h-40 border-l-2 border-accent bg-panel p-5 text-sm leading-8">
            {activeParts.filter((part) => part.text.trim()).length ? activeParts.filter((part) => part.text.trim()).map((part, index) => <span key={part.type}><span className={`rounded border px-1.5 py-1 ${promptPartColors[part.type]}`}>{part.text}</span>{index < activeParts.filter((entry) => entry.text.trim()).length - 1 ? ', ' : ''}</span>) : <span className="text-muted">Your assembled prompt will appear here.</span>}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <button onClick={copy} disabled={!assembled} className="flex items-center justify-center gap-2 rounded-full bg-bone px-3 py-2.5 text-xs font-semibold text-ink disabled:opacity-40 sm:px-4"><Clipboard size={15} /> Copy prompt</button>
            <button onClick={() => { setStoredDraft(draft); flash('Draft saved locally'); }} className="flex items-center justify-center gap-2 rounded-full border border-line px-3 py-2.5 text-xs sm:px-4"><Save size={15} /> Save</button>
            <button onClick={() => download(draft, 'promptframe-draft.json')} className="flex items-center justify-center gap-2 rounded-full border border-line px-3 py-2.5 text-xs sm:px-4"><Download size={15} /> Export</button>
            <button onClick={() => uploadRef.current?.click()} className="flex items-center justify-center gap-2 rounded-full border border-line px-3 py-2.5 text-xs sm:px-4"><Upload size={15} /> Import</button>
            <input ref={uploadRef} type="file" accept="application/json" onChange={importDraft} className="hidden" />
            <button onClick={() => { setDraft(emptyDraft); setDisabled([]); }} className="col-span-2 flex items-center justify-center gap-2 rounded-full border border-line px-3 py-2.5 text-xs text-muted sm:col-auto sm:px-4"><RotateCcw size={15} /> Reset</button>
          </div>

          <section className="mt-10 border-t border-line pt-7"><h3 className="flex items-center gap-2 font-display text-xl"><Lightbulb size={18} className="text-acid" /> Why this works</h3><ul className="mt-4 space-y-3">{guidance.map((message) => <li key={message} className="flex gap-3 text-xs leading-relaxed text-muted"><Check size={14} className="mt-0.5 shrink-0 text-acid" />{message}</li>)}</ul></section>
          <section className="mt-8 rounded-lg border border-accent/30 bg-accent/5 p-5"><div className="flex items-center gap-2"><FileJson size={18} className="text-accent" /><h3 className="text-sm font-semibold">Ready for generation?</h3></div><p className="mt-2 text-xs leading-relaxed text-muted">This static site never sends API requests. Export a safe request and run it through the local Python pipeline with your own fal.ai key.</p><button disabled={!assembled} onClick={() => download({ id: crypto.randomUUID(), title: draft.title, prompt: assembled, negative_prompt: draft.negativePrompt, model: 'fal-ai/flux-2', image_size: 'portrait_4_3' }, 'generation-request.json')} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-3 text-xs font-semibold text-ink disabled:opacity-40"><Download size={15} /> Export generation request</button></section>
          <p role="status" className="mt-4 h-5 text-center text-xs text-acid">{notice}</p>
        </aside>
      </div>
    </main>
  );
}
