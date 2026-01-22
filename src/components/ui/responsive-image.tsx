import { ImgHTMLAttributes, forwardRef } from "react";

interface ResponsiveImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
}

/**
 * ResponsiveImage component that adds proper loading, decoding,
 * and sizing attributes for optimal image delivery.
 */
export const ResponsiveImage = forwardRef<HTMLImageElement, ResponsiveImageProps>(
  ({ src, alt, sizes, priority = false, className, width, height, ...props }, ref) => {
    return (
      <img
        ref={ref}
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        className={className}
        {...props}
      />
    );
  }
);

ResponsiveImage.displayName = "ResponsiveImage";
