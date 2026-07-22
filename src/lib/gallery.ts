import type { GalleryFilters, GalleryItem } from '@/types/gallery';

export const emptyFilters: GalleryFilters = {
  query: '',
  category: '',
  style: '',
  shotType: '',
  focalLength: '',
  lighting: '',
  temperature: '',
};

export function filterGallery(items: GalleryItem[], filters: GalleryFilters): GalleryItem[] {
  const query = filters.query.trim().toLowerCase();
  return items.filter((item) => {
    const haystack = [item.title, item.description, item.prompt, item.category, ...item.style, ...item.tags].join(' ').toLowerCase();
    return (
      (!query || haystack.includes(query)) &&
      (!filters.category || item.category === filters.category) &&
      (!filters.style || item.style.includes(filters.style)) &&
      (!filters.shotType || item.photography.shotType === filters.shotType) &&
      (!filters.focalLength || item.photography.focalLength === filters.focalLength) &&
      (!filters.lighting || item.photography.lighting.includes(filters.lighting)) &&
      (!filters.temperature || item.photography.colorTemperature.startsWith(filters.temperature))
    );
  });
}

export function uniqueValues(items: GalleryItem[], selector: (item: GalleryItem) => string | string[]): string[] {
  return [...new Set(items.flatMap((item) => selector(item)))].sort();
}

export function imageUrl(src: string): string {
  return `${import.meta.env.BASE_URL}${src}`;
}
