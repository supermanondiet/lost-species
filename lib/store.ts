import { create } from 'zustand';

export type CursorVariant = 'default' | 'hover' | 'view' | 'drag';

interface ExperienceState {
  loaded: boolean;            // assets decoded + min-time elapsed
  entered: boolean;          // user clicked "Enter"
  enteredAt: number;         // Date.now() of the click — gates input during the reveal
  ended: boolean;            // countdown reached zero
  cursorVariant: CursorVariant;
  cursorLabel: string;
  activeSpecies: string | null;
  audioOn: boolean;          // master sound toggle (ambient + per-species)
  setLoaded: (v: boolean) => void;
  setEntered: (v: boolean) => void;
  setEnded: (v: boolean) => void;
  setCursor: (v: CursorVariant, label?: string) => void;
  setActiveSpecies: (id: string | null) => void;
  toggleAudio: () => void;
}

export const useExperience = create<ExperienceState>((set) => ({
  loaded: false,
  entered: false,
  enteredAt: 0,
  ended: false,
  cursorVariant: 'default',
  cursorLabel: '',
  activeSpecies: null,
  audioOn: false,
  setLoaded: (v) => set({ loaded: v }),
  setEntered: (v) => set({ entered: v, enteredAt: v ? Date.now() : 0 }),
  setEnded: (v) => set({ ended: v }),
  setCursor: (v, label = '') => set({ cursorVariant: v, cursorLabel: label }),
  setActiveSpecies: (id) => set({ activeSpecies: id }),
  toggleAudio: () => set((s) => ({ audioOn: !s.audioOn })),
}));
