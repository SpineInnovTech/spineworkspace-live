import { motion } from 'framer-motion';
import { C, Eyebrow, Rise, Shell, ease } from './common';

const STATES = ['Requested', 'Approved', 'Attempted', 'Accepted', 'Verified'];

export function RuntimeScene() {
  return (
    <Shell>
      <div className="absolute" style={{ left: '6%', top: '14%' }}>
        <Eyebrow delay={0.1}>Runtime</Eyebrow>
        <div className="disp" style={{ fontSize: '4.6vw', fontWeight: 600, lineHeight: 1.05, marginTop: '1.4vw' }}>
          <Rise delay={0.25}>Runtime governs</Rise><Rise delay={0.45} style={{ color: C.blue }}>every step.</Rise>
        </div>
      </div>
      <div className="absolute" style={{ left: '6%', right: '6%', top: '62%', height: 4, background: C.border }}>
        <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.8, duration: 3.2, ease: 'linear' }}
          style={{ height: '100%', background: C.cyan, transformOrigin: 'left' }} />
      </div>
      {STATES.map((s, i) => (
        <div key={s} className="absolute flex flex-col items-center" style={{ left: `${6 + i * 22}%`, top: '62%', transform: 'translate(-50%, -2.2vw)', marginLeft: i === 0 ? '2.2vw' : i === 4 ? '-2.2vw' : 0 }}>
          <motion.div initial={{ background: '#fff', scale: 0.8 }} animate={{ background: i === 4 ? C.ok : C.blue, scale: 1 }} transition={{ delay: 0.8 + i * 0.75, duration: 0.4, ease }}
            style={{ width: '4.4vw', height: '4.4vw', borderRadius: '50%', border: `3px solid ${i === 4 ? C.ok : C.blue}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.6vw', fontWeight: 700 }}>
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 + i * 0.75 }}>✓</motion.span>
          </motion.div>
          <motion.div className="mono" initial={{ opacity: 0.35 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 + i * 0.75 }}
            style={{ fontSize: '1.3vw', marginTop: '1.2vw', fontWeight: 600 }}>{s.toUpperCase()}</motion.div>
        </div>
      ))}
      <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 4 }}
        style={{ position: 'absolute', left: '6%', top: '80%', fontSize: '1.6vw', color: C.muted }}>
        AI never exceeds the authority of the people and sources it works for.
      </motion.p>
    </Shell>
  );
}
