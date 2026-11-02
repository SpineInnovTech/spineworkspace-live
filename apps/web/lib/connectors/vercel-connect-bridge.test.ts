import { describe, expect, it } from "vitest";
import {
  ConnectorInstallationRequiredError,
  NoValidTokenError,
  UserAuthorizationRequiredError,
} from "@vercel/connect";
import { MANAGED_REF_PATTERN, containsCredentialShape } from "@spineworkspace/types";
import {
  classifyConnectError,
  connectSubjectFor,
  parseConnectorBindings,
  toHostReportConnector,
} from "./vercel-connect-bridge";

describe("parseConnectorBindings", () => {
  it("parses uid=provider pairs and normalizes provider case", () => {
    expect(parseConnectorBindings("spine-support-desk=Linear, spine-crm=pipedrive")).toEqual([
      { uid: "spine-support-desk", provider: "linear" },
      { uid: "spine-crm", provider: "pipedrive" },
    ]);
  });

  it("drops malformed and duplicate entries", () => {
    expect(parseConnectorBindings("bad uid=linear,ok=,=x,dup=a,dup=b")).toEqual([{ uid: "dup", provider: "a" }]);
    expect(parseConnectorBindings(undefined)).toEqual([]);
  });
});

describe("connectSubjectFor", () => {
  it("scopes the subject to the tenant", () => {
    expect(connectSubjectFor({ tenantId: "t1", userId: "u1" })).toEqual({
      type: "user",
      id: "t1/u1",
      issuer: "spineworkspace",
    });
  });
});

describe("classifyConnectError", () => {
  it("maps Connect errors to projection statuses", () => {
    expect(classifyConnectError(Object.create(UserAuthorizationRequiredError.prototype))).toBe("authorization_required");
    expect(classifyConnectError(Object.create(NoValidTokenError.prototype))).toBe("expired");
    expect(classifyConnectError(Object.create(ConnectorInstallationRequiredError.prototype))).toBe("pending");
    expect(classifyConnectError(new Error("network"))).toBe("error");
  });
});

describe("toHostReportConnector", () => {
  it("produces a credential-free entry with a valid managed ref", () => {
    const entry = toHostReportConnector(
      { uid: "spine-support-desk", provider: "linear", status: "connected" },
      "2026-11-02T00:00:00.000Z"
    );
    expect(entry.connection_ref).toBe("vercel-connect:spine-support-desk");
    expect(MANAGED_REF_PATTERN.test(String(entry.connection_ref))).toBe(true);
    expect(containsCredentialShape(entry)).toBe(false);
  });
});
