import { create } from 'zustand'

export type Theme = 'dark' | 'light'
type Preferences = {
  theme: Theme
  compact: boolean
  changeTheme: (theme: Theme) => void
  toggleSidebar: () => void
}

export const usePreferences = create<Preferences>((set) => ({
  theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  compact: false,
  changeTheme: (theme) => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('lovelyai.theme', theme)
    } catch {
      /* Keep the theme for this session. */
    }
    set({ theme })
  },
  toggleSidebar: () => set((state) => ({ compact: !state.compact })),
}))
