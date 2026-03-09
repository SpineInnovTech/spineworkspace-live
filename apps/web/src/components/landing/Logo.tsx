import { Link } from "react-router";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`font-semibold text-foreground no-underline ${className}`}>
      <img src="/logo-icon.svg" alt="" className="h-8 w-8 inline-block mr-2 align-middle" />
      <span className="align-middle">IntegrateWise</span>
    </Link>
  );
}

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <img src="/logo-icon.svg" alt="IntegrateWise" className={className} />
  );
}
