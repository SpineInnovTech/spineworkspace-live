import { motion } from 'framer-motion';
import { C, Eyebrow, Rise, Shell, ease } from './common';

const STATES = ['Requested', 'Approved', 'Attempted', 'Accepted', 'Verified'];

export function RuntimeScene() {
  return (
    <Shell>
      <div className="absolute" style={{ left: '8%', right: '8%', top: '8%' }}>
        <Eyebrow delay={0.1}>Runtime</Eyebrow>
        <div className="disp" style={{ fontSize: '10.5vw', fontWeight: 600, lineHeight: 1.02, marginTop: '2.5vw' }}>
          <Rise delay={0.25}>Runtime governs</Rise><Rise delay={0.45} style={{ color: C.blue }}>every step.</Rise>
        </div>
      </div>
      <div className="absolute" style={{ left: '18.75%', width: 5, top: '33%', height: '34.4%', background: C.border }}>
        <motion.div initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.8, duration: 3.2, ease: 'linear' }}
          style={{ width: '100%', height: '100%', background: C.cyan, transformOrigin: 'top' }} />
      </div>
      {STATES.map((s, i) => (
        <div key={s} className="absolute flex items-center" style={{ left: '12%', top: `${33 + i * 8.6}%`, transform: 'translateY(-50%)', gap: '5vw' }}>
          <motion.div initial={{ background: '#fff', scale: 0.8 }} animate={{ background: i === 4 ? C.ok : C.blue, scale: 1 }} transition={{ delay: 0.8 + i * 0.75, duration: 0.4, ease }}
            style={{ width: '13.5vw', height: '13.5vw', borderRadius: '50%', border: `4px solid ${i === 4 ? C.ok : C.blue}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '5.4vw', fontWeight: 700 }}>
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 + i * 0.75 }}>✓</motion.span>
          </motion.div>
          <motion.div className="mono" initial={{ opacity: 0.3, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 + i * 0.75 }}
            style={{ fontSize: '5.6vw', fontWeight: 600, color: i === 4 ? C.ok : C.ink }}>{s.toUpperCase()}</motion.div>
        </div>
      ))}
      <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 4 }}
        style={{ position: 'absolute', left: '8%', right: '8%', top: '74.5%', fontSize: '4vw', lineHeight: 1.35, color: C.muted }}>
        AI never exceeds the authority of the people and sources it works for.
      </motion.p>
    </Shell>
  );
}
