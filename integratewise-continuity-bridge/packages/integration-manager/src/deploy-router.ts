export type DeploymentPlatformType = 'cloudflare' | 'vercel' | 'aws';

export class DeployRouter {
  static getTargetSettings(type: DeploymentPlatformType) {
    console.log(`[DeployRouter] Target environment parameters for: ${type}`);
    return { platform: type, edge: true };
  }
}
