import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

// Voiceover windows from SCRIPT.md, relative to each scene start (seconds).
const CUES: Record<string, { in: number; out: number; text: string }> = {
  open: { in: 0.2, out: 4.8, text: 'Your business context is scattered. Humans govern. AI helps.' },
  sources: { in: 0.35, out: 2.94, text: 'Your tools stay the systems of record.' },
  context: { in: 0.35, out: 3.28, text: 'One shared context, built from what you own.' },
  workbench: { in: 0.35, out: 3.77, text: 'The Twin prepares the next step. People decide.' },
  runtime: { in: 0.3, out: 3.77, text: 'Runtime governs every step, through verification.' },
  close: { in: 0.4, out: 3.35, text: 'SpineWorkspace. One governed view.' },
};

export function Captions({ sceneKey, enabled = true }: { sceneKey: string; enabled?: boolean }) {
  const cue = CUES[sceneKey.replace(/_r[12]$/, '')];
  return (
    <div className="absolute pointer-events-none" style={{ left: 0, right: 0, bottom: '1.6%', display: 'flex', justifyContent: 'center', zIndex: 40 }} aria-hidden={!enabled}>
      <AnimatePresence>{cue && <Cue key={sceneKey} cue={cue} enabled={enabled} />}</AnimatePresence>
    </div>
  );
}

function Cue({ cue, enabled }: { cue: { in: number; out: number; text: string }; enabled: boolean }) {
  const [on, setOn] = useState(false);
  useSceneTimer([
    { time: cue.in * 1000, callback: () => setOn(true) },
    { time: cue.out * 1000, callback: () => setOn(false) },
  ]);
  return (
    <AnimatePresence>
      {enabled && on && (
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          style={{
            fontFamily: "'IBM Plex Sans', sans-serif", fontWeight: 500, fontSize: '1.5vw', lineHeight: 1.3,
            color: '#F6FAFF', background: 'rgba(8,9,46,0.86)', padding: '0.45vw 1.2vw', borderRadius: '0.5vw',
            maxWidth: '70%', textAlign: 'center', letterSpacing: '-0.005em', whiteSpace: 'nowrap',
          }}>
          {cue.text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
