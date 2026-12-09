import { motion } from 'framer-motion';
import logo from '../../../assets/spineworkspace-logo-primary.svg';
import { C, ease } from './common';

const PRINCIPLES = ['Source systems stay authoritative.', 'Authority stays with people.', 'Context stays with the work.'];

export function CloseScene() {
  return (
    <motion.div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ padding: '0 8vw 10vh' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4 } }}>
      <motion.img src={logo} alt="SpineWorkspace" initial={{ opacity: 0, scale: 0.85, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 1, ease }} style={{ width: '92vw', maxWidth: 'none' }} />
      <motion.div className="disp" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.8, ease }} style={{ fontSize: '7.4vw', fontWeight: 600, lineHeight: 1.08, color: C.ink, marginTop: '4vw' }}>
        Governed shared context<br />for humans &amp; AI
      </motion.div>
      <div style={{ marginTop: '18vw' }}>
        {PRINCIPLES.map((p, i) => (
          <motion.div key={p} className="mono" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3 + i * 0.25, duration: 0.6, ease }}
            style={{ fontSize: '3.6vw', color: C.muted, marginTop: '1.6vw' }}>{p}</motion.div>
        ))}
      </div>
    </motion.div>
  );
}
