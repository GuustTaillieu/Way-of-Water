import { useState, type SubmitEventHandler } from "react"
import { useAtom } from "@effect/atom-react"
import { Exit, Option } from "effect"
import { AsyncResult, Atom } from "effect/reactivity"
import {
  Alert,
  Button,
  Card,
  Chip,
  FieldError,
  Input,
  Label,
  Spinner,
  Tabs,
  TextField,
} from "@heroui/react"
import { SigninPayloadSchema, SignupPayloadSchema } from "@repo/domain"
import { authActionAtom } from "@/atoms"
import { authClient } from "@/lib/auth-client"
import { validateWithSchema } from "../features/shared/lib/validateSchema"

export function AuthPanel({ onSessionChanged }: { readonly onSessionChanged: () => void }) {
  const session = authClient.useSession()
  const [authResult, runAuthAction] = useAtom(authActionAtom, { mode: "promiseExit" })

  const [mode, setMode] = useState<"signin" | "signup">("signin")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fieldErrors, setFieldErrors] = useState<Readonly<Record<string, readonly string[]>>>({})

  const submitting = AsyncResult.isWaiting(authResult)
  const errorMessage = Option.getOrNull(
    Option.map(AsyncResult.error(authResult), (err) => err.message)
  )

  const refreshAfterAuth = async () => {
    await session.refetch()
    onSessionChanged()
  }

  const submitAuth = async (
    action: Parameters<typeof runAuthAction>[0],
    clearPassword: boolean
  ) => {
    const exit = await runAuthAction(action)
    if (Exit.isSuccess(exit)) {
      if (clearPassword) {
        setPassword("")
      }
      await refreshAfterAuth()
    }
  }

  const handleSignIn: SubmitEventHandler = async (event) => {
    event.preventDefault()
    const res = await validateWithSchema(SigninPayloadSchema, { email, password })
    if (res.ok) {
      void submitAuth({ kind: "signIn", email, password }, true)
    } else {
      setFieldErrors(res.fieldErrors)
    }
  }
  
  const handleSignUp: SubmitEventHandler = async (event) => {
    event.preventDefault()
    const res = await validateWithSchema(SignupPayloadSchema, { name, email, password })
    if (res.ok) {
      void submitAuth({ kind: "signUp", name, email, password }, true)
    } else {
      setFieldErrors(res.fieldErrors)
    }
  }

  const handleSignOut = () => {
    void submitAuth({ kind: "signOut" }, false)
  }

  if (session.isPending) {
    return (
      <Card>
        <Card.Content className="flex flex-row items-center gap-3 py-4">
          <Spinner size="sm" />
          <span className="text-sm text-muted">Checking session…</span>
        </Card.Content>
      </Card>
    )
  }

  if (session.data?.user) {
    const { user } = session.data
    return (
      <Card>
        <Card.Header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Card.Title className="text-base">{user.name}</Card.Title>
              <Chip size="sm" variant="soft" color="accent">
                <Chip.Label>Role: {user.role}</Chip.Label>
              </Chip>
            </div>
            <Card.Description>{user.email}</Card.Description>
          </div>
          <Button
            variant="secondary"
            size="sm"
            isDisabled={submitting}
            onPress={() => void handleSignOut()}
          >
            {submitting ? "Signing out…" : "Sign out"}
          </Button>
        </Card.Header>
      </Card>
    )
  }

  return (
    <Card>
      <Card.Header className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <Card.Title className="text-base">Member Session</Card.Title>
          <Chip size="sm" variant="soft">
            <Chip.Label>Browsing as guest</Chip.Label>
          </Chip>
        </div>
        <Card.Description>
          Sign in or register to evaluate Regular, Spirit, and Soul membership access.
        </Card.Description>
      </Card.Header>

      <Card.Content className="space-y-4">
        <Tabs
          selectedKey={mode}
          onSelectionChange={(key) => {
            if (key === "signin" || key === "signup") {
              setMode(key)
              void runAuthAction(Atom.Reset)
            }
          }}
        >
          <Tabs.ListContainer>
            <Tabs.List aria-label="Authentication mode">
              <Tabs.Tab id="signin">
                Sign in
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab id="signup">
                Create account
                <Tabs.Indicator />
              </Tabs.Tab>
            </Tabs.List>
          </Tabs.ListContainer>

          <Tabs.Panel id="signin" className="pt-3">
            <form className="grid gap-3 sm:grid-cols-3 sm:items-end" onSubmit={handleSignIn}>
              <TextField>
                <Label>Email</Label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="spirit@wayofwater.local"
                />
              </TextField>
              <TextField>
                <Label>Password</Label>
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </TextField>
              <Button type="submit" variant="primary" isDisabled={submitting}>
                {submitting ? "Signing in…" : "Sign in"}
              </Button>
            </form>
          </Tabs.Panel>

          <Tabs.Panel id="signup" className="pt-3">
            <form className="grid gap-3 sm:grid-cols-4 sm:items-end" onSubmit={handleSignUp}>
              <TextField>
                <Label>Name</Label>
                <Input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
                <FieldError>
                  {fieldErrors.name}
                </FieldError>
              </TextField>
              <TextField>
                <Label>Email</Label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
                <FieldError>
                  {fieldErrors.email}
                </FieldError>
              </TextField>
              <TextField>
                <Label>Password</Label>
                <Input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                />
                <FieldError>
                  {fieldErrors.password}
                </FieldError>
              </TextField>
              <Button type="submit" variant="primary" isDisabled={submitting}>
                {submitting ? "Creating…" : "Create account"}
              </Button>
            </form>
          </Tabs.Panel>
        </Tabs>

        {errorMessage ? (
          <Alert status="danger">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>Authentication error</Alert.Title>
              <Alert.Description>{errorMessage}</Alert.Description>
            </Alert.Content>
          </Alert>
        ) : null}
      </Card.Content>
    </Card>
  )
}
