<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/scroll-area.tsx
=======
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
'use client'

import * as React from 'react'
import * as ScrollAreaPrimitive from '@radix-ui/react-scroll-area'

import { cn } from '../utils'
<<<<<<< HEAD
=======
"use client";

import * as React from "react";
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area@1.2.3";

import { cn } from "./utils";
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/scroll-area.tsx
=======
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688

function ScrollArea({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.Root>) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn('relative', className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        className="focus-visible:ring-ring/50 size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:outline-1"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function ScrollBar({
  className,
  orientation = 'vertical',
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/scroll-area.tsx
=======
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
        'flex touch-none p-px transition-colors select-none',
        orientation === 'vertical' &&
          'h-full w-2.5 border-l border-l-transparent',
        orientation === 'horizontal' &&
          'h-2.5 flex-col border-t border-t-transparent',
<<<<<<< HEAD
=======
        "flex touch-none p-px transition-colors select-none",
        orientation === "vertical" &&
          "h-full w-2.5 border-l border-l-transparent",
        orientation === "horizontal" &&
          "h-2.5 flex-col border-t border-t-transparent",
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/scroll-area.tsx
=======
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb
        data-slot="scroll-area-thumb"
        className="bg-border relative flex-1 rounded-full"
      />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
<<<<<<< HEAD
  );
}

export { ScrollArea, ScrollBar };
=======
  )
}

export { ScrollArea, ScrollBar }
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
