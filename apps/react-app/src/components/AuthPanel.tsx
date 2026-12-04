import { useState, type FormEvent } from "react"
import { useAtom, useAtomRefresh, useAtomValue } from "@effect/atom-react"
import { Exit, Option } from "effect"
import { AsyncResult, Atom } from "effect/reactivity"
import {
  Alert,
  Button,
  Card,
  Chip,
  Input,
  Label,
  Spinner,
  Tabs,
  TextField,
} from "@heroui/react"
import type { ViewerTier } from "@repo/domain"
import { authActionAtom, entitlementsAtom } from "@/atoms"
import { authClient } from "@/lib/auth-client"

const TIER_LABELS: Readonly<Record<ViewerTier, string>> = {
  guest: "Guest",
  free_member: "Regular Member",
  spirit: "Spirit Member",
  soul: "Soul Member",
}

export function AuthPanel({ onSessionChanged }: { readonly onSessionChanged: () => void }) {
  const session = authClient.useSession()
  const entitlementsResult = useAtomValue(entitlementsAtom)
  const refreshEntitlements = useAtomRefresh(entitlementsAtom)
  const [authResult, runAuthAction] = useAtom(authActionAtom, { mode: "promiseExit" })

  const [mode, setMode] = useState<"signin" | "signup">("signin")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const entitlements = Option.getOrUndefined(AsyncResult.value(entitlementsResult))
  const submitting = AsyncResult.isWaiting(authResult)
  const errorMessage = Option.getOrNull(
    Option.map(AsyncResult.error(authResult), (err) => err.message)
  )

  const refreshAfterAuth = async () => {
    await session.refetch()
    refreshEntitlements()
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

  const handleSignIn = (event: FormEvent) => {
    event.preventDefault()
    void submitAuth({ kind: "signIn", email, password }, true)
  }

  const handleSignUp = (event: FormEvent) => {
    event.preventDefault()
    void submitAuth({ kind: "signUp", name, email, password }, true)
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
              {entitlements ? (
                <Chip size="sm" variant="soft" color="success">
                  <Chip.Label>{TIER_LABELS[entitlements.tier]}</Chip.Label>
                </Chip>
              ) : null}
              {entitlements?.canMessageOwners ? (
                <Chip size="sm" variant="soft">
                  <Chip.Label>Owner messages & meetings</Chip.Label>
                </Chip>
              ) : null}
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
