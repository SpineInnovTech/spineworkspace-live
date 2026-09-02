import Link from "next/link";

// Only import Clerk's SignIn when the publishable key is present.
// Without it the component crashes because it calls useSession outside ClerkProvider.
const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

let ClerkSignIn: React.ComponentType | null = null;
if (clerkKey) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  ClerkSignIn = require("@clerk/nextjs").SignIn;
}

export default function SignInPage() {
  if (!clerkKey || !ClerkSignIn) {
    // No Clerk configured — show a simple redirect to the main workspace
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background">
        <p className="text-sm text-muted-foreground">Authentication is not configured.</p>
        <Link
          href="/"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Go to workspace
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <ClerkSignIn />
    </div>
  );
}
