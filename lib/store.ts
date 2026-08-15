import { create } from 'zustand';

export type CursorVariant = 'default' | 'hover' | 'view' | 'drag';

// Where the clicked card was on screen, so the detail view can open FROM it rather than
// just fading in. InfiniteGallery's openAt() already measures this to do its hit-testing;
// this is that measurement being kept instead of discarded. Null when a species is opened
// without a card to fly from (keyboard, species-to-species walk).
export interface OriginRect {
  cx: number;   // card centre, viewport coords
  cy: number;
  w: number;    // card width, the scale factor is w / plateWidth
}

interface ExperienceState {
  loaded: boolean;            // assets decoded + min-time elapsed
  entered: boolean;          // user clicked "Enter"
  enteredAt: number;         // Date.now() of the click, gates input during the reveal
  ended: boolean;            // countdown reached zero
  cursorVariant: CursorVariant;
  cursorLabel: string;
  activeSpecies: string | null;
  activeOrigin: OriginRect | null;
  audioOn: boolean;          // master sound toggle (ambient + per-species)
  setLoaded: (v: boolean) => void;
  setEntered: (v: boolean) => void;
  setEnded: (v: boolean) => void;
  setCursor: (v: CursorVariant, label?: string) => void;
  setActiveSpecies: (id: string | null, origin?: OriginRect | null) => void;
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
  activeOrigin: null,
  audioOn: false,
  setLoaded: (v) => set({ loaded: v }),
  setEntered: (v) => set({ entered: v, enteredAt: v ? Date.now() : 0 }),
  setEnded: (v) => set({ ended: v }),
  setCursor: (v, label = '') => set({ cursorVariant: v, cursorLabel: label }),
  setActiveSpecies: (id, origin = null) => set({ activeSpecies: id, activeOrigin: origin }),
  toggleAudio: () => set((s) => ({ audioOn: !s.audioOn })),
}));
