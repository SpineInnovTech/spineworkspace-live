import { motion } from 'framer-motion';
import { C, Eyebrow, Rise, Shell, ease } from './common';

const SRC = ['CRM', 'Support', 'Finance', 'Contracts', 'Documents'];

export function SourcesScene() {
  return (
    <Shell>
      <svg className="absolute inset-0" viewBox="0 0 100 56.25" preserveAspectRatio="none" style={{ width: '100%', height: '100%' }}>
        {SRC.map((_, i) => (
          <motion.path key={i} d={`M 29 ${9 + i * 9.6} C 37 ${9 + i * 9.6}, 37 28, 45 28`} fill="none" stroke={C.cyan} strokeWidth={0.22}
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.7 + i * 0.25, duration: 0.9, ease }} />
        ))}
      </svg>
      {SRC.map((s, i) => (
        <motion.div key={s} className="card absolute" initial={{ opacity: 0, x: -60 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.12, duration: 0.7, ease }}
          style={{ left: '5%', top: `${(9 + i * 9.6) / 0.5625 - 5.5}%`, width: '24%', height: '11%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.6vw', padding: '0 1.2vw', boxSizing: 'border-box' }}>
          <span style={{ fontSize: '1.5vw', fontWeight: 600, whiteSpace: 'nowrap' }}>{s}</span>
          <span className="mono" style={{ fontSize: '0.78vw', color: C.ok, background: '#E3F3EE', padding: '0.28vw 0.55vw', borderRadius: 6, whiteSpace: 'nowrap', flexShrink: 0 }}>SYSTEM OF RECORD</span>
        </motion.div>
      ))}
      <motion.div className="absolute flex items-center justify-center" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.6, type: 'spring', stiffness: 180, damping: 14 }}
        style={{ left: '45%', top: '49.8%', width: '9vw', height: '9vw', marginLeft: '-1vw', marginTop: '-4.5vw', borderRadius: '50%', background: C.blue, color: C.ice, boxShadow: `0 0 0 1.2vw ${C.surf}` }}>
        <span className="mono" style={{ fontSize: '1.2vw', fontWeight: 600 }}>FABRIC</span>
      </motion.div>
      <div className="absolute" style={{ left: '60%', top: '30%', width: '35%' }}>
        <Eyebrow delay={0.4}>Connections</Eyebrow>
        <div className="disp" style={{ fontSize: '4.2vw', fontWeight: 600, lineHeight: 1.05, marginTop: '1.6vw' }}>
          <Rise delay={0.6}>Your tools stay</Rise><Rise delay={0.8} style={{ color: C.blue }}>the systems of record.</Rise>
        </div>
        <motion.p className="mono" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2 }} style={{ fontSize: '1.2vw', color: C.muted, marginTop: '2vw' }}>
          authorized scope · source permissions respected
        </motion.p>
      </div>
    </Shell>
  );
}
