import { loadManifestFiles, validateManifests } from "@spineworkspace/config-fabric";

function main(): void {
  const root = process.cwd();
  const loaded = loadManifestFiles(root);
  const manifests = validateManifests(loaded);
  console.log(`fabric:validate ok — ${manifests.length} manifest(s)`);
}

main();
