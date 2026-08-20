import { DomainMasterConnector } from "../domain-master-connector";
import { DomainId } from "../types";
import { getProvidersForDomain } from "../catalog-bridge";

/**
 * Compliance Domain Master — manages IndiaFilings, GST Portal.
 */
export class ComplianceMasterConnector extends DomainMasterConnector {
  readonly domain: DomainId = "compliance";
  readonly domainName = "Compliance & Regulatory";

  readonly supportedProviders = getProvidersForDomain("compliance");
}
