export interface ServiceAdapters {
  neon: NeonAdapter;
  blob: BlobAdapter;
  redis: RedisAdapter;
  r2: R2Adapter;
  aiGateway: AIGatewayAdapter;
}

export type CapabilityStatus = {
  configured: boolean;
  healthy: boolean;
  reason?: string;
};

export type CapabilityStatusResponse = {
  neon: CapabilityStatus;
  blob: CapabilityStatus;
  redis: CapabilityStatus;
  r2: CapabilityStatus;
  aiGateway: CapabilityStatus;
};
