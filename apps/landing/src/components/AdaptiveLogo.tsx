interface AdaptiveLogoProps {
  className?: string;
  alt?: string;
}

const AdaptiveLogo = ({ className = 'h-8 w-auto', alt = 'IntegrateWise' }: AdaptiveLogoProps) => {
  return <img src="/logo-primary.svg" alt={alt} className={className} />;
};

export default AdaptiveLogo;
