interface AdaptiveLogoProps {
  className?: string;
  alt?: string;
}

export default function AdaptiveLogo({
  className = "h-8 w-auto",
  alt = "IntegrateWise",
}: AdaptiveLogoProps) {
  return <img src="/logo-primary.svg" alt={alt} className={className} />;
}
