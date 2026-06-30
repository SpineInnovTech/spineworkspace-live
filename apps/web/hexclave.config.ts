import type { StackConfig } from "@stackframe/js";

export const config: StackConfig = {
  "apps": {
    "installed": {
      "authentication": {
        "enabled": true
      },
      "teams": {
        "enabled": true
      },
      "rbac": {
        "enabled": true
      }
    }
  }
};
