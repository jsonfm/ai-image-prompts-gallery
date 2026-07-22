import { ArrowLeftRight, ArrowRight, Beaker, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { comparisonMeta, galleryItems } from '@/content/gallery';
import { imageUrl } from '@/lib/gallery';

function clampSplit(value: number) {
  return Math.min(95, Math.max(5, value));
}

export function LabsPage() {
  const groups = Object.entries(comparisonMeta);
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedGroup = searchParams.get('group');
  const active = requestedGroup && comparisonMeta[requestedGroup] ? requestedGroup : groups[0][0];
  const [split, setSplit] = useState(50);
  const [pair, setPair] = useState<[number, number]>([0, 1]);
  const compareRef = useRef<HTMLDivElement>(null);
  const meta = comparisonMeta[active];
  const items = galleryItems.filter((item) => item.comparisonGroup === active);
  const leftItem = items[pair[0]] ?? items[0];
  const rightItem = items[pair[1]] ?? items[1];

  const chooseLab = (id: string) => {
    setSearchParams({ group: id });
    setPair([0, 1]);
    setSplit(50);
  };

  const cycleFrame = (side: 0 | 1, direction: -1 | 1) => {
    const otherSide = side === 0 ? 1 : 0;
    const options = items.map((_, index) => index).filter((index) => index !== pair[otherSide]);
    if (options.length < 2) return;
    const currentPosition = Math.max(0, options.indexOf(pair[side]));
    const nextPosition = (currentPosition + direction + options.length) % options.length;
    const nextPair: [number, number] = [...pair];
    nextPair[side] = options[nextPosition];
    setPair(nextPair);
    setSplit(50);
  };

  const swapFrames = () => {
    setPair([pair[1], pair[0]]);
    setSplit(50);
  };

  const updateSplitFromClientX = useCallback((clientX: number) => {
    const el = compareRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    setSplit(clampSplit(((clientX - rect.left) / rect.width) * 100));
  }, []);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    updateSplitFromClientX(event.clientX);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    updateSplitFromClientX(event.clientX);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      setSplit((value) => clampSplit(value - 5));
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      setSplit((value) => clampSplit(value + 5));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setSplit(5);
    } else if (event.key === 'End') {
      event.preventDefault();
      setSplit(95);
    }
  }

  return (
    <main className="min-h-screen">
      <section className="border-b border-line px-4 py-12 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-[1600px]">
          <p className="mb-4 flex items-center gap-2 text-[11px] uppercase tracking-[.2em] text-accent sm:mb-5 sm:text-xs sm:tracking-[.22em]"><Beaker size={15} /> Controlled comparisons</p>
          <h1 className="max-w-4xl font-display text-[clamp(2.5rem,12vw,4.5rem)] leading-[.94] tracking-[-.035em]">Change one thing.<br /><em className="font-normal text-muted">See everything.</em></h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:mt-7 sm:text-lg">Each lab holds the scene steady and changes one visual instruction, making subtle prompt concepts easier to see.</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1600px] lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="sticky top-16 z-20 border-b border-line bg-ink/95 p-4 backdrop-blur lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto lg:border-b-0 lg:border-r lg:bg-ink lg:p-6">
          <label className="block lg:hidden">
            <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[.2em] text-muted">Choose a visual lab</span>
            <select value={active} onChange={(event) => chooseLab(event.target.value)} className="h-12 w-full rounded-lg border border-line bg-panel px-4 text-sm font-medium text-bone outline-none focus:border-accent">
              {groups.map(([id, entry], index) => <option key={id} value={id}>{String(index + 1).padStart(2, '0')} · {entry.title}</option>)}
            </select>
          </label>
          <p className="mb-3 hidden px-3 text-[10px] font-semibold uppercase tracking-[.2em] text-muted lg:block">Choose a lab</p>
          <nav className="hidden lg:block" aria-label="Concept labs">
            {groups.map(([id, entry], index) => <button key={id} onClick={() => chooseLab(id)} className={`mb-1 flex w-full items-center justify-between gap-4 rounded-lg px-3 py-3 text-left text-sm transition ${active === id ? 'bg-bone text-ink' : 'text-muted hover:bg-panel hover:text-bone'}`}><span><small className="mr-2 opacity-60">{String(index + 1).padStart(2, '0')}</small>{entry.title}</span>{active === id && <ArrowRight size={15} />}</button>)}
          </nav>
        </aside>

        <section className="min-w-0 overflow-hidden px-4 py-8 sm:px-6 sm:py-10 md:px-8 lg:p-12">
          <p className="text-xs uppercase tracking-[.2em] text-accent">Lab {String(groups.findIndex(([id]) => id === active) + 1).padStart(2, '0')}</p>
          <h2 className="mt-3 font-display text-3xl leading-tight sm:text-5xl">{meta.title}</h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:mt-5 sm:text-base">{meta.lesson}</p>
          <div className="mt-5 flex w-full items-start gap-3 rounded-lg border border-line bg-panel px-4 py-3 text-xs leading-relaxed text-muted"><Info size={16} className="mt-0.5 shrink-0 text-acid" /><span><strong className="text-bone">Held constant:</strong> {meta.constant}. Camera terms are model-interpreted cues, not measured optics.</span></div>

          {items.length >= 2 && leftItem && rightItem && (
            <div className="mx-auto mt-7 w-full sm:mt-10" style={{ maxWidth: `${680 * (leftItem.image.width / leftItem.image.height)}px` }}>
              <div className="grid grid-cols-2 overflow-hidden rounded-t-xl border border-line bg-panel">
                <div className="col-span-2 flex items-center justify-between border-b border-line px-3 py-2 sm:px-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-muted">Comparison pair</p>
                  <button onClick={swapFrames} className="flex items-center gap-2 rounded-full px-3 py-1.5 text-xs text-muted transition hover:bg-ink hover:text-bone" aria-label="Swap comparison frames"><ArrowLeftRight size={14} /> Swap</button>
                </div>
                {([leftItem, rightItem] as const).map((entry, sideIndex) => (
                  <div key={`${entry.id}-${sideIndex}`} className={`min-w-0 px-3 py-3 sm:px-4 sm:py-4 ${sideIndex === 1 ? 'border-l border-line' : ''}`}>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-bone text-[10px] font-bold text-ink">{sideIndex === 0 ? 'A' : 'B'}</span>
                      <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-bone">{entry.title}</p><p className="mt-0.5 truncate text-[10px] text-muted sm:text-xs">{entry.description.split('.')[0]}</p></div>
                      {items.length > 2 && <div className="flex shrink-0"><button onClick={() => cycleFrame(sideIndex as 0 | 1, -1)} className="grid size-8 place-items-center rounded-full text-muted transition hover:bg-ink hover:text-bone" aria-label={`Previous option for frame ${sideIndex === 0 ? 'A' : 'B'}`}><ChevronLeft size={16} /></button><button onClick={() => cycleFrame(sideIndex as 0 | 1, 1)} className="grid size-8 place-items-center rounded-full text-muted transition hover:bg-ink hover:text-bone" aria-label={`Next option for frame ${sideIndex === 0 ? 'A' : 'B'}`}><ChevronRight size={16} /></button></div>}
                    </div>
                  </div>
                ))}
              </div>
              <div
                ref={compareRef}
                className="relative max-h-[680px] cursor-ew-resize touch-none select-none overflow-hidden rounded-b-xl border border-t-0 border-line bg-panel"
                style={{ aspectRatio: `${leftItem.image.width}/${leftItem.image.height}` }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
              >
                <img src={imageUrl(rightItem.image.src)} alt={rightItem.image.alt} className="pointer-events-none absolute inset-0 size-full object-cover" draggable={false} />
                <img src={imageUrl(leftItem.image.src)} alt={leftItem.image.alt} className="pointer-events-none absolute inset-0 size-full object-cover" draggable={false} style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }} />
                <div className="pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_0_1px_rgba(0,0,0,.25)]" style={{ left: `${split}%` }} />
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label="Comparison split position"
                  aria-valuemin={5}
                  aria-valuemax={95}
                  aria-valuenow={Math.round(split)}
                  aria-orientation="horizontal"
                  onKeyDown={handleKeyDown}
                  className="absolute top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/80 bg-black/60 text-xs text-white shadow-lg outline-none backdrop-blur focus-visible:ring-2 focus-visible:ring-accent"
                  style={{ left: `${split}%` }}
                >
                  ↔
                </div>
              </div>
            </div>
          )}

          <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 xl:mt-10 xl:grid-cols-3">
            {items.map((item, index) => <article key={item.id} className={`w-[84vw] max-w-[360px] shrink-0 snap-center overflow-hidden rounded-sm border bg-panel transition sm:w-auto sm:max-w-none ${pair.includes(index) ? 'border-accent/60' : 'border-line'}`}><div className="relative"><img src={imageUrl(item.image.src)} alt={item.image.alt} className="aspect-[4/3] w-full object-cover" />{pair.includes(index) && <span className="absolute left-3 top-3 grid size-7 place-items-center rounded-full bg-bone text-[10px] font-bold text-ink">{pair[0] === index ? 'A' : 'B'}</span>}</div><div className="p-4 sm:p-5"><p className="text-[10px] uppercase tracking-[.18em] text-accent">{pair[0] === index ? 'Frame A' : pair[1] === index ? 'Frame B' : `Variant ${index + 1}`}</p><h3 className="mt-2 font-display text-xl">{item.title}</h3><p className="mt-2 text-xs leading-relaxed text-muted">{item.description}</p><dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-xs"><div className="min-w-0"><dt className="text-muted">Lens</dt><dd className="truncate">{item.photography.focalLength}</dd></div><div className="min-w-0"><dt className="text-muted">Aperture</dt><dd className="truncate">{item.photography.aperture}</dd></div><div className="min-w-0"><dt className="text-muted">Angle</dt><dd className="truncate">{item.photography.cameraAngle}</dd></div><div className="min-w-0"><dt className="text-muted">Guidance</dt><dd>{item.generation.guidance}</dd></div></dl></div></article>)}
          </div>
          <div className="mt-10 border-l-2 border-accent pl-5"><p className="text-xs uppercase tracking-[.18em] text-muted">Look closely</p><p className="mt-2 max-w-2xl font-display text-xl leading-relaxed">{items[0]?.observations[0]}</p></div>
        </section>
      </div>
    </main>
  );
}
