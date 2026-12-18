import type { AuthenticatedViewer } from "@repo/domain"
import { UsersClient } from "@/atoms/rpc"

const viewerKeys = ["viewer"]

export const viewerAtom = UsersClient.query(
  "getCurrentViewer",
  undefined,
  { reactivityKeys: viewerKeys }
)

export function getViewerInitials(displayName: string): string {
  const parts = displayName
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  const first = parts[0]
  if (!first) return "M"
  const last = parts[parts.length - 1]
  if (!last || parts.length === 1) return first.slice(0, 2).toUpperCase()
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
}

export function getViewerPlanLabel(viewer: AuthenticatedViewer): string {
  if (viewer._tag !== "UserWithSubscription") return "Member"

  const planId = viewer.activeSubscription.planId
  if (planId === "soul") return "Soul Member"
  if (planId === "spirit") return "Spirit Member"
  return `${planId.slice(0, 1).toUpperCase()}${planId.slice(1)}`
}
