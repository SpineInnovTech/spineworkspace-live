<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/separator.tsx
=======
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
'use client'

import * as React from 'react'
import * as SeparatorPrimitive from '@radix-ui/react-separator'

import { cn } from '../utils'
<<<<<<< HEAD
=======
"use client";

import * as React from "react";
import * as SeparatorPrimitive from "@radix-ui/react-separator@1.1.2";

import { cn } from "./utils";
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/separator.tsx
=======
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688

function Separator({
  className,
  orientation = 'horizontal',
  decorative = true,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
<<<<<<< HEAD
      data-slot="separator-root"
      decorative={decorative}
      orientation={orientation}
      className={cn(
<<<<<<< HEAD:packages/ui/src/components/separator.tsx
        'bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px',
=======
        "bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px",
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/separator.tsx
=======
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        'bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px',
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
        className,
      )}
      {...props}
    />
<<<<<<< HEAD
  );
}

export { Separator };
=======
  )
}

export { Separator }
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
