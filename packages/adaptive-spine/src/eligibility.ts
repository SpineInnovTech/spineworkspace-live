/**
 * 14A Eligibility Rules
 * Canonical: docs/architecture/14A_ADAPTIVE_SPINE_EXPANSION_ALGORITHM.md#eligibility-rules
 */

export interface EligibilityInput {
  entityTypeAllowedByDomain: boolean;
  roleScopeAllowsEntity: boolean;
  policyAllowsVisibility: boolean;
  canonicalRecordsExist: boolean;
  templateAllowsEmptyCreation: boolean;
  fieldDefinedInCoreOrExtension: boolean;
  relevantToDeptIndustryRole: boolean;
  mappedOrDerivedOrUserEnterable: boolean;
  sourceStateSatisfiesPolicy: boolean;
  userIsAuthorized: boolean;
  capabilityRegistered: boolean;
  entityStateIsCompatible: boolean;
  requiredInputsAreAvailable: boolean;
  atLeastOneRouteHealthy: boolean;
  userScopesSufficient: boolean;
  governanceAllowsDisclosure: boolean;
  detectorRegistered: boolean;
  requiredSourcesActive: boolean;
  evidenceThresholdSatisfied: boolean;
  classificationAllowsProcessing: boolean;
}

export function isEntityEligible(i: EligibilityInput): boolean {
  return (
    i.entityTypeAllowedByDomain &&
    i.roleScopeAllowsEntity &&
    i.policyAllowsVisibility &&
    (i.canonicalRecordsExist || i.templateAllowsEmptyCreation)
  );
}

export function isFieldEligible(i: EligibilityInput): boolean {
  return (
    i.fieldDefinedInCoreOrExtension &&
    i.relevantToDeptIndustryRole &&
    i.mappedOrDerivedOrUserEnterable &&
    i.sourceStateSatisfiesPolicy &&
    i.userIsAuthorized
  );
}

export function isCapabilityEligible(i: EligibilityInput): boolean {
  return (
    i.capabilityRegistered &&
    i.entityStateIsCompatible &&
    i.requiredInputsAreAvailable &&
    i.atLeastOneRouteHealthy &&
    i.userScopesSufficient &&
    i.governanceAllowsDisclosure
  );
}

export function isSignalEligible(i: EligibilityInput): boolean {
  return (
    i.detectorRegistered &&
    i.requiredSourcesActive &&
    i.evidenceThresholdSatisfied &&
    i.classificationAllowsProcessing
  );
}
