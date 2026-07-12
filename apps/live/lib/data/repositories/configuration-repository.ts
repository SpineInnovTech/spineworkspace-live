import type { CompiledConfiguration, ConfigurationSelection, InfrastructureProviderOption } from "../types";
import { seedCompiledConfiguration, seedConfigurationSelection, seedProviderOptions } from "../seed/configuration";

export interface ConfigurationRepository {
  listProviderOptions(): Promise<InfrastructureProviderOption[]>;
  getSelection(): Promise<ConfigurationSelection>;
  getCompiledConfiguration(): Promise<CompiledConfiguration>;
  compile(selection: ConfigurationSelection): Promise<CompiledConfiguration>;
}

class SeededConfigurationRepository implements ConfigurationRepository {
  async listProviderOptions() {
    return seedProviderOptions;
  }
  async getSelection() {
    return seedConfigurationSelection;
  }
  async getCompiledConfiguration() {
    return seedCompiledConfiguration;
  }
  async compile(selection: ConfigurationSelection) {
    return {
      compiledAt: new Date().toISOString(),
      version: seedCompiledConfiguration.version,
      checksum: `cfg_${Math.random().toString(16).slice(2, 10)}`,
      selection,
      warnings: [],
    };
  }
}

export const configurationRepository: ConfigurationRepository = new SeededConfigurationRepository();
