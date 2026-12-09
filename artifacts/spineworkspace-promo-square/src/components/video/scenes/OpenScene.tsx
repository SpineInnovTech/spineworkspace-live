import { motion } from 'framer-motion';
import { C, Rise, Shell, ease } from './common';

const TOOLS = [
  { n: 'CRM', x: 20, y: 10, r: -5 }, { n: 'Email threads', x: 50, y: 21, r: 3 }, { n: 'Support desk', x: 78, y: 10, r: 4 },
  { n: 'Contracts', x: 20, y: 76, r: 5 }, { n: 'Finance ledger', x: 50, y: 72, r: -3 }, { n: 'Shared docs', x: 79, y: 76, r: -4 },
];

export function OpenScene() {
  return (
    <Shell>
      {TOOLS.map((t, i) => (
        <motion.div key={t.n} className="card mono absolute"
          initial={{ opacity: 0, x: '-50%', y: '-50%', left: `${t.x}%`, top: `${t.y < 50 ? t.y + 9 : t.y - 9}%`, scale: 0.6, rotate: 0 }}
          animate={{ opacity: [0, 1, 1, 0.35], left: `${t.x}%`, top: `${t.y}%`, scale: 1, rotate: t.r }}
          transition={{ duration: 4.6, times: [0, 0.15, 0.6, 1], delay: 0.45 + i * 0.08, ease }}
          style={{ padding: '1.8vmin 2.8vmin', fontSize: '2.8vmin', color: C.ink, whiteSpace: 'nowrap', display: 'flex', gap: '1.4vmin', alignItems: 'center' }}>
          <span style={{ width: '1.6vmin', height: '1.6vmin', borderRadius: 99, background: i % 2 ? C.warn : '#C32C43' }} />{t.n}
        </motion.div>
      ))}
      <div className="absolute flex flex-col items-center justify-center text-center" style={{ top: 0, left: 0, right: 0, bottom: '14%' }}>
        <motion.div className="mono" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 2.2, delay: 0.35, times: [0, 0.2, 0.8, 1] }}
          style={{ position: 'absolute', fontSize: '3.2vmin', color: C.muted }}>context, scattered across tools</motion.div>
        <div className="disp" style={{ fontSize: '9.6vmin', fontWeight: 600, lineHeight: 1.02, color: C.ink }}>
          <Rise delay={1.6}>Humans govern</Rise><Rise delay={1.75}>the business.</Rise>
          <Rise delay={2.8} style={{ color: C.blue, marginTop: '2vmin' }}>AI helps the work.</Rise>
        </div>
      </div>
    </Shell>
  );
}
