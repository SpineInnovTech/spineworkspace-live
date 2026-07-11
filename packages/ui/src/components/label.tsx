<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/label.tsx
=======
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
'use client'

import * as React from 'react'
import * as LabelPrimitive from '@radix-ui/react-label'

import { cn } from '../utils'
<<<<<<< HEAD
=======
"use client";

import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label@2.1.2";

import { cn } from "./utils";
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/label.tsx
=======
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688

function Label({
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/label.tsx
        'flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
=======
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/label.tsx
=======
        'flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
        className,
      )}
      {...props}
    />
<<<<<<< HEAD
  );
}

export { Label };
=======
  )
}

export { Label }
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
