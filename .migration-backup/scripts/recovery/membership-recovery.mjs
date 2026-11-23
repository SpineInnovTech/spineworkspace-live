#!/usr/bin/env node
// Offline tool for one-time membership recovery. Run it on your own machine, never in CI or a
// shared session: the private key it creates must stay with the person who approves recoveries.
//
//   node scripts/recovery/membership-recovery.mjs keygen <private-key-file>
//     Writes a new Ed25519 private key (mode 600) and prints the public key to set as the Tenants
//     secret MEMBERSHIP_RECOVERY_PUBLIC_KEY, with its fingerprint.
//   node scripts/recovery/membership-recovery.mjs sign <private-key-file> <approval.json>
//     Checks the approval document and prints one line, <approval>.<signature>, to paste on
//     https://app.spineworkspace.com/invitations/recovery while signed in as the named person.
//   node scripts/recovery/membership-recovery.mjs template
//     Prints an approval document to fill in.
//
// After the recovery, delete the Tenants secret and the private key: recovery is then off again.
import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, randomUUID, sign } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const SCHEMA = "spineworkspace/membership-recovery/v1";
export const ACTION = "invite_recovered_member";
const ROLES = new Set(["owner", "admin", "member"]);
const ID = /^[A-Za-z0-9][A-Za-z0-9:._@-]{0,199}$/;
const OPERATION_ID = /^rec_[a-z0-9-]{8,64}$/;
const KEYS = ["schema", "action", "operationId", "principalId", "email", "grants", "legacyOwners", "approvedBy", "issuedAt", "expiresAt"];

const b64url = (buffer) => Buffer.from(buffer).toString("base64url");

export function rawPublicKey(publicKey) {
  // The SPKI encoding of an Ed25519 key ends with the 32 raw key bytes.
  return publicKey.export({ format: "der", type: "spki" }).subarray(-32);
}

export function fingerprint(raw) {
  return createHash("sha256").update(raw).digest("hex").slice(0, 16);
}

/** Same rules the Tenants service applies; failing here saves a refused submission. */
export function checkApproval(document, now = Date.now()) {
  const problems = [];
  if (!document || typeof document !== "object" || Array.isArray(document)) return ["not an object"];
  const keys = Object.keys(document).sort().join();
  if (keys !== [...KEYS].sort().join()) problems.push(`fields must be exactly: ${KEYS.join(", ")}`);
  if (document.schema !== SCHEMA) problems.push(`schema must be ${SCHEMA}`);
  if (document.action !== ACTION) problems.push(`action must be ${ACTION}`);
  if (!OPERATION_ID.test(document.operationId ?? "")) problems.push("operationId must match rec_[a-z0-9-]{8,64}");
  if (!ID.test(document.principalId ?? "")) problems.push("principalId is not a valid id");
  if (typeof document.email !== "string" || document.email !== document.email.trim().toLowerCase() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(document.email))
    problems.push("email must be the lowercase verified email");
  if (typeof document.approvedBy !== "string" || !document.approvedBy.trim()) problems.push("approvedBy is required");
  const grants = Array.isArray(document.grants) ? document.grants : [];
  if (grants.length < 1 || grants.length > 5) problems.push("grants: 1 to 5 entries");
  const tenants = new Set();
  for (const grant of grants) {
    if (!grant || Object.keys(grant).sort().join() !== "role,tenantId") problems.push("each grant is {tenantId, role}");
    else if (!ID.test(grant.tenantId) || tenants.has(grant.tenantId)) problems.push(`grant tenant ${grant.tenantId} invalid or repeated`);
    else if (!ROLES.has(grant.role)) problems.push(`grant role ${grant.role} must be owner, admin or member`);
    if (grant?.tenantId) tenants.add(grant.tenantId);
  }
  const owners = Array.isArray(document.legacyOwners) ? document.legacyOwners : [];
  if (owners.length !== grants.length) problems.push("one legacyOwners entry per grant");
  for (const owner of owners) {
    if (!owner || Object.keys(owner).sort().join() !== "principalId,reason,tenantId") problems.push("each legacy owner is {tenantId, principalId, reason}");
    else if (!tenants.has(owner.tenantId)) problems.push(`legacy owner tenant ${owner.tenantId} has no grant`);
    else if (owner.principalId === document.principalId) problems.push("a legacy owner cannot be the recovering principal");
    else if (!owner.reason?.trim()) problems.push("each legacy owner needs a reason");
  }
  const issued = Date.parse(document.issuedAt), expires = Date.parse(document.expiresAt);
  if (!Number.isFinite(issued) || !Number.isFinite(expires) || expires <= issued) problems.push("issuedAt and expiresAt must be ISO times, expiresAt later");
  else {
    if (expires - issued > 24 * 3600 * 1000) problems.push("validity is at most 24 hours");
    if (expires <= now) problems.push("already expired");
    if (issued > now + 5 * 60 * 1000) problems.push("issuedAt is in the future");
  }
  return problems;
}

export function signApproval(privateKey, document) {
  const message = Buffer.from(JSON.stringify(document), "utf8");
  return `${b64url(message)}.${b64url(sign(null, message, privateKey))}`;
}

export function template(now = new Date()) {
  return {
    schema: SCHEMA,
    action: ACTION,
    operationId: `rec_${randomUUID()}`,
    principalId: "<One Auth principal id of the person recovering access>",
    email: "<their verified email, lowercase>",
    grants: [{ tenantId: "<tenant id>", role: "owner" }],
    legacyOwners: [{ tenantId: "<same tenant id>", principalId: "<current owner principal id>", reason: "<why that owner cannot sign in>" }],
    approvedBy: "<your name and role>",
    issuedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + 12 * 3600 * 1000).toISOString(),
  };
}

function main([command, ...args]) {
  if (command === "keygen") {
    const [file] = args;
    if (!file) throw new Error("usage: keygen <private-key-file>");
    if (existsSync(file)) throw new Error(`${file} exists; refusing to overwrite a key`);
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    writeFileSync(file, privateKey.export({ format: "pem", type: "pkcs8" }), { mode: 0o600 });
    const raw = rawPublicKey(publicKey);
    console.log(`MEMBERSHIP_RECOVERY_PUBLIC_KEY=${b64url(raw)}`);
    console.log(`fingerprint: ${fingerprint(raw)} (recorded as recovery-key:<fingerprint> in the audit)`);
    return;
  }
  if (command === "sign") {
    const [keyFile, approvalFile] = args;
    if (!keyFile || !approvalFile) throw new Error("usage: sign <private-key-file> <approval.json>");
    const document = JSON.parse(readFileSync(approvalFile, "utf8"));
    const problems = checkApproval(document);
    if (problems.length) throw new Error(`approval refused:\n- ${problems.join("\n- ")}`);
    const privateKey = createPrivateKey(readFileSync(keyFile));
    console.error(`signed with key ${fingerprint(rawPublicKey(createPublicKey(privateKey)))}; paste the next line on /invitations/recovery`);
    console.log(signApproval(privateKey, document));
    return;
  }
  if (command === "template") {
    console.log(JSON.stringify(template(), null, 2));
    return;
  }
  throw new Error("commands: keygen <key-file> | template | sign <key-file> <approval.json>");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
