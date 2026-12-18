'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export function Reveal({ children, delay = 0, y = 28, className }: Props) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const animated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let frame = 0;
    let pending: number | undefined;

    // The hidden start state is part of the server-rendered markup, so a device
    // that never runs the animation would keep the section invisible. Once the
    // section has been on screen for a moment without the observer firing,
    // reveal it by hand.
    const reveal = () => {
      pending = undefined;
      if (animated.current) return;
      el.style.opacity = '1';
      el.style.transform = 'none';
    };

    const evaluate = () => {
      frame = 0;
      if (animated.current) return;
      const rect = el.getBoundingClientRect();
      const onScreen = rect.top < window.innerHeight && rect.bottom > 0;
      if (!onScreen) return;
      if (pending === undefined) pending = window.setTimeout(reveal, 1500);
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(evaluate);
    };

    const timer = window.setInterval(schedule, 1000);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) window.cancelAnimationFrame(frame);
      if (pending !== undefined) window.clearTimeout(pending);
    };
  }, []);

  useEffect(() => {
    // Reduced motion skips the animation entirely, so the element must not keep
    // the opacity the server rendered for the opening state.
    if (reduce && ref.current) {
      ref.current.style.opacity = '1';
      ref.current.style.transform = 'none';
    }
  }, [reduce]);

  return (
    <motion.div
      ref={ref}
      data-reveal=""
      initial={false}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      onViewportEnter={() => {
        animated.current = true;
      }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
