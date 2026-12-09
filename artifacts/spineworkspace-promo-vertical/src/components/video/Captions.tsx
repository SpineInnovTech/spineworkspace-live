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

export function Captions({ sceneKey }: { sceneKey: string }) {
  const cue = CUES[sceneKey.replace(/_r[12]$/, '')];
  return (
    <div
      className="absolute pointer-events-none"
      data-testid="video-captions"
      aria-live="polite"
      style={{
        left: '8%',
        right: '8%',
        bottom: '11.5%',
        display: 'flex',
        justifyContent: 'center',
        zIndex: 40,
      }}
    >
      <AnimatePresence>{cue && <Cue key={sceneKey} cue={cue} />}</AnimatePresence>
    </div>
  );
}

function Cue({ cue }: { cue: { in: number; out: number; text: string } }) {
  const [on, setOn] = useState(false);
  useSceneTimer([
    { time: cue.in * 1000, callback: () => setOn(true) },
    { time: cue.out * 1000, callback: () => setOn(false) },
  ]);
  return (
    <AnimatePresence>
      {on && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          style={{
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontWeight: 500,
            fontSize: '3.6vw',
            lineHeight: 1.32,
            color: '#F6FAFF',
            background: 'rgba(8, 9, 46, 0.88)',
            padding: '1.8vw 3.4vw',
            borderRadius: '1.6vw',
            maxWidth: '100%',
            textAlign: 'center',
            letterSpacing: '-0.005em',
            textWrap: 'balance',
            boxShadow: '0 1.2vw 3.2vw rgba(8, 9, 46, 0.24)',
          }}
        >
          {cue.text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
