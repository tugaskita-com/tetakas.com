import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'OUTLET_OWNER' | 'CASHIER';
  outletId: string;
}

interface Shift {
  id: string;
  userId: string;
  userName: string;
  startTime: Date;
  openingBalance: number;
  status: 'ACTIVE' | 'ENDED';
}

interface AppState {
  // User
  user: User | null;
  setUser: (user: User | null) => void;

  // Shift
  activeShift: Shift | null;
  setActiveShift: (shift: Shift | null) => void;

  // Online status
  isOnline: boolean;
  setIsOnline: (status: boolean) => void;

  // Pending sync count
  pendingSyncCount: number;
  setPendingSyncCount: (count: number) => void;

  // Reset all state (for logout)
  reset: () => void;
}

const initialState = {
  user: null,
  activeShift: null,
  isOnline: true,
  pendingSyncCount: 0,
};

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialState,

      setUser: (user) => set({ user }),

      setActiveShift: (shift) => set({ activeShift: shift }),

      setIsOnline: (status) => set({ isOnline: status }),

      setPendingSyncCount: (count) => set({ pendingSyncCount: count }),

      reset: () => set(initialState),
    }),
    {
      name: 'tetakas-storage',
      partialize: (state) => ({
        // Only persist activeShift (user comes from session)
        activeShift: state.activeShift,
      }),
    }
  )
);
