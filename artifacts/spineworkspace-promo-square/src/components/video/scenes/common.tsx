import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export const C = { ink: '#08092E', blue: '#0665FF', cyan: '#009FDF', ice: '#F6FAFF', surf: '#EDF5FF', border: '#D6E4F7', ok: '#087A64', warn: '#A65C00', muted: '#5A6688' };
export const ease = [0.16, 1, 0.3, 1] as const;

export function Rise({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: React.CSSProperties }) {
  return (
    <span style={{ display: 'block', overflow: 'hidden', paddingBottom: '0.08em', ...style }}>
      <motion.span style={{ display: 'block' }} initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.9, ease, delay }}>
        {children}
      </motion.span>
    </span>
  );
}

export function Eyebrow({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.div className="mono" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay, duration: 0.6, ease }}
      style={{ fontSize: "2.4vmin", color: C.blue, fontWeight: 600, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.8vmin' }}>
      <span style={{ width: "5vmin", height: 3, background: C.cyan }} />{children}
    </motion.div>
  );
}

export const sceneExit = { opacity: 0, scale: 1.06, transition: { duration: 0.55, ease } };
export const Shell = ({ children }: { children: ReactNode }) => (
  <motion.div className="absolute inset-0" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={sceneExit} transition={{ duration: 0.7, ease }}>
    {children}
  </motion.div>
);
