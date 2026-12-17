import * as React from "react"
import { Button, type ButtonProps } from "@/features/shared/components/button"
import { Card, type CardProps } from "@/features/shared/components/card"
import { ArchFrame, type CrestFrameProps } from "@/features/shared/components/crest-frame"
import { cn } from "@/features/shared/lib/utils"

export type TeacherCardProps = CardProps

function TeacherCardRoot({
  interactive = true,
  className,
  children,
  ...props
}: TeacherCardProps) {
  return (
    <Card
      interactive={interactive}
      className={cn("items-center px-6 py-7 text-center sm:px-7 sm:py-8", className)}
      {...props}
    >
      {children}
    </Card>
  )
}

function TeacherCardArch({ className, ...props }: CrestFrameProps) {
  return <ArchFrame className={cn("size-36 sm:size-40", className)} {...props} />
}

function TeacherCardBody({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="teacher-card-body"
      className={cn("flex flex-col items-center gap-1 pt-2", className)}
      {...props}
    />
  )
}

function TeacherCardTitle({ className, ...props }: React.ComponentPropsWithoutRef<"h3">) {
  return (
    <h3
      data-slot="teacher-card-title"
      className={cn(
        "font-serif text-xl leading-snug text-foreground transition-colors duration-250 group-hover/card:text-[#f6e3b0] sm:text-2xl",
        className
      )}
      {...props}
    />
  )
}

function TeacherCardSubtitle({ className, ...props }: React.ComponentPropsWithoutRef<"p">) {
  return (
    <p
      data-slot="teacher-card-subtitle"
      className={cn("text-xs leading-relaxed text-muted-foreground sm:text-sm", className)}
      {...props}
    />
  )
}

function TeacherCardBio({ className, ...props }: React.ComponentPropsWithoutRef<"p">) {
  return (
    <p
      data-slot="teacher-card-bio"
      className={cn("mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  )
}

export type TeacherCardActionProps = ButtonProps

function TeacherCardAction({
  variant = "plain",
  className,
  children,
  ...props
}: TeacherCardActionProps) {
  return (
    <Button
      variant={variant}
      data-slot="teacher-card-action"
      className={cn(
        "static mt-3 text-xs font-medium text-muted-foreground focus-visible:border-transparent focus-visible:ring-0 active:not-aria-[haspopup]:translate-y-0",
        "after:absolute after:inset-0 after:rounded-[inherit] after:content-['']",
        "group-hover/card:text-[#f6e3b0] focus-visible:text-[#f6e3b0]",
        className
      )}
      {...props}
    >
      {children}
    </Button>
  )
}

const TeacherCard = Object.assign(TeacherCardRoot, {
  Arch: TeacherCardArch,
  Body: TeacherCardBody,
  Title: TeacherCardTitle,
  Subtitle: TeacherCardSubtitle,
  Bio: TeacherCardBio,
  Action: TeacherCardAction,
})

export {
  TeacherCard,
  TeacherCardAction,
  TeacherCardArch,
  TeacherCardBio,
  TeacherCardBody,
  TeacherCardSubtitle,
  TeacherCardTitle,
}
