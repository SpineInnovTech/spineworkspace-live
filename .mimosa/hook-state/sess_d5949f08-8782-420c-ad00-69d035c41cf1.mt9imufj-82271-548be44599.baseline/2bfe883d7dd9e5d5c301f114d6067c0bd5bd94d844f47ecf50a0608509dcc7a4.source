export interface R2Adapter {
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  get(key: string): Promise<Buffer | null>;
  signedGetUrl(key: string, expiresInSeconds: number): Promise<string>;
}
