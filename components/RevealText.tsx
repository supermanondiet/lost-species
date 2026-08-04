'use client';
import { motion } from 'framer-motion';
import { ease } from '@/animations/easings';
import { splitWords } from '@/lib/utils';

// Word-stagger entrance: each word translates up + fades in behind a clip mask.
export function RevealText({
  text,
  as = 'p',
  className = '',
  delay = 0,
  stagger = 0.045,
}: {
  text: string;
  as?: 'h1' | 'h2' | 'p' | 'span';
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const words = splitWords(text);
  const map = { h1: motion.h1, h2: motion.h2, p: motion.p, span: motion.span };
  const Tag = map[as];

  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-10%' }}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
      variants={{ hidden: {}, show: {} }}
    >
      {words.map((w, i) =>
        w.trim() === '' ? (
          <span key={i}> </span>
        ) : (
          <span key={i} className="inline-block overflow-hidden align-bottom">
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: '110%', opacity: 0 },
                show: { y: '0%', opacity: 1, transition: { duration: 0.8, ease: ease.expoOut } },
              }}
            >
              {w}
            </motion.span>
          </span>
        )
      )}
    </Tag>
  );
}
