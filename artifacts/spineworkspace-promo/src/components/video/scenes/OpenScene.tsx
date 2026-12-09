import { motion } from 'framer-motion';
import { C, Rise, Shell, ease } from './common';

const TOOLS = [
  { n: 'CRM', x: 8, y: 16, r: -6 }, { n: 'Support desk', x: 70, y: 12, r: 5 }, { n: 'Finance ledger', x: 76, y: 70, r: -4 },
  { n: 'Contracts', x: 6, y: 72, r: 7 }, { n: 'Shared docs', x: 44, y: 82, r: -3 }, { n: 'Email threads', x: 40, y: 6, r: 4 },
];

export function OpenScene() {
  return (
    <Shell>
      {TOOLS.map((t, i) => (
        <motion.div key={t.n} className="card mono absolute"
          initial={{ opacity: 0, x: '-50%', y: '-50%', left: '50%', top: '50%', scale: 0.5 }}
          animate={{ opacity: [0, 1, 1, 0.35], left: `${t.x + 8}%`, top: `${t.y + 6}%`, scale: 1, rotate: t.r }}
          transition={{ duration: 4.6, times: [0, 0.15, 0.6, 1], delay: i * 0.08, ease }}
          style={{ padding: '1vw 1.6vw', fontSize: '1.3vw', color: C.ink, whiteSpace: 'nowrap', display: 'flex', gap: '0.8vw', alignItems: 'center' }}>
          <span style={{ width: '0.7vw', height: '0.7vw', borderRadius: 99, background: i % 2 ? C.warn : '#C32C43' }} />{t.n}
        </motion.div>
      ))}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <motion.div className="mono" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 1.55, times: [0, 0.18, 0.72, 1] }}
          style={{ position: 'absolute', fontSize: '1.6vw', color: C.muted }}>context, scattered across tools</motion.div>
        <div className="disp" style={{ fontSize: '6.4vw', fontWeight: 600, lineHeight: 1.02, color: C.ink }}>
          <Rise delay={1.6}>Humans govern the business.</Rise>
          <Rise delay={2.8} style={{ color: C.blue }}>AI helps the work.</Rise>
        </div>
      </div>
    </Shell>
  );
}
