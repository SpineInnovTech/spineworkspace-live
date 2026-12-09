import { motion } from 'framer-motion';
import { C, Eyebrow, Rise, Shell, ease } from './common';

const SRC = ['CRM', 'Support', 'Finance', 'Contracts', 'Documents'];
const CX = [14, 32, 50, 68, 86];

export function SourcesScene() {
  return (
    <Shell>
      <div className="absolute" style={{ left: '8%', right: '8%', top: '7%' }}>
        <Eyebrow delay={0.3}>Connections</Eyebrow>
        <div className="disp" style={{ fontSize: '8.4vmin', fontWeight: 600, lineHeight: 1.02, marginTop: '2.4vmin' }}>
          <Rise delay={0.5}>Your tools stay</Rise><Rise delay={0.7} style={{ color: C.blue }}>the systems of record.</Rise>
        </div>
      </div>
      <svg className="absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: '100%', height: '100%' }}>
        {SRC.map((_, i) => (
          <motion.path key={i} d={`M ${CX[i]} 65 C ${CX[i]} 55, 50 57, 50 45`} fill="none" stroke={C.cyan} strokeWidth={0.4}
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.9 + i * 0.22, duration: 0.9, ease }} />
        ))}
      </svg>
      <motion.div className="absolute flex items-center justify-center" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.8, type: 'spring', stiffness: 180, damping: 14 }}
        style={{ left: '50%', top: '45%', width: '15vmin', height: '15vmin', marginLeft: '-7.5vmin', marginTop: '-7.5vmin', borderRadius: '50%', background: C.blue, color: C.ice, boxShadow: `0 0 0 2.4vmin ${C.surf}` }}>
        <span className="mono" style={{ fontSize: '2.6vmin', fontWeight: 600 }}>FABRIC</span>
      </motion.div>
      {SRC.map((s, i) => (
        <motion.div key={s} className="card absolute flex flex-col items-center justify-center" initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.12, duration: 0.7, ease }}
          style={{ left: `${CX[i]}%`, top: '63%', marginLeft: '-8vmin', width: '16vmin', height: '13.5vmin', gap: '1.1vmin' }}>
          <span style={{ fontSize: '2.6vmin', fontWeight: 600 }}>{s}</span>
          <span className="mono" style={{ fontSize: '1.6vmin', color: C.ok, background: '#E3F3EE', padding: '0.5vmin 0.9vmin', borderRadius: 6, textAlign: 'center', lineHeight: 1.2 }}>SYSTEM OF<br />RECORD</span>
        </motion.div>
      ))}
      <motion.p className="mono absolute text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 }}
        style={{ left: 0, right: 0, top: '80%', fontSize: '2.6vmin', color: C.muted }}>authorized scope · source permissions respected</motion.p>
    </Shell>
  );
}
