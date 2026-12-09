import { motion } from 'framer-motion';
import logo from '../../../assets/spineworkspace-logo-primary.svg';
import { C, ease } from './common';

const PRINCIPLES = ['Source systems stay authoritative.', 'Authority stays with people.', 'Context stays with the work.'];

export function CloseScene() {
  return (
    <motion.div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ paddingBottom: '12vmin' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4 } }}>
      <motion.img src={logo} alt="SpineWorkspace" initial={{ opacity: 0, scale: 0.85, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 1, ease }} style={{ width: '72vmin', maxWidth: 'none' }} />
      <motion.div className="disp" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.8, ease }} style={{ fontSize: '4.6vmin', fontWeight: 600, lineHeight: 1.08, maxWidth: '84vmin', padding: '0 4vmin', color: C.ink, marginTop: '1vmin' }}>
        Governed shared context for humans &amp; AI
      </motion.div>
      <div style={{ marginTop: '6vmin' }}>
        {PRINCIPLES.map((p, i) => (
          <motion.div key={p} className="mono" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3 + i * 0.25, duration: 0.6, ease }}
            style={{ fontSize: '2.6vmin', color: C.muted, marginTop: '1.2vmin' }}>{p}</motion.div>
        ))}
      </div>
    </motion.div>
  );
}
