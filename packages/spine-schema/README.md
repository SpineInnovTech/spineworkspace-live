# @integratewise/spine-schema — Internal

The canonical, declarative IntegrateWise Spine v1 schema is internal
IntegrateWise intellectual property. It is available only to approved
first-party services, applications, and repository tooling. It must not be
published to npm, exposed in an MCP manifest, or distributed to partners as a
package.

```ts
import { getWorkbench, ROOT_CONCEPTS } from "@integratewise/spine-schema";

const salesWorkbench = getWorkbench("sales");
const account = ROOT_CONCEPTS.Organization;
```

This package describes schema, fields, and workbench definitions. It does not
provide access to tenant data or execute capabilities. External integrators
must use the intentionally bounded public API/SDK contracts through the
Gateway; they must not import or replicate the canonical Spine schema.
