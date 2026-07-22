import { ArrowUpRight, Heart } from 'lucide-react';
import { comparisonMeta } from '@/content/gallery';
import { imageUrl } from '@/lib/gallery';
import type { GalleryItem } from '@/types/gallery';

interface GalleryCardProps {
  item: GalleryItem;
  favorite: boolean;
  onOpen: (item: GalleryItem) => void;
  onFavorite: (id: string) => void;
}

export function GalleryCard({ item, favorite, onOpen, onFavorite }: GalleryCardProps) {
  return (
    <article className="group mb-8 break-inside-avoid">
      <div className="relative overflow-hidden bg-panel">
        <button onClick={() => onOpen(item)} className="block w-full text-left" aria-label={`Open ${item.title} study`}>
          <img src={imageUrl(item.image.src)} width={item.image.width} height={item.image.height} alt={item.image.alt} loading="lazy" className="h-auto w-full transition duration-700 ease-out group-hover:scale-[1.025] group-hover:opacity-90" />
        </button>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/80 to-transparent p-4 pt-16 opacity-100 transition md:opacity-0 md:group-hover:opacity-100">
          <span className="text-xs font-medium uppercase tracking-[.18em] text-white/80">View prompt anatomy</span>
          <ArrowUpRight className="text-white" size={19} />
        </div>
        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[10px] font-semibold uppercase tracking-[.14em] text-white backdrop-blur">{item.tags.includes('text generation') ? 'Text fidelity' : item.category}</span>
        <button onClick={() => onFavorite(item.id)} aria-label={favorite ? `Remove ${item.title} from favorites` : `Add ${item.title} to favorites`} aria-pressed={favorite} className="absolute right-3 top-3 grid size-9 place-items-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur transition hover:scale-105">
          <Heart size={17} fill={favorite ? 'currentColor' : 'none'} />
        </button>
      </div>
      <button onClick={() => onOpen(item)} className="w-full pt-4 text-left">
        <div className="mb-2 flex items-start justify-between gap-4">
          <h3 className="font-display text-xl leading-tight text-bone">{item.title}</h3>
          <span className="mt-1 shrink-0 text-xs uppercase tracking-wider text-muted">{item.generation.aspectRatio}</span>
        </div>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[.14em] text-accent">{comparisonMeta[item.comparisonGroup]?.title}</p>
        <div className="flex flex-wrap gap-2 text-xs text-muted">
          <span>{item.style[0]}</span><span aria-hidden="true">·</span><span>{item.photography.focalLength}</span><span aria-hidden="true">·</span><span>{item.photography.lighting[0]}</span>
        </div>
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">{item.description.split('.')[0]}</p>
      </button>
    </article>
  );
}
