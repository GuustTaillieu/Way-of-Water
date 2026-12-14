import * as React from "react"
import { cn } from "@/features/shared/lib/utils"

const DEFAULT_CREST_FRAME_BASE = "/sanctuary/crest-frame"

export type ArtworkPictureProps = Omit<
  React.ComponentPropsWithoutRef<"img">,
  "src" | "srcSet"
> & {
  srcBase: string
  fallbackExt?: "jpg" | "png"
  pictureClassName?: string
}

function ArtworkPicture({
  srcBase,
  fallbackExt = "jpg",
  alt = "",
  pictureClassName,
  className,
  ...imgProps
}: ArtworkPictureProps) {
  return (
    <picture className={cn("block size-full", pictureClassName)}>
      <source srcSet={`${srcBase}.avif`} type="image/avif" />
      <source srcSet={`${srcBase}.webp`} type="image/webp" />
      <img
        src={`${srcBase}.${fallbackExt}`}
        alt={alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={cn("size-full object-cover", className)}
        {...imgProps}
      />
    </picture>
  )
}

export type CrestFrameProps = React.ComponentPropsWithoutRef<"div"> & {
  /** Base path without extension (e.g. `/sanctuary/topic-taoist`) to load `.avif`, `.webp`, and fallback extension. */
  srcBase?: string
  fallbackExt?: "jpg" | "png"
  alt?: string
  frameBase?: string | null
  children?: React.ReactNode
}

function CrestFrame({
  srcBase,
  fallbackExt = "jpg",
  alt = "",
  frameBase = DEFAULT_CREST_FRAME_BASE,
  className,
  children,
  ...props
}: CrestFrameProps) {
  return (
    <div
      data-slot="crest-frame"
      className={cn("relative aspect-square shrink-0 select-none", className)}
      {...props}
    >
      <div className="absolute inset-[10.8%] overflow-hidden rounded-full bg-[#121032] shadow-[inset_0_0_10px_rgba(3,3,16,0.52)]">
        {srcBase ? (
          <ArtworkPicture
            srcBase={srcBase}
            fallbackExt={fallbackExt}
            alt={alt}
            className="scale-[1.16] transition-transform duration-500 ease-out group-hover/card:scale-[1.22]"
          />
        ) : (
          children
        )}
      </div>

      {frameBase ? (
        <picture
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block size-full drop-shadow-[0_3px_10px_rgba(3,3,16,0.52)]"
        >
          <source srcSet={`${frameBase}.webp`} type="image/webp" />
          <img
            src={`${frameBase}.png`}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            className="size-full object-contain"
          />
        </picture>
      ) : null}
    </div>
  )
}

export { ArtworkPicture, CrestFrame }
