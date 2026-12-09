import { motion } from 'framer-motion';
import { C, Eyebrow, Rise, Shell, ease } from './common';

const SRC = ['CRM', 'Support', 'Finance', 'Contracts', 'Documents'];
// canvas units: 100 x 177.8 ; cards at top band, node in middle
const CX = [10, 28, 46, 64, 82].map((x) => x + 4);

export function SourcesScene() {
  return (
    <Shell>
      <div className="absolute" style={{ left: '8%', right: '8%', top: '10%' }}>
        <Eyebrow delay={0.3}>Connections</Eyebrow>
        <div className="disp" style={{ fontSize: '10.5vw', fontWeight: 600, lineHeight: 1.02, marginTop: '3vw' }}>
          <Rise delay={0.5}>Your tools stay</Rise><Rise delay={0.7} style={{ color: C.blue }}>the systems</Rise><Rise delay={0.85} style={{ color: C.blue }}>of record.</Rise>
        </div>
      </div>
      <svg className="absolute inset-0" viewBox="0 0 100 177.8" preserveAspectRatio="none" style={{ width: '100%', height: '100%' }}>
        {SRC.map((_, i) => (
          <motion.path key={i} d={`M ${CX[i]} 118.2 C ${CX[i]} 104, 50 107, 50 92.5`} fill="none" stroke={C.cyan} strokeWidth={0.5}
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.9 + i * 0.22, duration: 0.9, ease }} />
        ))}
      </svg>
      <motion.div className="absolute flex items-center justify-center" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.8, type: 'spring', stiffness: 180, damping: 14 }}
        style={{ left: '50%', top: '52%', width: '22vw', height: '22vw', marginLeft: '-11vw', marginTop: '-11vw', borderRadius: '50%', background: C.blue, color: C.ice, boxShadow: `0 0 0 3vw ${C.surf}` }}>
        <span className="mono" style={{ fontSize: '3.4vw', fontWeight: 600 }}>FABRIC</span>
      </motion.div>
      {SRC.map((s, i) => (
        <motion.div key={s} className="card absolute flex flex-col items-center justify-center" initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.12, duration: 0.7, ease }}
          style={{ left: `${CX[i]}%`, top: '66.5%', transform: 'translateX(-50%)', marginLeft: '-8.5vw', width: '17vw', height: '17vw', gap: '1.4vw' }}>
          <span style={{ fontSize: '3.2vw', fontWeight: 600 }}>{s}</span>
          <span className="mono" style={{ fontSize: '1.9vw', color: C.ok, background: '#E3F3EE', padding: '0.6vw 1vw', borderRadius: 6, textAlign: 'center', lineHeight: 1.2 }}>SYSTEM OF<br />RECORD</span>
        </motion.div>
      ))}
      <motion.p className="mono absolute text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 }}
        style={{ left: 0, right: 0, top: '78%', fontSize: '3.2vw', color: C.muted }}>authorized scope · source permissions respected</motion.p>
    </Shell>
  );
}
