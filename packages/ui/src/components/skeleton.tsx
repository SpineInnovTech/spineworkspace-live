<<<<<<< HEAD
<<<<<<< HEAD:packages/ui/src/components/skeleton.tsx
import { cn } from '../utils'
=======
import { cn } from "./utils";
>>>>>>> origin/marketing:integratewise-complete/apps/web/src/components/ui/skeleton.tsx
=======
import { cn } from '../utils'
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn('bg-accent animate-pulse rounded-md', className)}
      {...props}
    />
<<<<<<< HEAD
  );
}

export { Skeleton };
=======
  )
}

export { Skeleton }
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
