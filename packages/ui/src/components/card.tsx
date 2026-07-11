<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/card.tsx
import * as React from 'react'

import { cn } from '../utils'
=======
import * as React from "react";

import { cn } from "./utils";
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/card.tsx
=======
import * as React from 'react'

import { cn } from '../utils'
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688

function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn(
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/card.tsx
        'bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm',
=======
        "bg-card text-card-foreground flex flex-col gap-6 rounded-xl border",
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/card.tsx
=======
        'bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm',
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
        className,
      )}
      {...props}
    />
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn(
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/card.tsx
        '@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6',
=======
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6 pt-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/card.tsx
=======
        '@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6',
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
        className,
      )}
      {...props}
    />
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function CardTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
<<<<<<< HEAD
    <h4
      data-slot="card-title"
<<<<<<< HEAD:packages/ui/src/components/card.tsx
      className={cn('leading-none font-semibold', className)}
=======
      className={cn("leading-none", className)}
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/card.tsx
      {...props}
    />
  );
=======
    <div
      data-slot="card-title"
      className={cn('leading-none font-semibold', className)}
      {...props}
    />
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
<<<<<<< HEAD
    <p
      data-slot="card-description"
<<<<<<< HEAD:packages/ui/src/components/card.tsx
      className={cn('text-muted-foreground text-sm', className)}
=======
      className={cn("text-muted-foreground", className)}
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/card.tsx
      {...props}
    />
  );
=======
    <div
      data-slot="card-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function CardAction({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-action"
      className={cn(
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/card.tsx
        'col-start-2 row-span-2 row-start-1 self-start justify-self-end',
=======
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/card.tsx
=======
        'col-start-2 row-span-2 row-start-1 self-start justify-self-end',
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
        className,
      )}
      {...props}
    />
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-content"
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/card.tsx
      className={cn('px-6', className)}
=======
      className={cn("px-6 [&:last-child]:pb-6", className)}
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/card.tsx
      {...props}
    />
  );
=======
      className={cn('px-6', className)}
      {...props}
    />
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/card.tsx
      className={cn('flex items-center px-6 [.border-t]:pt-6', className)}
=======
      className={cn("flex items-center px-6 pb-6 [.border-t]:pt-6", className)}
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/card.tsx
      {...props}
    />
  );
=======
      className={cn('flex items-center px-6 [.border-t]:pt-6', className)}
      {...props}
    />
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
<<<<<<< HEAD
};
=======
}
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
