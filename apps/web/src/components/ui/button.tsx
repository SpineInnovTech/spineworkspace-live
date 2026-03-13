import * as React from "react";
import { Slot } from "@radix-ui/react-slot@1.1.2";
import { cva, type VariantProps } from "class-variance-authority@0.7.1";

import { cn } from "./utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: "bg-iw-primary text-white hover:bg-iw-primary-dark shadow-sm",
        primary: "bg-iw-primary text-white hover:bg-iw-primary-dark shadow-sm",
        destructive:
          "bg-iw-pink text-white hover:bg-iw-pink-dark shadow-sm focus-visible:ring-iw-pink/20 dark:focus-visible:ring-iw-pink/40",
        outline:
          "border border-slate-200 bg-transparent text-slate-700 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800",
        secondary:
          "border border-iw-blue-100 bg-white text-iw-blue-deep hover:bg-iw-blue-50 hover:text-iw-primary shadow-sm transition-colors",
        ghost:
          "hover:bg-iw-blue-50 hover:text-iw-blue-deep text-slate-600 transition-colors",
        quiet:
          "hover:bg-iw-blue-50 hover:text-iw-blue-deep text-slate-600 transition-colors",
        link: "text-iw-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 min-h-[44px] min-w-[44px] px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 min-h-[44px] min-w-[44px] rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 min-h-[44px] min-w-[44px] rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9 min-h-[44px] min-w-[44px] rounded-md",
        touch: "h-11 min-h-[44px] min-w-[44px] rounded-md px-4 has-[>svg]:px-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
