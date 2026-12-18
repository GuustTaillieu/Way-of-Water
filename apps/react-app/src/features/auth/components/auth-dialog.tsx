import { useState, type FormEvent } from "react"
import { useAtom, useAtomSet } from "@effect/atom-react"
import { Cause, Exit, Option } from "effect"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  AlertCircleIcon,
  ArrowRight02Icon,
  Loading03Icon,
  MoonStarIcon,
  ViewIcon,
  ViewOffIcon,
} from "@hugeicons/core-free-icons"
import { authActionAtom, type AuthAction } from "@/atoms/auth"
import { Button } from "@/features/shared/components/button"
import { Dialog } from "@/features/shared/components/dialog"
import { Field } from "@/features/shared/components/field"
import { Input } from "@/features/shared/components/input"
import { Tabs } from "@/features/shared/components/tabs"
import {
  authDialogAtom,
  closeAuthDialog,
  type AuthMode,
} from "@/features/auth/atoms/auth-dialog"
import { validateSignIn, validateSignUp } from "@/features/auth/lib/validation"

type AuthFieldName = "name" | "email" | "password"
type AuthFieldErrors = Partial<Record<AuthFieldName, string>>

export function AuthDialog() {
  const [dialog, setDialog] = useAtom(authDialogAtom)
  const runAuth = useAtomSet(authActionAtom, { mode: "promiseExit" })

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [shakeCount, setShakeCount] = useState(0)

  const clearErrors = () => {
    setFieldErrors({})
    setServerError(null)
  }

  const clearFieldError = (field: AuthFieldName) => {
    setServerError(null)
    setFieldErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev
    )
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setDialog(closeAuthDialog)
      clearErrors()
      setIsSubmitting(false)
      return
    }
    setDialog((prev) => ({ ...prev, open: true }))
  }

  const handleModeChange = (nextMode: AuthMode | null) => {
    if (!nextMode || nextMode === dialog.mode) return
    clearErrors()
    setDialog((prev) => ({ ...prev, mode: nextMode }))
  }

  const submitAuth = async (action: AuthAction, fallbackMessage: string) => {
    setFieldErrors({})
    setIsSubmitting(true)
    const exit = await runAuth(action)
    setIsSubmitting(false)

    if (Exit.isSuccess(exit)) {
      setPassword("")
      setDialog(closeAuthDialog)
      return
    }

    const errorMessage = Option.getOrElse(
      Option.map(Cause.findErrorOption(exit.cause), (error) => error.message),
      () => fallbackMessage
    )
    setServerError(errorMessage)
    setShakeCount((count) => count + 1)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    setServerError(null)

    if (dialog.mode === "signin") {
      const validation = validateSignIn({ email, password })
      if (!validation.ok) {
        setFieldErrors(validation.fieldErrors)
        setServerError(validation.formError ?? null)
        setShakeCount((count) => count + 1)
        return
      }

      await submitAuth(
        {
          kind: "signIn",
          email: validation.data.email,
          password: validation.data.password,
        },
        "Unable to sign in right now."
      )
      return
    }

    const validation = validateSignUp({ name, email, password })
    if (!validation.ok) {
      setFieldErrors(validation.fieldErrors)
      setServerError(validation.formError ?? null)
      setShakeCount((count) => count + 1)
      return
    }

    await submitAuth(
      {
        kind: "signUp",
        name: validation.data.name,
        email: validation.data.email,
        password: validation.data.password,
      },
      "Unable to create your account right now."
    )
  }

  const isSignUp = dialog.mode === "signup"

  return (
    <Dialog open={dialog.open} onOpenChange={handleOpenChange}>
      <Dialog.Content size="default" variant="sanctuary">
        <Dialog.Header className="items-center pr-0 text-center">
          <div className="mb-1 inline-flex size-10 items-center justify-center rounded-full border border-[rgba(224,192,138,0.28)] bg-[rgba(224,192,138,0.1)] shadow-[0_0_20px_rgba(224,192,138,0.16)]">
            <HugeiconsIcon
              icon={MoonStarIcon}
              color="var(--brass-bright)"
              size={18}
            />
          </div>
          <Dialog.Title>
            {isSignUp ? "Enter the sanctuary" : "Welcome back"}
          </Dialog.Title>
          <Dialog.Description>
            {dialog.reason ??
              (isSignUp
                ? "Create your Moonwell account to save practices and keep your rhythm."
                : "Sign in to return to your practices and community reflections.")}
          </Dialog.Description>
        </Dialog.Header>

        <Tabs
          value={dialog.mode}
          onValueChange={handleModeChange}
          variant="pill"
          className="items-center"
        >
          <Tabs.List aria-label="Authentication mode">
            <Tabs.Tab value="signin">Sign in</Tabs.Tab>
            <Tabs.Tab value="signup">Create account</Tabs.Tab>
            <Tabs.Indicator />
          </Tabs.List>
        </Tabs>

        <form noValidate onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
          <Field.Group>
            {isSignUp ? (
              <Field name="name" invalid={Boolean(fieldErrors.name)}>
                <Field.Label>Name</Field.Label>
                <Input
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onValueChange={(next) => {
                    setName(next)
                    clearFieldError("name")
                  }}
                />
                {fieldErrors.name ? (
                  <Field.Error match>{fieldErrors.name}</Field.Error>
                ) : null}
              </Field>
            ) : null}

            <Field name="email" invalid={Boolean(fieldErrors.email)}>
              <Field.Label>Email</Field.Label>
              <Input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onValueChange={(next) => {
                  setEmail(next)
                  clearFieldError("email")
                }}
              />
              {fieldErrors.email ? (
                <Field.Error match>{fieldErrors.email}</Field.Error>
              ) : null}
            </Field>

            <Field name="password" invalid={Boolean(fieldErrors.password)}>
              <Field.Label>Password</Field.Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  placeholder={isSignUp ? "At least 8 characters" : "Your password"}
                  value={password}
                  onValueChange={(next) => {
                    setPassword(next)
                    clearFieldError("password")
                  }}
                  className="pr-11"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-1.5 my-auto inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <HugeiconsIcon
                    icon={showPassword ? ViewOffIcon : ViewIcon}
                    size={16}
                    strokeWidth={1.75}
                  />
                </button>
              </div>
              {fieldErrors.password ? (
                <Field.Error match>{fieldErrors.password}</Field.Error>
              ) : isSignUp ? (
                <Field.Description>
                  Must be at least 8 characters long.
                </Field.Description>
              ) : null}
            </Field>
          </Field.Group>

          {serverError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-destructive/35 bg-destructive/10 px-3.5 py-2.5 text-xs leading-relaxed text-destructive"
            >
              <HugeiconsIcon
                icon={AlertCircleIcon}
                size={16}
                strokeWidth={1.75}
                className="mt-0.5 shrink-0"
              />
              <span>{serverError}</span>
            </div>
          ) : null}

          <Button
            type="submit"
            variant="default"
            size="lg"
            disabled={isSubmitting}
            status={isSubmitting ? "pending" : "idle"}
            pendingAnnouncement={
              isSignUp ? "Creating your account" : "Signing in"
            }
            className="mt-1 w-full justify-center"
          >
            <Button.Shake when={shakeCount} intensity="medium" />
            <Button.When status={["idle", "error", "success"]}>
              {isSignUp ? "Create account" : "Sign in"}
              <Button.Icon preset="slide-right">
                <HugeiconsIcon icon={ArrowRight02Icon} strokeWidth={1.75} />
              </Button.Icon>
            </Button.When>
            <Button.When status="pending">
              <HugeiconsIcon
                icon={Loading03Icon}
                strokeWidth={1.75}
                className="animate-spin"
              />
              {isSignUp ? "Creating account..." : "Signing in..."}
            </Button.When>
          </Button>
        </form>
      </Dialog.Content>
    </Dialog>
  )
}
