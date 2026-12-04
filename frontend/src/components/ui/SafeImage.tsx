import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";
import { resolveImage } from "@/lib/format";

interface SafeImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src: string | null | undefined;
  alt: string;
}

export function SafeImage({ src, alt, className, ...rest }: SafeImageProps) {
  const [current, setCurrent] = useState(() => resolveImage(src));

  useEffect(() => {
    setCurrent(resolveImage(src));
  }, [src]);

  return (
    <img
      {...rest}
      src={current}
      alt={alt}
      loading="lazy"
      className={cn(className)}
      onError={() => {
        if (current !== "/placeholder.svg") setCurrent("/placeholder.svg");
      }}
    />
  );
}
