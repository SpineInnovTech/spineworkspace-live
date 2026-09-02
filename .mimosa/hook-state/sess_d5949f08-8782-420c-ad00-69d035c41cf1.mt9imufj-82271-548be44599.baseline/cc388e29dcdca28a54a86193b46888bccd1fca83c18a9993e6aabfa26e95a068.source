import Link from "next/link";

const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

let ClerkSignUp: React.ComponentType | null = null;
if (clerkKey) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  ClerkSignUp = require("@clerk/nextjs").SignUp;
}

export default function SignUpPage() {
  if (!clerkKey || !ClerkSignUp) {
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
      <ClerkSignUp />
    </div>
  );
}
