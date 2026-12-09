import { motion } from 'framer-motion';
import { C, Eyebrow, Rise, Shell, ease } from './common';

const STATES = ['Requested', 'Approved', 'Attempted', 'Accepted', 'Verified'];
const X = [14, 32, 50, 68, 86];

export function RuntimeScene() {
  return (
    <Shell>
      <div className="absolute text-center" style={{ left: '8%', right: '8%', top: '12%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Eyebrow delay={0.1}>Runtime</Eyebrow>
        <div className="disp" style={{ fontSize: '9vmin', fontWeight: 600, lineHeight: 1.02, marginTop: '2.4vmin' }}>
          <Rise delay={0.25}>Runtime governs</Rise><Rise delay={0.45} style={{ color: C.blue }}>every step.</Rise>
        </div>
      </div>
      <div className="absolute" style={{ left: '14%', right: '14%', top: '58%', height: 5, marginTop: -2, background: C.border }}>
        <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.8, duration: 3.2, ease: 'linear' }}
          style={{ width: '100%', height: '100%', background: C.cyan, transformOrigin: 'left' }} />
      </div>
      {STATES.map((s, i) => (
        <div key={s} className="absolute flex flex-col items-center" style={{ left: `${X[i]}%`, top: '58%', transform: 'translate(-50%, -5.5vmin)', gap: '2.4vmin' }}>
          <motion.div initial={{ background: '#fff', scale: 0.8 }} animate={{ background: i === 4 ? C.ok : C.blue, scale: 1 }} transition={{ delay: 0.8 + i * 0.75, duration: 0.4, ease }}
            style={{ width: '11vmin', height: '11vmin', borderRadius: '50%', border: `4px solid ${i === 4 ? C.ok : C.blue}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '4.6vmin', fontWeight: 700 }}>
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 + i * 0.75 }}>✓</motion.span>
          </motion.div>
          <motion.div className="mono" initial={{ opacity: 0.3, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 + i * 0.75 }}
            style={{ fontSize: '2.4vmin', fontWeight: 600, color: i === 4 ? C.ok : C.ink }}>{s.toUpperCase()}</motion.div>
        </div>
      ))}
      <motion.p className="text-center" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 4 }}
        style={{ position: 'absolute', left: '12%', right: '12%', top: '80%', fontSize: '3vmin', lineHeight: 1.35, color: C.muted }}>
        AI never exceeds the authority of the people and sources it works for.
      </motion.p>
    </Shell>
  );
}
