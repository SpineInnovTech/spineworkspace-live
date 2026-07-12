import Image from "next/image";

export function CloudinaryImage({ src, alt, width, height }: { src: string; alt: string; width?: number; height?: number }) {
  return <Image src={src} alt={alt} width={width || 400} height={height || 300} />;
}
