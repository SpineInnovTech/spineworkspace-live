import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border/40 bg-card/30 py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 text-xs text-muted-foreground">
        <p>© {new Date().getFullYear()} IntegrateWise. All rights reserved.</p>
        <div className="flex gap-4">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <Link href="/docs" className="hover:text-foreground transition-colors">
            Documentation
          </Link>
          <Link href="/resources/changelog" className="hover:text-foreground transition-colors">
            Changelog
          </Link>
          <Link href="/resources/blog" className="hover:text-foreground transition-colors">
            Blog
          </Link>
          <Link href="/privacy" className="hover:underline">
            Privacy
          </Link>
          <Link href="/terms" className="hover:underline">
            Terms
          </Link>
          <Link href="/security" className="hover:underline">
            Security
          </Link>
        </div>
      </div>
    </footer>
  );
}
