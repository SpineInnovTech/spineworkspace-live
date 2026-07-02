export interface RawPayload {
  source: string;
  data: Record<string, any>;
}

export class Normalizer {
  static async normalize(payload: RawPayload): Promise<Record<string, any>> {
    console.log('[Normalizer] Starting NA0-NA5 normalization loop');
    const na0 = this.na0Detect(payload);
    const na1 = this.na1Transform(na0);
    const na2 = this.na2SsocBind(na1);
    const na3 = this.na3Lineage(na2);
    const na4 = this.na4RelationBind(na3);
    const na5 = this.na5Publish(na4);
    return na5;
  }

  private static na0Detect(p: RawPayload) { return p; }
  private static na1Transform(p: any) { return p; }
  private static na2SsocBind(p: any) { return p; }
  private static na3Lineage(p: any) { return p; }
  private static na4RelationBind(p: any) { return p; }
  private static na5Publish(p: any) { return p; }
}
