// Easing vocabulary — CSS cubic-beziers for Framer Motion.
export const ease = {
  expoOut: [0.16, 1, 0.3, 1] as const,      // entrances, card open
  quartInOut: [0.76, 0, 0.24, 1] as const,  // fades / transitions
  veil: [0.87, 0, 0.13, 1] as const,        // the preloader panels parting — slow, held, then swift
};
