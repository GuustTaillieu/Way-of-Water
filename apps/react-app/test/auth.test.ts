import { describe, expect, it } from "bun:test"
import { Cause, Effect, Exit, Option, Schema } from "effect"
import { AtomRegistry, type AsyncResult, type Atom } from "effect/reactivity"
import {
  PlanId,
  SubscriptionId,
  UserId,
  type AuthenticatedViewer,
} from "@repo/domain"
import { authActionAtom, type AuthAction } from "../src/atoms/auth"
import {
  getViewerInitials,
  getViewerPlanLabel,
  viewerAtom,
} from "../src/features/auth/atoms/viewer"
import { validateSignIn, validateSignUp } from "../src/features/auth/lib/validation"
import { createDialogController } from "../src/features/shared/components/dialog"
import { createMenuController } from "../src/features/shared/components/dropdown-menu"

const RequestId = Schema.Union([Schema.Number, Schema.String])
const decodeCall = Schema.decodeUnknownSync(
  Schema.Struct({ id: RequestId, tag: Schema.Literal("getCurrentViewer") })
)

describe("auth validation", () => {
  it("reports per-field schema errors for invalid sign-in and sign-up inputs", () => {
    const signInResult = validateSignIn({
      email: "not-an-email",
      password: "123",
    })
    expect(signInResult).toEqual({
      ok: false,
      fieldErrors: {
        email: "Invalid email format",
        password: "Password must be at least 8 characters long",
      },
      formError: undefined,
    })

    const signUpResult = validateSignUp({
      name: "   ",
      email: "invalid",
      password: "short",
    })
    expect(signUpResult).toEqual({
      ok: false,
      fieldErrors: {
        name: "Name is required",
        email: "Invalid email format",
        password: "Password must be at least 8 characters long",
      },
      formError: undefined,
    })
  })

  it("trims email and name on valid inputs and returns typed payloads", () => {
    expect(
      validateSignIn({
        email: "  grace@moonwell.app  ",
        password: "stillness-8",
      })
    ).toEqual({
      ok: true,
      data: {
        email: "grace@moonwell.app",
        password: "stillness-8",
      },
    })

    expect(
      validateSignUp({
        name: "  Grace Hopper ",
        email: " grace@moonwell.app ",
        password: "stillness-8",
      })
    ).toEqual({
      ok: true,
      data: {
        name: "Grace Hopper",
        email: "grace@moonwell.app",
        password: "stillness-8",
      },
    })
  })
})

describe("viewer helpers and overlay controllers", () => {
  it("formats initials and active subscription plan labels", () => {
    expect(getViewerInitials("Alexander Reed")).toBe("AR")
    expect(getViewerInitials("Gustavo")).toBe("GU")
    expect(getViewerInitials("   ")).toBe("M")

    const freeMember: AuthenticatedViewer = {
      _tag: "User",
      id: Schema.decodeUnknownSync(UserId)("user-1"),
      email: "member@moonwell.app",
      displayName: "Gustavo",
      role: "member",
      createdAt: new Date(0),
    }
    expect(getViewerPlanLabel(freeMember)).toBe("Member")

    const soulMember: AuthenticatedViewer = {
      _tag: "UserWithSubscription",
      id: Schema.decodeUnknownSync(UserId)("user-2"),
      email: "soul@moonwell.app",
      displayName: "Alexander",
      role: "member",
      createdAt: new Date(0),
      activeSubscription: {
        id: Schema.decodeUnknownSync(SubscriptionId)("sub-1"),
        userId: Schema.decodeUnknownSync(UserId)("user-2"),
        planId: Schema.decodeUnknownSync(PlanId)("soul"),
        startsAt: new Date("2026-01-01T00:00:00.000Z"),
        expiresAt: new Date("2027-01-01T00:00:00.000Z"),
        source: "stripe",
        externalRef: "sub_ref_1",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      },
    }
    expect(getViewerPlanLabel(soulMember)).toBe("Soul Member")
  })

  it("exposes dialog and dropdown menu controller APIs", () => {
    const dialog = createDialogController()
    const menu = createMenuController()
    expect(typeof dialog.open).toBe("function")
    expect(typeof dialog.close).toBe("function")
    expect(typeof menu.open).toBe("function")
    expect(typeof menu.close).toBe("function")
  })
})

describe("viewerAtom and authActionAtom", () => {
  it("fetches viewer, refreshes on sign-in/sign-out, and preserves viewer on auth failure", async () => {
    const registry = AtomRegistry.make()
    let currentViewer: Record<string, unknown> = { _tag: "AnonymousUser" }

    const signedInViewer = {
      _tag: "UserWithSubscription" as const,
      id: "user-1",
      email: "grace@moonwell.app",
      displayName: "Grace Hopper",
      role: "member" as const,
      createdAt: "2026-01-02T03:04:05.000Z",
      activeSubscription: {
        id: "sub-1",
        userId: "user-1",
        planId: "spirit",
        startsAt: "2026-01-02T03:04:05.000Z",
        expiresAt: "2026-02-02T03:04:05.000Z",
        source: "stripe" as const,
        externalRef: "ext-1",
        createdAt: "2026-01-02T03:04:05.000Z",
      },
    }

    const locationDesc = Object.getOwnPropertyDescriptor(globalThis, "location")
    const fetchDesc = Object.getOwnPropertyDescriptor(globalThis, "fetch")
    Object.defineProperty(globalThis, "location", {
      configurable: true,
      value: new URL("https://atom.test/"),
    })

    const mockFetch = async (...[input, init]: Parameters<typeof globalThis.fetch>) => {
      const request = new Request(input, init)
      const pathname = new URL(request.url).pathname

      if (pathname === "/api/auth/sign-in/email") {
        const body = (await request.json()) as { email: string; password: string }
        if (body.password === "wrong-pass") {
          return Response.json(
            { message: "Invalid email or password." },
            { status: 401, statusText: "Unauthorized" }
          )
        }
        currentViewer = signedInViewer
        return Response.json({ user: { id: "user-1" } })
      }

      if (pathname === "/api/auth/sign-out") {
        currentViewer = { _tag: "AnonymousUser" }
        return Response.json({ success: true })
      }

      expect(request.url).toBe("https://atom.test/rpc/")
      const call = decodeCall(await request.json())
      return Response.json([
        {
          _tag: "Exit",
          requestId: call.id,
          exit: { _tag: "Success", value: currentViewer },
        },
      ])
    }

    Object.defineProperty(globalThis, "fetch", {
      configurable: true,
      writable: true,
      value: Object.assign(mockFetch, {
        preconnect: globalThis.fetch.preconnect,
      }),
    })

    const settled = <A, E>(atom: Atom.Atom<AsyncResult.AsyncResult<A, E>>) =>
      AtomRegistry.getResult(registry, atom, { suspendOnWaiting: true }).pipe(
        Effect.timeout("2 seconds")
      )

    const runAction = (action: AuthAction) =>
      Effect.runPromiseExit(
        Effect.gen(function* () {
          registry.set(authActionAtom, action)
          return yield* AtomRegistry.getResult(registry, authActionAtom, {
            suspendOnWaiting: true,
          }).pipe(Effect.timeout("2 seconds"))
        })
      )

    try {
      registry.mount(viewerAtom)
      registry.mount(authActionAtom)
      expect(await Effect.runPromise(settled(viewerAtom))).toEqual({
        _tag: "AnonymousUser",
      })

      const okExit = await runAction({
        kind: "signIn",
        email: "grace@moonwell.app",
        password: "valid-password",
      })
      expect(Exit.isSuccess(okExit)).toBe(true)

      expect(await Effect.runPromise(settled(viewerAtom))).toMatchObject({
        _tag: "UserWithSubscription",
        email: "grace@moonwell.app",
        displayName: "Grace Hopper",
        activeSubscription: { planId: "spirit" },
      })

      const failExit = await runAction({
        kind: "signIn",
        email: "grace@moonwell.app",
        password: "wrong-pass",
      })
      expect(Exit.isFailure(failExit)).toBe(true)
      if (Exit.isFailure(failExit)) {
        expect(
          Option.getOrUndefined(
            Option.map(Cause.findErrorOption(failExit.cause), (e) => e.message)
          )
        ).toBe("Invalid email or password.")
      }

      expect(await Effect.runPromise(settled(viewerAtom))).toMatchObject({
        _tag: "UserWithSubscription",
        email: "grace@moonwell.app",
      })

      const outExit = await runAction({ kind: "signOut" })
      expect(Exit.isSuccess(outExit)).toBe(true)
      expect(await Effect.runPromise(settled(viewerAtom))).toEqual({
        _tag: "AnonymousUser",
      })
    } finally {
      registry.dispose()
      if (fetchDesc) Object.defineProperty(globalThis, "fetch", fetchDesc)
      if (locationDesc) Object.defineProperty(globalThis, "location", locationDesc)
      else Reflect.deleteProperty(globalThis, "location")
    }
  })
})
