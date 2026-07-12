const DEFAULT_BASE_URL = 'http://localhost:8787';
const config: Record<string, unknown> = Object.freeze({
  gateway: { baseUrl: DEFAULT_BASE_URL },
  transport: { http: { timeoutMs: 30000, retry: { maxAttempts: 3, backoffMs: 250 } }, stream: { reconnect: true } },
});

export interface ConfigAdapter {
  resolveBaseUrl(service: string): string;
  config: Record<string, unknown>;
}

export const configManager: ConfigAdapter = {
  resolveBaseUrl(service: string) {
    return String((config[service] as Record<string, unknown> | undefined)?.baseUrl ?? DEFAULT_BASE_URL);
  },
  get config() { return config; },
  set config(_value: Record<string, unknown>) {},
};
