<<<<<<< HEAD:packages/ui/src/components/skeleton.tsx
import { cn } from '../utils'
=======
import { cn } from "./utils";
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/skeleton.tsx

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn('bg-accent animate-pulse rounded-md', className)}
      {...props}
    />
  );
}

export { Skeleton };
