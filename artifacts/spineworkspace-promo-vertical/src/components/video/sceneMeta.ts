export interface SceneDetails { title: string; filePath: string }
export const SCENE_DETAILS: Record<string, SceneDetails> = {
  open: { title: 'Hook', filePath: 'src/components/video/scenes/OpenScene.tsx' },
  sources: { title: 'Connections', filePath: 'src/components/video/scenes/SourcesScene.tsx' },
  context: { title: 'Fabric context', filePath: 'src/components/video/scenes/ContextScene.tsx' },
  workbench: { title: 'Workbench + Twin', filePath: 'src/components/video/scenes/WorkbenchScene.tsx' },
  runtime: { title: 'Runtime', filePath: 'src/components/video/scenes/RuntimeScene.tsx' },
  close: { title: 'Lockup', filePath: 'src/components/video/scenes/CloseScene.tsx' },
};
