// Easing vocabulary; CSS cubic-beziers for Framer Motion.
export const ease = {
  expoOut: [0.16, 1, 0.3, 1] as const,      // entrances, card open
  quartInOut: [0.76, 0, 0.24, 1] as const,  // fades / transitions
  veil: [0.87, 0, 0.13, 1] as const,        // the preloader panels parting, slow, held, then swift
  // Page-to-page moves. Measured: expoOut puts ~89% of the travel into the first third of
  // its duration, so a "1s" slide is visually finished in ~350ms and then settles
  // invisibly; which is why lengthening the duration never made it feel slower. This
  // spreads the movement across the whole run so the middle of the move is actually seen.
  // First control point pulled back from 0.5 to 0.38. At these longer durations a 0.5
  // start meant well over half a second where the page had barely moved, which reads as
  // the click not registering. This keeps the movement spread out but lets it begin.
  page: [0.38, 0, 0.18, 1] as const,
};
