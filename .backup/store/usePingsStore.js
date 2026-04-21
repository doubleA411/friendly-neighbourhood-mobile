import { create } from 'zustand';

const usePingsStore = create((set, get) => ({
  pings: [],

  setPings: (pings) => set({ pings }),

  // Prepend new ping from socket, avoid duplicates
  addPing: (ping) => {
    const exists = get().pings.find((p) => p.id === ping.id);
    if (!exists) set((state) => ({ pings: [ping, ...state.pings] }));
  },

  updatePingStatus: (pingId, status) =>
    set((state) => ({
      pings: state.pings.map((p) =>
        p.id === pingId ? { ...p, status } : p
      ),
    })),

  removePing: (pingId) =>
    set((state) => ({ pings: state.pings.filter((p) => p.id !== pingId) })),
}));

export default usePingsStore;
