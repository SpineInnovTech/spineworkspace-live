import { useEffect, useState } from 'react';

interface AdaptiveLogoProps {
  className?: string;
  alt?: string;
}

const parseRgb = (value: string): [number, number, number] | null => {
  const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
};

const isDarkColor = (rgb: [number, number, number]) => {
  const [r, g, b] = rgb;
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance < 0.5;
};

const detectDarkSurface = () => {
  const rootBg = getComputedStyle(document.documentElement).backgroundColor;
  const bodyBg = getComputedStyle(document.body).backgroundColor;

  const bodyRgb = parseRgb(bodyBg);
  if (bodyRgb) return isDarkColor(bodyRgb);

  const rootRgb = parseRgb(rootBg);
  if (rootRgb) return isDarkColor(rootRgb);

  return true;
};

const AdaptiveLogo = ({ className = 'h-8 w-auto', alt = 'IntegrateWise' }: AdaptiveLogoProps) => {
  const [darkSurface, setDarkSurface] = useState(true);

  useEffect(() => {
    const update = () => setDarkSurface(detectDarkSurface());

    update();
    window.addEventListener('resize', update);

    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });

    return () => {
      window.removeEventListener('resize', update);
      observer.disconnect();
    };
  }, []);

  const src = '/logo-primary.svg';
  const adaptiveClassName = darkSurface ? `${className} brightness-[1.9] contrast-125` : className;

  return <img src={src} alt={alt} className={adaptiveClassName} />;
};

export default AdaptiveLogo;
