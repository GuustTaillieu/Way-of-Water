import { Atom } from "effect/reactivity"

export type AuthMode = "signin" | "signup"

export type AuthDialogState = {
  readonly open: boolean
  readonly mode: AuthMode
  readonly reason?: string
}

export const authDialogAtom = Atom.make<AuthDialogState>({
  open: false,
  mode: "signin",
})

export function openAuthDialog(mode: AuthMode = "signin", reason?: string): AuthDialogState {
  return { open: true, mode, reason }
}

export function closeAuthDialog(prev: AuthDialogState): AuthDialogState {
  return { ...prev, open: false, reason: undefined }
}
