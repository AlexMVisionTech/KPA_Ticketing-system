import { create } from 'zustand';

interface ThemeState {
  darkMode: boolean;
  toggleTheme: () => void;
  setTheme: (dark: boolean) => void;
}

export const useThemeStore = create<ThemeState>((set) => {
  const savedTheme = localStorage.getItem('theme');
  
  // Default to true (dark mode) if not set, matching original app behavior
  const initialDark = savedTheme 
    ? savedTheme === 'dark' 
    : true;

  // Apply to document element initially
  if (initialDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  return {
    darkMode: initialDark,
    toggleTheme: () => set((state) => {
      const nextDark = !state.darkMode;
      localStorage.setItem('theme', nextDark ? 'dark' : 'light');
      if (nextDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return { darkMode: nextDark };
    }),
    setTheme: (dark) => {
      localStorage.setItem('theme', dark ? 'dark' : 'light');
      if (dark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      set({ darkMode: dark });
    }
  };
});
