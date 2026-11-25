"use client";

import React, { useState } from "react";
import Image from "next/image";
import { NeutralFallbackImage } from "./NeutralFallbackImage";

export interface CardImageMediaProps {
  src?: string | null;
  alt: string;
  category?: string;
  module?: string;
  fill?: boolean;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function CardImageMedia({
  src,
  alt,
  category,
  module,
  className = "object-cover group-hover:scale-105 transition-transform duration-500",
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw",
  priority = false,
}: CardImageMediaProps) {
  const [hasError, setHasError] = useState(false);

  const isInvalid =
    !src ||
    typeof src !== "string" ||
    !src.trim() ||
    src.includes("/placeholders/") ||
    src.endsWith(".svg");

  if (isInvalid || hasError) {
    return (
      <NeutralFallbackImage
        title={alt}
        category={category}
        module={module}
        className="w-full h-full min-h-[140px]"
      />
    );
  }

  return (
    <Image
      src={src.trim()}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      priority={priority}
      onError={() => setHasError(true)}
    />
  );
}

export default CardImageMedia;
