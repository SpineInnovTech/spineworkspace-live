export const FABRIC_BASE_PATH = "/platform/configuration-fabric";

export type FabricScreenId =
  | "overview"
  | "layers"
  | "manifests"
  | "lenses"
  | "variables"
  | "checks"
  | "provenance";

export type FabricScreen = {
  id: FabricScreenId;
  label: string;
  path: string;
  description: string;
};

export const FABRIC_SCREENS: readonly FabricScreen[] = [
  {
    id: "overview",
    label: "Overview",
    path: FABRIC_BASE_PATH,
    description: "Lane identity, check status, and a summary of every compiled surface.",
  },
  {
    id: "layers",
    label: "Layers",
    path: `${FABRIC_BASE_PATH}/layers`,
    description: "Resolution order of the configuration layers and the effective sections they produce.",
  },
  {
    id: "manifests",
    label: "Definitions",
    path: `${FABRIC_BASE_PATH}/manifests`,
    description: "Every versioned manifest that fed the compiler, grouped by kind.",
  },
  {
    id: "lenses",
    label: "Lenses",
    path: `${FABRIC_BASE_PATH}/lenses`,
    description: "Host-facing entry points, each mapping a projection to a host template.",
  },
  {
    id: "variables",
    label: "Variables",
    path: `${FABRIC_BASE_PATH}/variables`,
    description: "Names of the deployment variables the compiler generates. Values are never shown.",
  },
  {
    id: "checks",
    label: "Checks",
    path: `${FABRIC_BASE_PATH}/checks`,
    description: "Equivalence against runtime authority and capability parity with the legacy registry.",
  },
  {
    id: "provenance",
    label: "Provenance",
    path: `${FABRIC_BASE_PATH}/provenance`,
    description: "The hashes and compiler version that identify the configuration the runtime loaded.",
  },
];

export function fabricHref(path: string, lane?: string | null): string {
  return lane ? `${path}?lane=${encodeURIComponent(lane)}` : path;
}
