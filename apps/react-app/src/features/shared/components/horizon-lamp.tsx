import * as React from "react"
import { Separator as SeparatorPrimitive } from "@ui-sdk/react/separator"
import { cn } from "@/features/shared/lib/utils"

function HorizonLampRoot({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="horizon-lamp"
      className={cn("relative isolate flex w-full flex-col items-center", className)}
      {...props}
    >
      {children}
    </div>
  )
}

function HorizonLampLine({
  className,
  children,
}: {
  readonly className?: string
  readonly children?: React.ReactNode
}) {
  return (
    <div
      data-slot="horizon-lamp-track"
      className={cn(
        "relative flex min-h-24 w-full items-center justify-center sm:min-h-28",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-36 w-[min(100%,46rem)] -translate-x-1/2 overflow-hidden sm:h-40"
      >
        <div className="h-full w-full bg-[radial-gradient(62%_100%_at_50%_0%,rgba(224,192,138,0.28)_0%,rgba(128,104,204,0.11)_46%,transparent_78%)]" />
      </div>

      <SeparatorPrimitive
        decorative
        orientation="horizontal"
        className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[linear-gradient(90deg,transparent_0%,rgba(224,192,138,0.22)_18%,rgba(246,227,176,0.78)_50%,rgba(224,192,138,0.22)_82%,transparent_100%)] shadow-[0_0_14px_rgba(224,192,138,0.22)]"
      />

      {children}
    </div>
  )
}

function HorizonLampMedallion({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="horizon-lamp-medallion"
      className={cn("relative z-10 flex shrink-0 items-center justify-center", className)}
      {...props}
    >
      {children}
    </div>
  )
}

function HorizonLampContent({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="horizon-lamp-content"
      className={cn(
        "relative z-10 flex flex-col items-center gap-1.5 text-center",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

const HorizonLamp = Object.assign(HorizonLampRoot, {
  Line: HorizonLampLine,
  Medallion: HorizonLampMedallion,
  Content: HorizonLampContent,
})

export {
  HorizonLamp,
  HorizonLampContent,
  HorizonLampLine,
  HorizonLampMedallion,
}
