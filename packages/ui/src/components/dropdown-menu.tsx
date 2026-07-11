<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/dropdown-menu.tsx
=======
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
'use client'

import * as React from 'react'
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu'
import { CheckIcon, ChevronRightIcon, CircleIcon } from 'lucide-react'

import { cn } from '../utils'
<<<<<<< HEAD
=======
"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu@2.1.6";
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react@0.487.0";

import { cn } from "./utils";
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/dropdown-menu.tsx
=======
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688

function DropdownMenu({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
<<<<<<< HEAD
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />;
=======
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function DropdownMenuPortal({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return (
    <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function DropdownMenuTrigger({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return (
    <DropdownMenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      {...props}
    />
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function DropdownMenuContent({
  className,
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        className={cn(
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/dropdown-menu.tsx
          'bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border p-1 shadow-md',
=======
          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border p-1 shadow-md",
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/dropdown-menu.tsx
=======
          'bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border p-1 shadow-md',
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
          className,
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function DropdownMenuGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return (
    <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function DropdownMenuItem({
  className,
  inset,
  variant = 'default',
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/dropdown-menu.tsx
  inset?: boolean
  variant?: 'default' | 'destructive'
=======
  inset?: boolean;
  variant?: "default" | "destructive";
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/dropdown-menu.tsx
=======
  inset?: boolean
  variant?: 'default' | 'destructive'
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "focus:bg-accent focus:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:!text-destructive [&_svg:not([class*='text-'])]:text-muted-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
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

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(
        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      checked={checked}
      {...props}
    >
      <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon className="size-4" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function DropdownMenuRadioGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return (
    <DropdownMenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) {
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(
        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <CircleIcon className="size-2 fill-current" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & {
<<<<<<< HEAD
  inset?: boolean;
=======
  inset?: boolean
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/dropdown-menu.tsx
        'px-2 py-1.5 text-sm font-medium data-[inset]:pl-8',
=======
        "px-2 py-1.5 text-sm font-medium data-[inset]:pl-8",
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/dropdown-menu.tsx
=======
        'px-2 py-1.5 text-sm font-medium data-[inset]:pl-8',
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

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn('bg-border -mx-1 my-1 h-px', className)}
      {...props}
    />
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/dropdown-menu.tsx
        'text-muted-foreground ml-auto text-xs tracking-widest',
=======
        "text-muted-foreground ml-auto text-xs tracking-widest",
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/dropdown-menu.tsx
=======
        'text-muted-foreground ml-auto text-xs tracking-widest',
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

function DropdownMenuSub({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
<<<<<<< HEAD
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />;
=======
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & {
<<<<<<< HEAD
  inset?: boolean;
=======
  inset?: boolean
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/dropdown-menu.tsx
        "focus:bg-accent focus:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
=======
        "focus:bg-accent focus:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground flex cursor-default items-center rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[inset]:pl-8",
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/dropdown-menu.tsx
=======
        "focus:bg-accent focus:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto size-4" />
    </DropdownMenuPrimitive.SubTrigger>
<<<<<<< HEAD
  );
=======
  )
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
}

function DropdownMenuSubContent({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  return (
    <DropdownMenuPrimitive.SubContent
      data-slot="dropdown-menu-sub-content"
      className={cn(
<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/dropdown-menu.tsx
        'bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden rounded-md border p-1 shadow-lg',
=======
        "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden rounded-md border p-1 shadow-lg",
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/dropdown-menu.tsx
=======
        'bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden rounded-md border p-1 shadow-lg',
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

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
<<<<<<< HEAD
};
=======
}
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
