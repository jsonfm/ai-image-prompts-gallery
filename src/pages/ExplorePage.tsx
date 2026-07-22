import { ArrowDown, Images, Sparkles } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { FilterBar } from '@/components/FilterBar';
import { GalleryCard } from '@/components/GalleryCard';
import { StudyDetail } from '@/components/StudyDetail';
import { comparisonMeta, galleryItems } from '@/content/gallery';
import { useFavorites } from '@/hooks/useFavorites';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { emptyFilters, filterGallery, imageUrl } from '@/lib/gallery';
import type { GalleryFilters, GalleryItem } from '@/types/gallery';

type Sort = 'featured' | 'newest' | 'title' | 'lens';

const lensValue = (value: string) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : Number.POSITIVE_INFINITY;
};

const discoveryPaths: Array<{ label: string; filters: Partial<GalleryFilters> }> = [
  { label: 'Text & typography', filters: { query: 'text generation' } },
  { label: 'Moon & stars', filters: { query: 'moon' } },
  { label: 'Cinematic worlds', filters: { query: 'film still' } },
  { label: 'Motion & blur', filters: { query: 'blur' } },
  { label: 'Love & joy', filters: { query: 'joy' } },
  { label: 'Wildlife', filters: { category: 'wildlife' } },
  { label: 'Surreal ideas', filters: { query: 'impossible' } },
];

export function ExplorePage() {
  const [filters, setFilters] = useLocalStorage<GalleryFilters>('promptframe:filters', emptyFilters);
  const [sort, setSort] = useState<Sort>('featured');
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const { favorites, toggleFavorite } = useFavorites();
  const closeDetail = useCallback(() => setSelected(null), []);

  const items = useMemo(() => {
    const result = filterGallery(galleryItems, filters);
    return [...result].sort((a, b) => {
      if (sort === 'newest') return b.createdAt.localeCompare(a.createdAt);
      if (sort === 'title') return a.title.localeCompare(b.title);
      if (sort === 'lens') return lensValue(a.photography.focalLength) - lensValue(b.photography.focalLength);
      return Number(b.featured) - Number(a.featured);
    });
  }, [filters, sort]);

  return (
    <main>
      <section className="relative overflow-hidden border-b border-line">
        <div className="mx-auto grid max-w-[1600px] gap-9 px-4 py-12 sm:gap-12 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:px-10 lg:py-28">
          <div className="relative z-10 max-w-3xl">
            <p className="mb-5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[.2em] text-accent sm:mb-7 sm:text-xs sm:tracking-[.22em]"><Sparkles size={15} /> Visual AI prompt lab</p>
            <h1 className="font-display text-[clamp(3.2rem,7.5vw,7.5rem)] leading-[.86] tracking-[-.055em]">See what your<br /><em className="font-normal text-muted">words</em> can frame.</h1>
            <p className="mt-8 max-w-xl text-base leading-relaxed text-muted sm:text-lg">Explore controlled image studies, take prompts apart, and learn how lens, light, composition, and style language shape generated images.</p>
            <div className="mt-8 flex flex-wrap items-center gap-5 sm:mt-10 sm:gap-6">
              <a href="#gallery" className="flex items-center gap-2 rounded-full bg-bone px-6 py-3 text-sm font-semibold text-ink transition hover:bg-accent">Explore studies <ArrowDown size={16} /></a>
              <div className="flex gap-5 text-xs text-muted"><span><strong className="block text-lg text-bone">{galleryItems.length}</strong>image studies</span><span><strong className="block text-lg text-bone">{Object.keys(comparisonMeta).length}</strong>concept labs</span></div>
            </div>
          </div>
          <div className="relative min-h-[310px] xs:min-h-[360px] sm:min-h-[520px]">
            <img src={imageUrl('images/coast-24.svg')} alt="Abstract local demo for wide-angle coastal image study" className="absolute left-0 top-0 w-[72%] border border-line shadow-lift" />
            <img src={imageUrl('images/coast-85.svg')} alt="Abstract local demo for telephoto coastal image study" className="absolute bottom-0 right-0 w-[62%] border-4 border-ink shadow-lift" />
            <span className="absolute bottom-5 left-3 -rotate-90 origin-left text-[10px] uppercase tracking-[.25em] text-muted">24mm ← same scene → 85mm</span>
          </div>
        </div>
      </section>

      <div id="gallery">
        <FilterBar filters={filters} onChange={setFilters} count={items.length} />
        <section className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14" aria-labelledby="gallery-title">
          <div className="mb-6 flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="text-xs uppercase tracking-[.2em] text-muted">Curated studies</p><h2 id="gallery-title" className="mt-2 font-display text-3xl sm:text-4xl">The visual index</h2></div>
            <label className="flex w-full items-center justify-between text-xs text-muted sm:w-auto">Sort <select value={sort} onChange={(event) => setSort(event.target.value as Sort)} className="ml-2 min-w-40 rounded-md border border-line bg-panel px-3 py-2 text-bone"><option value="featured">Featured</option><option value="newest">Newest</option><option value="title">Title</option><option value="lens">Focal length</option></select></label>
          </div>
          <div className="mb-9 rounded-xl border border-line bg-panel p-4 sm:flex sm:items-center sm:gap-5 sm:p-5">
            <div className="mb-3 shrink-0 sm:mb-0"><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-accent">Explore a direction</p><p className="mt-1 text-xs text-muted">Jump into a visual theme</p></div>
            <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
              {discoveryPaths.map((path) => <button key={path.label} onClick={() => setFilters({ ...emptyFilters, ...path.filters })} className="shrink-0 rounded-full border border-line bg-ink px-3.5 py-2 text-xs text-bone transition hover:border-accent hover:text-accent">{path.label}</button>)}
            </div>
          </div>
          {items.length > 0 ? (
            <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4">
              {items.map((item) => <GalleryCard key={item.id} item={item} favorite={favorites.includes(item.id)} onOpen={setSelected} onFavorite={toggleFavorite} />)}
            </div>
          ) : (
            <div className="grid min-h-80 place-items-center border border-dashed border-line text-center"><div><Images className="mx-auto mb-4 text-muted" /><h3 className="font-display text-2xl">No studies in this frame</h3><p className="mt-2 text-sm text-muted">Try clearing a filter or searching for a broader concept.</p><button onClick={() => setFilters(emptyFilters)} className="mt-5 text-sm text-accent underline underline-offset-4">Clear all filters</button></div></div>
          )}
        </section>
      </div>
      {selected && <StudyDetail item={selected} favorite={favorites.includes(selected.id)} onClose={closeDetail} onFavorite={toggleFavorite} onSelect={setSelected} />}
    </main>
  );
}
