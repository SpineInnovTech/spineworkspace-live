import { motion } from 'framer-motion';
import { C, Rise, Shell, ease } from './common';

const TOOLS = [
  { n: 'CRM', x: 22, y: 10, r: -6 }, { n: 'Support desk', x: 74, y: 15, r: 5 }, { n: 'Email threads', x: 30, y: 24, r: 4 },
  { n: 'Finance ledger', x: 72, y: 76, r: -4 }, { n: 'Contracts', x: 24, y: 82, r: 7 }, { n: 'Shared docs', x: 62, y: 89, r: -3 },
];

export function OpenScene() {
  return (
    <Shell>
      {TOOLS.map((t, i) => (
        <motion.div key={t.n} className="card mono absolute"
          initial={{ opacity: 0, x: '-50%', y: '-50%', left: '50%', top: '50%', scale: 0.5 }}
          animate={{ opacity: [0, 1, 1, 0.4], left: `${t.x}%`, top: `${t.y}%`, scale: 1, rotate: t.r }}
          transition={{ duration: 4.6, times: [0, 0.15, 0.6, 1], delay: i * 0.08, ease }}
          style={{ padding: '2.4vw 3.6vw', fontSize: '3.6vw', color: C.ink, whiteSpace: 'nowrap', display: 'flex', gap: '2vw', alignItems: 'center' }}>
          <span style={{ width: '2vw', height: '2vw', borderRadius: 99, background: i % 2 ? C.warn : '#C32C43' }} />{t.n}
        </motion.div>
      ))}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ padding: '0 7vw' }}>
        <motion.div className="mono" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 2.2, times: [0, 0.2, 0.8, 1] }}
          style={{ position: 'absolute', fontSize: '4vw', color: C.muted }}>context, scattered across tools</motion.div>
        <div className="disp" style={{ fontSize: '13vw', fontWeight: 600, lineHeight: 1, color: C.ink }}>
          <Rise delay={1.6}>Humans</Rise><Rise delay={1.75}>govern the</Rise><Rise delay={1.9}>business.</Rise>
          <Rise delay={2.8} style={{ color: C.blue, marginTop: '3vw' }}>AI helps</Rise><Rise delay={2.95} style={{ color: C.blue }}>the work.</Rise>
        </div>
      </div>
    </Shell>
  );
}
