import { useLocalStorage } from '@/hooks/useLocalStorage';

export function useFavorites() {
  const [favorites, setFavorites] = useLocalStorage<string[]>('promptframe:favorites', []);
  const toggleFavorite = (id: string) => {
    setFavorites((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]));
  };
  return { favorites, toggleFavorite };
}
