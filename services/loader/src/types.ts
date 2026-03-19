/**
 * Loader Service Types
 */

export interface Env {
  [key: string]: unknown;
  DATABASE_URL: string;
  PIPELINE_QUEUE: Queue<PipelineMessage>;
  LOADER_QUEUE?: Queue<LoaderMessage>;
  SPINE?: ServiceBinding;
}

export interface PipelineMessage {
  job_id: string;
  tenant_id: string;
  connector: string;
  entity_types: string[];
  phase: 'creamy' | 'needed' | 'delta';
  records: Array<Record<string, any>>;
  metadata: {
    extracted_at?: string;
    count?: number;
    [key: string]: any;
  };
}

export interface LoaderMessage {
  tenant_id: string;
  connector: string;
  phase: 'needed' | 'delta';
  job_id: string;
}

export interface ServiceBinding {
  fetch(request: Request): Promise<Response>;
}
