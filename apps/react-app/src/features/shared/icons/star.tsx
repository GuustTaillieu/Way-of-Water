import { HugeiconsIcon, type HugeiconsIconProps } from "@hugeicons/react"
import { GoogleGeminiIcon } from "@hugeicons/core-free-icons"
import { cn } from "@/features/shared/lib/utils"

export type StarIconProps = Omit<HugeiconsIconProps, "icon">

/** Filled four-point star backed by Hugeicons `GoogleGeminiIcon`. */
export function StarIcon({ className, strokeWidth = 0.75, ...props }: StarIconProps) {
  return (
    <HugeiconsIcon
      icon={GoogleGeminiIcon}
      fill="currentColor"
      strokeWidth={strokeWidth}
      aria-hidden="true"
      className={cn(
        "size-3.5 shrink-0 text-(--brass-bright) drop-shadow-[0_0_8px_rgba(224,192,138,0.45)]",
        className
      )}
      {...props}
    />
  )
}
