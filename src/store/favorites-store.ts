import { create } from 'zustand';

interface FavoritesState {
  /** Set of agent IDs the user has favorited (optimistic UI) */
  favoritedIds: Set<string>;
  toggle: (agentId: string) => void;
  setFavorited: (agentIds: string[]) => void;
}

export const useFavoritesStore = create<FavoritesState>((set) => ({
  favoritedIds: new Set(),
  toggle: (agentId) =>
    set((state) => {
      const next = new Set(state.favoritedIds);
      if (next.has(agentId)) next.delete(agentId);
      else next.add(agentId);
      return { favoritedIds: next };
    }),
  setFavorited: (agentIds) =>
    set({ favoritedIds: new Set(agentIds) }),
}));
