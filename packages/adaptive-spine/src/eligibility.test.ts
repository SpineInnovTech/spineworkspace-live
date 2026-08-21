import { describe, it, expect } from "vitest";

import {
  isEntityEligible,
  isFieldEligible,
  isCapabilityEligible,
  isSignalEligible,
  type EligibilityInput,
} from "./eligibility";

/**
 * 14A §Eligibility Rules.
 *
 * The rule that matters is the negative one: eligibility is gated *separately*
 * for entities, fields, capabilities and signals. A field arriving from a
 * provider is not automatically projection-eligible. These tests hold that line
 * — each predicate must reject when any one of its own inputs is false, and must
 * not be influenced by inputs belonging to a different gate.
 */

const ALL_TRUE: EligibilityInput = {
  entityTypeAllowedByDomain: true,
  roleScopeAllowsEntity: true,
  policyAllowsVisibility: true,
  canonicalRecordsExist: true,
  templateAllowsEmptyCreation: true,
  fieldDefinedInCoreOrExtension: true,
  relevantToDeptIndustryRole: true,
  mappedOrDerivedOrUserEnterable: true,
  sourceStateSatisfiesPolicy: true,
  userIsAuthorized: true,
  capabilityRegistered: true,
  entityStateIsCompatible: true,
  requiredInputsAreAvailable: true,
  atLeastOneRouteHealthy: true,
  userScopesSufficient: true,
  governanceAllowsDisclosure: true,
  detectorRegistered: true,
  requiredSourcesActive: true,
  evidenceThresholdSatisfied: true,
  classificationAllowsProcessing: true,
};

const without = (k: keyof EligibilityInput): EligibilityInput => ({ ...ALL_TRUE, [k]: false });

describe("entity eligibility", () => {
  it("is eligible when domain, role and policy allow and records exist", () => {
    expect(isEntityEligible(ALL_TRUE)).toBe(true);
  });

  it.each([
    "entityTypeAllowedByDomain",
    "roleScopeAllowsEntity",
    "policyAllowsVisibility",
  ] as const)("is denied when %s is false", (key) => {
    expect(isEntityEligible(without(key))).toBe(false);
  });

  it("still allows an empty entity when the template permits creation", () => {
    const noRecords = { ...ALL_TRUE, canonicalRecordsExist: false };
    expect(isEntityEligible(noRecords)).toBe(true);
  });

  it("denies an empty entity when the template does not permit creation", () => {
    const noRecords = {
      ...ALL_TRUE,
      canonicalRecordsExist: false,
      templateAllowsEmptyCreation: false,
    };
    expect(isEntityEligible(noRecords)).toBe(false);
  });
});

describe("field eligibility", () => {
  it.each([
    "fieldDefinedInCoreOrExtension",
    "relevantToDeptIndustryRole",
    "mappedOrDerivedOrUserEnterable",
    "sourceStateSatisfiesPolicy",
    "userIsAuthorized",
  ] as const)("is denied when %s is false", (key) => {
    expect(isFieldEligible(without(key))).toBe(false);
  });

  it("a field is not made eligible by its entity being eligible", () => {
    // The gates are independent: entity-level inputs must not rescue a field.
    const fieldBlocked = without("fieldDefinedInCoreOrExtension");
    expect(isEntityEligible(fieldBlocked)).toBe(true);
    expect(isFieldEligible(fieldBlocked)).toBe(false);
  });
});

describe("capability eligibility", () => {
  it.each([
    "capabilityRegistered",
    "entityStateIsCompatible",
    "requiredInputsAreAvailable",
    "atLeastOneRouteHealthy",
    "userScopesSufficient",
  ] as const)("is denied when %s is false", (key) => {
    expect(isCapabilityEligible(without(key))).toBe(false);
  });

  it("is denied when no route is healthy, even with everything else satisfied", () => {
    // Connector degradation must withdraw the capability, not offer a dead button.
    expect(isCapabilityEligible(without("atLeastOneRouteHealthy"))).toBe(false);
  });
});

describe("signal eligibility", () => {
  it.each([
    "detectorRegistered",
    "requiredSourcesActive",
    "evidenceThresholdSatisfied",
    "classificationAllowsProcessing",
  ] as const)("is denied when %s is false", (key) => {
    expect(isSignalEligible(without(key))).toBe(false);
  });

  it("does not fire when its sources are inactive", () => {
    expect(isSignalEligible(without("requiredSourcesActive"))).toBe(false);
  });
});
