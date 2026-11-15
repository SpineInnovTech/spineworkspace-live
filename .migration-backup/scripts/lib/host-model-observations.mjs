import { createHash } from "node:crypto";

/** Export actual observations, never routing-profile aliases or invented model IDs. */
export function hostModelObjects(nodes, host) {
  return nodes.flatMap((node) => {
    if (!["model_profile", "model_provider"].includes(node.object_type)) return [];
    return (node.bindings || [])
      .filter((binding) => binding.host === host)
      .flatMap((binding) => {
        if (node.object_type === "model_provider")
          return [
            {
              object_type: "model_provider",
              object_key: `model_provider:${createHash("sha256").update(`${host}:${node.identity_key}`).digest("hex")}`,
              name: node.identity_key,
            },
          ];
        if (typeof binding.model_id !== "string" || !binding.model_id.trim()) return [];
        return [
          {
            object_type: "model_profile",
            object_key: `model_profile:${createHash("sha256").update(`${host}:${binding.model_id}`).digest("hex")}`,
            name: binding.model_id,
            metadata: {
              model_id: binding.model_id,
              is_active_model: binding.is_active_model === true,
              enumeration_complete: binding.enumeration_complete === true,
            },
          },
        ];
      });
  });
}
