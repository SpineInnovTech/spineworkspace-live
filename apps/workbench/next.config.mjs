/** Domain Workbench runtime (one application, thirteen domains). */
const nextConfig = {
  transpilePackages: [
    "@spineworkspace/app-shell",
    "@spineworkspace/config",
    "@spineworkspace/design-system",
    "@spineworkspace/workbenches",
    "@spineworkspace/workbench-config",
  ],
};
export default nextConfig;
