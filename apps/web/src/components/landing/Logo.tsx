import { Link } from "react-router";

type LogoProps = {
  className?: string;
  variant?: "full" | "mark";
  width?: number;
  height?: number;
};

export function Logo({ className = "", variant = "full", width, height }: LogoProps) {
  const computedHeight = height ?? (width ? Math.round((width * 76) / 160) : 32);
  const computedWidth = width ?? (variant === "full" ? 160 : 32);

  return (
    <Link to="/" className={`inline-flex items-center gap-2 font-semibold text-foreground no-underline ${className}`}>
      {variant === "mark" ? (
        <img
          src="/logo-icon.svg"
          alt="IntegrateWise Icon"
          width={computedWidth}
          height={computedHeight}
          className="inline-block align-middle"
        />
      ) : (
        <>
          <img
            src="/logo-icon.svg"
            alt="IntegrateWise Icon"
            width={32}
            height={32}
            className="inline-block align-middle"
          />
          <span className="align-middle text-xl tracking-tight">IntegrateWise</span>
        </>
      )}
    </Link>
  );
}

export function LogoMark({
  className = "",
  size = 48,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <img
      src="/logo-icon.svg"
      alt="IntegrateWise Mark"
      width={size}
      height={size}
      className={className}
    />
  );
}
