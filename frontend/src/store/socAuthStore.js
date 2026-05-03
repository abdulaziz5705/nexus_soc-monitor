import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useSocAuthStore = create(
  persist(
    (set) => ({
      socToken: null,
      socUser: null,

      setSocAuth: (socToken, socUser) => set({ socToken, socUser }),

      clearSocAuth: () => set({ socToken: null, socUser: null }),
    }),
    {
      name: 'soc-auth-store',
    }
  )
)