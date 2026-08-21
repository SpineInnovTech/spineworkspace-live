import { DomainMasterConnector } from "../domain-master-connector";
import { getProvidersForDomain } from "../catalog-bridge";
import { DomainId } from "../types";

/**
 * Data Domain Master — catalog-driven database and warehouse connectors.
 *
 * Provider-specific query APIs remain on their connector classes. This master
 * owns configuration, lifecycle, primary-provider selection, and health only.
 */
export class DataMasterConnector extends DomainMasterConnector {
  readonly domain: DomainId = "data";
  readonly domainName = "Data Sources";

  readonly supportedProviders = getProvidersForDomain("data");
}
