'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { useExperience } from '@/lib/store';
import { ease } from '@/animations/easings';

// When the countdown hits zero the site "ends": everything washes to black,
// a final line settles, and exploration stops. Quiet, not alarmist.
export function EndSequence() {
  const ended = useExperience((s) => s.ended);
  return (
    <AnimatePresence>
      {ended && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2.4, ease: ease.quartInOut }}
          className="fixed inset-0 z-[300] flex flex-col items-center justify-center bg-ink px-6 text-center"
        >
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.6, duration: 1.4, ease: ease.expoOut }}
            className="font-serif text-2xl text-cream md:text-4xl"
          >
            Time ran out.
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ delay: 2.6, duration: 1.6 }}
            className="mt-6 max-w-sm font-sans text-sm leading-relaxed text-cream/60"
          >
            For the species that remain, it has not. Some can still be protected.
          </motion.p>
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3.6, duration: 1 }}
            onClick={() => window.location.reload()}
            onMouseEnter={() => useExperience.getState().setCursor('hover')}
            onMouseLeave={() => useExperience.getState().setCursor('default')}
            className="mt-12 border border-cream/40 px-8 py-3 font-mono text-[10px] uppercase tracking-[0.3em] text-cream/80 transition-colors hover:bg-cream hover:text-ink"
          >
            Remember again
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
