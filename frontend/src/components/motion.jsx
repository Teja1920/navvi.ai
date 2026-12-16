import { motion } from 'framer-motion';

/** Shared motion presets. MotionConfig reducedMotion="user" (main.jsx) turns transforms off for users who ask for less motion. */
export const ease = [0.22, 1, 0.36, 1];

export function PageTransition({ children, className = 'min-h-full' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease }}
    >
      {children}
    </motion.div>
  );
}

const containerVariants = (stagger, delay) => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

export const itemVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease } },
};

/** Staggers its <StaggerItem> children in. Use inView for sections below the fold. */
export function Stagger({ children, className, stagger = 0.06, delay = 0, inView = false, as = 'div' }) {
  const Comp = motion[as];
  const trigger = inView
    ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, amount: 0.2 } }
    : { initial: 'hidden', animate: 'show' };
  return <Comp className={className} variants={containerVariants(stagger, delay)} {...trigger}>{children}</Comp>;
}

export function StaggerItem({ children, className, as = 'div', ...rest }) {
  const Comp = motion[as];
  return <Comp className={className} variants={itemVariants} {...rest}>{children}</Comp>;
}

export function FadeIn({ children, className, delay = 0, y = 16, inView = false }) {
  const trigger = inView
    ? { whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 } }
    : { animate: { opacity: 1, y: 0 } };
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} {...trigger} transition={{ duration: 0.5, delay, ease }}>
      {children}
    </motion.div>
  );
}

/** Soft, slowly drifting gradient blobs for hero / auth backgrounds. */
export function AnimatedBackdrop({ dark = false }) {
  const blobs = dark
    ? ['bg-mint-400/25', 'bg-emerald-300/15', 'bg-teal-400/20']
    : ['bg-mint-300/40', 'bg-emerald-200/40', 'bg-teal-200/30'];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className={`blob blob-a ${blobs[0]}`} />
      <div className={`blob blob-b ${blobs[1]}`} />
      <div className={`blob blob-c ${blobs[2]}`} />
      <div className={`absolute inset-0 ${dark ? 'grid-fade-dark' : 'grid-fade'}`} />
    </div>
  );
}
