<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/sheet.tsx
=======
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
'use client'

import * as React from 'react'
import * as SheetPrimitive from '@radix-ui/react-dialog'
import { XIcon } from 'lucide-react'

import { cn } from '../utils'
<<<<<<< HEAD
=======
"use client";

import * as React from "react";
import * as SheetPrimitive from "@radix-ui/react-dialog@1.1.6";
import { XIcon } from "lucide-react@0.487.0";

import { cn } from "./utils";
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/sheet.tsx

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
=======

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
<<<<<<< HEAD
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
=======
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Close>) {
<<<<<<< HEAD
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
=======
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function SheetPortal({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Portal>) {
<<<<<<< HEAD
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />;
=======
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/sheet.tsx
        'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50',
=======
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/sheet.tsx
=======
        'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50',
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

function SheetContent({
  className,
  children,
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/sheet.tsx
=======
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
  side = 'right',
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: 'top' | 'right' | 'bottom' | 'left'
<<<<<<< HEAD
=======
  side = "right",
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: "top" | "right" | "bottom" | "left";
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/sheet.tsx
=======
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        className={cn(
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/sheet.tsx
=======
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
          'bg-background data-[state=open]:animate-in data-[state=closed]:animate-out fixed z-50 flex flex-col gap-4 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500',
          side === 'right' &&
            'data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm',
          side === 'left' &&
            'data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm',
          side === 'top' &&
            'data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top inset-x-0 top-0 h-auto border-b',
          side === 'bottom' &&
            'data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom inset-x-0 bottom-0 h-auto border-t',
<<<<<<< HEAD
=======
          "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out fixed z-50 flex flex-col gap-4 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500",
          side === "right" &&
            "data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm",
          side === "left" &&
            "data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm",
          side === "top" &&
            "data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top inset-x-0 top-0 h-auto border-b",
          side === "bottom" &&
            "data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom inset-x-0 bottom-0 h-auto border-t",
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/sheet.tsx
=======
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
          className,
        )}
        {...props}
      >
        {children}
        <SheetPrimitive.Close className="ring-offset-background focus:ring-ring data-[state=open]:bg-secondary absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none">
          <XIcon className="size-4" />
          <span className="sr-only">Close</span>
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPortal>
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function SheetHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sheet-header"
      className={cn('flex flex-col gap-1.5 p-4', className)}
      {...props}
    />
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function SheetFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn('mt-auto flex flex-col gap-2 p-4', className)}
      {...props}
    />
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn('text-foreground font-semibold', className)}
      {...props}
    />
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
<<<<<<< HEAD
};
=======
}
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
