"use client";

import { useEffect, useState } from "react";

interface SafeImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src?: string | null;
  fallback?: string;
}

// Renders an <img> with a local fallback whenever the source is missing or fails to load.
export default function SafeImage({
  src,
  alt = "",
  fallback = "/images/listing-placeholder.svg",
  className,
  onError,
  ...rest
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const finalSrc = !src || failed ? fallback : src;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...rest}
      src={finalSrc}
      alt={alt}
      className={className}
      onError={(event) => {
        onError?.(event);
        if (!failed && src) setFailed(true);
      }}
    />
  );
}
