import { useState } from "react";

interface AdaptiveLogoProps {
  className?: string;
  alt?: string;
}

/**
 * AdaptiveLogo - Renders the IntegrateWise logo with fallback
 * 
 * Falls back to text-based logo if SVG fails to load
 * Ensures brand consistency even with missing assets
 */
export default function AdaptiveLogo({
  className = "h-8 w-auto",
  alt = "IntegrateWise",
}: AdaptiveLogoProps) {
  const [hasError, setHasError] = useState(false);

  // Text-based fallback logo
  if (hasError) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
          <span className="text-white font-bold text-sm">IW</span>
        </div>
        <span className="font-display font-bold text-iw-text text-lg tracking-tight">
          IntegrateWise
        </span>
      </div>
    );
  }

  return (
    <img 
      src="/logo-primary.svg" 
      alt={alt} 
      className={className}
      onError={() => setHasError(true)}
    />
  );
}
