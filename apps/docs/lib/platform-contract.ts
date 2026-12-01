import platformContract from "../../../services/gateway/src/platform-contract.json";
import pairingProfile from "../../../contracts/frontend-pairing/pairing-profile.v1.json";

export const GATEWAY_PUBLIC_BASE = "https://gateway.spineworkspace.com";

export type PublicOperation = {
  operationId: string;
  method: string;
  path: string;
  summary: string;
  audience: string;
};

export function listPublishedOperations(): PublicOperation[] {
  return platformContract.operations.map((op) => ({
    operationId: op.operationId,
    method: op.method,
    path: op.path,
    summary: op.summary,
    audience: op.audience,
  }));
}

export function getPlatformContractMeta() {
  return {
    contractVersion: platformContract.contractVersion,
    apiVersion: platformContract.apiVersion,
    operationCount: platformContract.operations.length,
    gatewayBase: GATEWAY_PUBLIC_BASE,
  };
}

export function getPairingProfileSteps() {
  return pairingProfile.steps.map((step) => ({
    order: step.order,
    id: step.id,
    name: step.name,
    credential: step.credential,
    grantsAccess: step.grantsAccess,
    operations: step.operations?.map((op) => ({
      operationId: op.operationId,
      method: op.method,
      path: op.path,
    })),
  }));
}