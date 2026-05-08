import { create } from 'zustand';

const useThemeStore = create((set) => ({
  dark: localStorage.getItem('darkMode') === 'true',
  toggle: () => set((state) => {
    const next = !state.dark;
    localStorage.setItem('darkMode', next);
    return { dark: next };
  }),
}));

export default useThemeStore;
