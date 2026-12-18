import { useAtomSet, useAtomValue } from "@effect/atom-react"
import { AsyncResult } from "effect/reactivity"
import { Option } from "effect"
import { useMatch } from "@tanstack/react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowDown01Icon,
  Compass01Icon,
  Login01Icon,
  Logout01Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons"
import { authActionAtom } from "@/atoms/auth"
import { Avatar } from "@/features/shared/components/avatar"
import { Badge } from "@/features/shared/components/badge"
import { Button } from "@/features/shared/components/button"
import { DropdownMenu } from "@/features/shared/components/dropdown-menu"
import { usePageTransitionNavigate } from "@/features/shared/lib/page-transition"
import { openAuthDialog, authDialogAtom } from "@/features/auth/atoms/auth-dialog"
import {
  getViewerInitials,
  getViewerPlanLabel,
  viewerAtom,
} from "@/features/auth/atoms/viewer"

export function AccountMenu({
  compact = false,
}: {
  readonly compact?: boolean
}) {
  const viewerResult = useAtomValue(viewerAtom)
  const viewer = Option.getOrUndefined(AsyncResult.value(viewerResult))
  const setAuthDialog = useAtomSet(authDialogAtom)
  const runAuth = useAtomSet(authActionAtom, { mode: "promise" })
  const transitionTo = usePageTransitionNavigate()
  const isHomeRoute = Boolean(useMatch({ from: "/", shouldThrow: false }))

  if (!viewer || viewer._tag === "AnonymousUser") {
    return (
      <Button
        size={compact ? "xs" : "sm"}
        variant="flare"
        onClick={() => setAuthDialog(openAuthDialog("signin"))}
      >
        {compact ? (
          <>
            <Button.Icon preset="slide-right">
              <HugeiconsIcon icon={Login01Icon} strokeWidth={1.75} />
            </Button.Icon>
            Sign in
          </>
        ) : (
          <>
            Sign in
            <Button.Icon preset="slide-right">
              <HugeiconsIcon icon={Login01Icon} strokeWidth={1.75} />
            </Button.Icon>
          </>
        )}
      </Button>
    )
  }

  const planLabel = getViewerPlanLabel(viewer)
  const hasPaidPlan = viewer._tag === "UserWithSubscription"

  const scrollToHomeSection = async (id: string) => {
    if (isHomeRoute) {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" })
      return
    }
    await transitionTo({ to: "/" })
    window.setTimeout(() => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 120)
  }

  return (
    <DropdownMenu>
      <DropdownMenu.Trigger
        aria-label={`Account menu for ${viewer.displayName}`}
        render={
          <Button
            variant="outline"
            size={compact ? "xs" : "sm"}
            className="gap-2 pr-2.5 pl-1.5"
          />
        }
      >
        <Avatar variant="brass" size="xs">
          <Avatar.Fallback>{getViewerInitials(viewer.displayName)}</Avatar.Fallback>
        </Avatar>
        {!compact ? (
          <span className="max-w-28 truncate text-xs font-medium text-foreground">
            {viewer.displayName}
          </span>
        ) : null}
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={14}
          strokeWidth={1.75}
          className="text-muted-foreground"
        />
      </DropdownMenu.Trigger>

      <DropdownMenu.Content align="end" sideOffset={10}>
        <DropdownMenu.Group>
          <div className="flex flex-col gap-2 px-3 py-2.5">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-foreground">
                {viewer.displayName}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {viewer.email}
              </span>
            </div>
            <Badge
              variant={hasPaidPlan ? "default" : "outline"}
              size="xs"
            >
              {planLabel}
            </Badge>
          </div>
        </DropdownMenu.Group>

        <DropdownMenu.Separator />

        <DropdownMenu.Item
          onSelect={() => void scrollToHomeSection("popular-topics")}
        >
          <HugeiconsIcon icon={Compass01Icon} strokeWidth={1.75} />
          Sanctuary
        </DropdownMenu.Item>

        <DropdownMenu.Item
          onSelect={() => void scrollToHomeSection("membership")}
        >
          <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.75} />
          Membership
        </DropdownMenu.Item>

        <DropdownMenu.Separator />

        <DropdownMenu.Item
          variant="destructive"
          onSelect={() => runAuth({ kind: "signOut" })}
        >
          <HugeiconsIcon icon={Logout01Icon} strokeWidth={1.75} />
          Sign out
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu>
  )
}
