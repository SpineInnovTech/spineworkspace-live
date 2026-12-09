import { motion } from 'framer-motion';
import logo from '../../../assets/spineworkspace-logo-primary.svg';
import { C, ease } from './common';

export function CloseScene() {
  return (
    <motion.div className="absolute inset-0 flex flex-col items-center justify-center text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4 } }}>
      <motion.img src={logo} alt="SpineWorkspace" initial={{ opacity: 0, scale: 0.85, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 1, ease }} style={{ width: '46vw' }} />
      <motion.div className="disp" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.8, ease }} style={{ fontSize: '3vw', fontWeight: 600, color: C.ink, marginTop: '1vw' }}>
        Governed shared context for humans &amp; AI
      </motion.div>
      <motion.div className="mono" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4, duration: 0.8 }} style={{ fontSize: '1.15vw', color: C.muted, marginTop: '1.6vw' }}>
        Source systems stay authoritative · Authority stays with people · Context stays with the work
      </motion.div>
    </motion.div>
  );
}
