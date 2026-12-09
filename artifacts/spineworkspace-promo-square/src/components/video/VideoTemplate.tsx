import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { VideoCanvas, VideoPausedContext, type VideoAspectRatio, useVideoPlayer } from '@/lib/video';
import { Captions } from './Captions';
import { OpenScene } from './scenes/OpenScene';
import { SourcesScene } from './scenes/SourcesScene';
import { ContextScene } from './scenes/ContextScene';
import { WorkbenchScene } from './scenes/WorkbenchScene';
import { RuntimeScene } from './scenes/RuntimeScene';
import { CloseScene } from './scenes/CloseScene';

export const SCENE_DURATIONS = {
  open: 5250,
  sources: 4800,
  context: 5000,
  workbench: 6000,
  runtime: 5000,
  close: 3950,
};

const VIDEO_ASPECT_RATIO: VideoAspectRatio = '1:1';

const SCENE_COMPONENTS: Record<string, React.ComponentType> = {
  open: OpenScene, sources: SourcesScene, context: ContextScene, workbench: WorkbenchScene, runtime: RuntimeScene, close: CloseScene,
};

const SCENE_START_SEC: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  let ms = 0;
  for (const [k, d] of Object.entries(SCENE_DURATIONS)) { out[k] = ms / 1000; ms += d; }
  return out;
})();

// persistent spine thread: y position (%) and opacity per scene index
const SPINE_Y = [50, 45, 82, 85, 51, 66];
const SPINE_O = [0.0, 0.5, 0.6, 0.6, 0, 0.9];

export default function VideoTemplate({
  durations = SCENE_DURATIONS, loop = true, paused = false, muted = false, onSceneChange,
}: {
  durations?: Record<string, number>; loop?: boolean; paused?: boolean; muted?: boolean; onSceneChange?: (k: string) => void;
} = {}) {
  const { currentSceneKey } = useVideoPlayer({ durations, loop, paused });
  useEffect(() => { onSceneChange?.(currentSceneKey); }, [currentSceneKey, onSceneChange]);
  const baseSceneKey = currentSceneKey.replace(/_r[12]$/, '');
  const sceneIndex = Math.max(0, Object.keys(SCENE_DURATIONS).indexOf(baseSceneKey));
  const SceneComponent = SCENE_COMPONENTS[baseSceneKey];

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastKey = useRef<string | null>(null);
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = 0.45;
    if (paused) { a.pause(); return; }
    if (lastKey.current !== currentSceneKey) {
      lastKey.current = currentSceneKey;
      const t = SCENE_START_SEC[baseSceneKey] ?? 0;
      if (Math.abs(a.currentTime - t) > 0.18) a.currentTime = t;
    }
    a.play().catch(() => {});
  }, [currentSceneKey, baseSceneKey, muted, paused]);

  return (
    <VideoPausedContext.Provider value={paused}>
      <VideoCanvas aspectRatio={VIDEO_ASPECT_RATIO} style={{ backgroundColor: '#F6FAFF' }}>
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(#D6E4F7 1px, transparent 1px), linear-gradient(90deg, #D6E4F7 1px, transparent 1px)',
          backgroundSize: '6vmin 6vmin', opacity: 0.45,
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
        }} />
        <motion.div className="absolute" style={{ left: '-5%', right: '-5%', height: 3, background: 'linear-gradient(90deg, transparent, #009FDF 20%, #0665FF 80%, transparent)' }}
          animate={{ top: `${SPINE_Y[sceneIndex]}%`, opacity: SPINE_O[sceneIndex] }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} />
        <AnimatePresence mode="sync">
          {SceneComponent && <SceneComponent key={currentSceneKey} />}
        </AnimatePresence>
        <Captions sceneKey={currentSceneKey} sceneDurationMs={durations[currentSceneKey] ?? SCENE_DURATIONS[baseSceneKey as keyof typeof SCENE_DURATIONS]} />
        <audio ref={audioRef} src={`${import.meta.env.BASE_URL}audio/bg_music.mp3`} preload="auto" autoPlay muted={muted} />
      </VideoCanvas>
    </VideoPausedContext.Provider>
  );
}
