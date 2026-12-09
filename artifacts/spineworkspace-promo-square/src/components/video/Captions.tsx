import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

export interface CaptionCue {
  /** Start time relative to scene start, in seconds */
  in: number;
  /** End time relative to scene start, in seconds */
  out: number;
  /** Caption copy shown for muted feed viewers */
  text: string;
}

// Canonical voiceover/caption windows synchronized to SCENE_DURATIONS (seconds from scene start).
// Each cue exits at least 0.45 s before the next scene cut.
export const CAPTION_CUES: Record<string, CaptionCue> = {
  open: { in: 0.2, out: 4.8, text: 'Your business context is scattered. Humans govern. AI helps.' },
  sources: { in: 0.35, out: 2.94, text: 'Your tools stay the systems of record.' },
  context: { in: 0.35, out: 3.28, text: 'One shared context, built from what you own.' },
  workbench: { in: 0.35, out: 3.77, text: 'The Twin prepares the next step. People decide.' },
  runtime: { in: 0.3, out: 3.77, text: 'Runtime governs every step, through verification.' },
  close: { in: 0.4, out: 3.35, text: 'SpineWorkspace. One governed view.' },
};

export function Captions({
  sceneKey,
  sceneDurationMs,
}: {
  sceneKey: string;
  sceneDurationMs?: number;
}) {
  const baseKey = sceneKey.replace(/_r[12]$/, '');
  const cue = CAPTION_CUES[baseKey];
  const clampedCue =
    cue && typeof sceneDurationMs === 'number' && sceneDurationMs > 0
      ? {
          ...cue,
          out: Math.min(cue.out, Math.max(cue.in + 0.5, (sceneDurationMs - 450) / 1000)),
        }
      : cue;

  return (
    <div
      className="absolute pointer-events-none"
      data-video-captions="true"
      style={{
        left: '7vmin',
        right: '7vmin',
        bottom: '7vmin',
        display: 'flex',
        justifyContent: 'center',
        zIndex: 40,
      }}
    >
      <AnimatePresence>
        {clampedCue && <Cue key={sceneKey} cue={clampedCue} />}
      </AnimatePresence>
    </div>
  );
}

function Cue({ cue }: { cue: CaptionCue }) {
  const [on, setOn] = useState(false);

  useSceneTimer([
    { time: cue.in * 1000, callback: () => setOn(true) },
    { time: cue.out * 1000, callback: () => setOn(false) },
  ]);

  return (
    <AnimatePresence>
      {on && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          style={{
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontWeight: 500,
            fontSize: '2.5vmin',
            lineHeight: 1.3,
            color: '#F6FAFF',
            background: 'rgba(8, 9, 46, 0.88)',
            padding: '1.1vmin 2.2vmin',
            borderRadius: '1.2vmin',
            maxWidth: '100%',
            textAlign: 'center',
            letterSpacing: '-0.005em',
            textWrap: 'balance',
            boxShadow: '0 0.8vmin 2.4vmin -0.8vmin rgba(8, 9, 46, 0.35)',
          }}
        >
          {cue.text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
