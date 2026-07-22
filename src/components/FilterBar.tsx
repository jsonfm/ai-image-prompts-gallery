import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { galleryItems } from '@/content/gallery';
import { uniqueValues } from '@/lib/gallery';
import type { GalleryFilters } from '@/types/gallery';

interface FilterBarProps {
  filters: GalleryFilters;
  onChange: (filters: GalleryFilters) => void;
  count: number;
}

const selects: Array<{ key: keyof GalleryFilters; label: string; values: string[] }> = [
  { key: 'category', label: 'Category', values: uniqueValues(galleryItems, (item) => item.category) },
  { key: 'style', label: 'Style', values: uniqueValues(galleryItems, (item) => item.style) },
  { key: 'shotType', label: 'Shot size', values: uniqueValues(galleryItems, (item) => item.photography.shotType) },
  { key: 'focalLength', label: 'Lens', values: uniqueValues(galleryItems, (item) => item.photography.focalLength) },
  { key: 'lighting', label: 'Light', values: uniqueValues(galleryItems, (item) => item.photography.lighting) },
  { key: 'temperature', label: 'Temperature', values: ['Warm', 'Neutral', 'Cool', 'Mixed'] },
];

export function FilterBar({ filters, onChange, count }: FilterBarProps) {
  const [expanded, setExpanded] = useState(false);
  const activeCount = Object.entries(filters).filter(([key, value]) => key !== 'query' && value).length;
  const activeSelections = selects.filter((select) => filters[select.key]);
  const reset = () => onChange({ query: '', category: '', style: '', shotType: '', focalLength: '', lighting: '', temperature: '' });

  return (
    <section className="sticky top-16 z-30 border-y border-line bg-ink/95 py-3 backdrop-blur" aria-label="Gallery filters">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-0 flex-1 md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={17} aria-hidden="true" />
            <span className="sr-only">Search studies</span>
            <input value={filters.query} onChange={(event) => onChange({ ...filters, query: event.target.value })} placeholder="Search subjects, styles, techniques…" className="h-11 w-full rounded-full border border-line bg-panel pl-10 pr-4 text-sm outline-none transition placeholder:text-muted/70 focus:border-accent" />
          </label>
          <button onClick={() => setExpanded((value) => !value)} className={`flex h-11 items-center gap-2 rounded-full border px-4 text-sm ${expanded || activeCount ? 'border-accent text-bone' : 'border-line text-muted'}`} aria-expanded={expanded}>
            <SlidersHorizontal size={16} /> Filters {activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-accent text-xs text-ink">{activeCount}</span>}
          </button>
          {(activeCount > 0 || filters.query) && <button onClick={reset} className="flex h-11 items-center gap-2 px-3 text-sm text-muted hover:text-bone"><RotateCcw size={15} /> Reset</button>}
          <span className="ml-auto hidden text-sm text-muted sm:block"><strong className="text-bone">{count}</strong> studies</span>
        </div>
        {activeSelections.length > 0 && <div className="flex gap-2 overflow-x-auto pt-3" aria-label="Active filters">{activeSelections.map((select) => <button key={select.key} onClick={() => onChange({ ...filters, [select.key]: '' })} className="flex shrink-0 items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1.5 text-xs text-accent" aria-label={`Remove ${select.label} filter ${filters[select.key]}`}><span>{select.label}: {filters[select.key]}</span><X size={13} /></button>)}</div>}
        {expanded && (
          <div className="grid grid-cols-2 gap-2 pt-3 sm:grid-cols-3 lg:grid-cols-6">
            {selects.map((select) => (
              <label key={select.key} className="text-xs text-muted">
                <span className="mb-1 block pl-1">{select.label}</span>
                <select value={filters[select.key]} onChange={(event) => onChange({ ...filters, [select.key]: event.target.value })} className="h-10 w-full rounded-lg border border-line bg-panel px-3 text-sm text-bone outline-none focus:border-accent">
                  <option value="">All</option>
                  {select.values.map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
