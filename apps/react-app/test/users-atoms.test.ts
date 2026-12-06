import { expect, it, spyOn } from "bun:test"
import { Effect, Schema } from "effect"
import { AtomRegistry, type AsyncResult, type Atom } from "effect/reactivity"
import { UserId } from "@repo/domain"
import { usersAtom } from "../src/atoms"

const RequestId = Schema.Union([Schema.Number, Schema.String])
const decodeCall = Schema.decodeUnknownSync(
  Schema.Struct({ id: RequestId, tag: Schema.Literal("listUsers") })
)

it("fetches and decodes the users list through the RPC atom", async () => {
  const registry = AtomRegistry.make()
  const user = {
    _tag: "User" as const,
    id: Schema.decodeUnknownSync(UserId)("user-1"),
    email: "grace@example.com",
    displayName: "Grace",
    role: "member" as const,
    createdAt: "2026-01-02T03:04:05.000Z",
  }
  const calls: string[] = []

  // The app uses a relative RPC URL, so give Bun a browser origin for this test.
  const location = Object.getOwnPropertyDescriptor(globalThis, "location")
  Object.defineProperty(globalThis, "location", {
    configurable: true,
    value: new URL("https://atom.test/"),
  })
  const mockFetch = async (...[input, init]: Parameters<typeof globalThis.fetch>) => {
    const request = new Request(input, init)
    expect(request.url).toBe("https://atom.test/rpc/")
    const call = decodeCall(await request.json())
    calls.push(call.tag)

    return Response.json([
      { _tag: "Exit", requestId: call.id, exit: { _tag: "Success", value: { users: [user], total: 1 } } },
    ])
  }
  const fetch = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(mockFetch, { preconnect: globalThis.fetch.preconnect }),
  )

  const settled = <A, E>(atom: Atom.Atom<AsyncResult.AsyncResult<A, E>>) =>
    AtomRegistry.getResult(registry, atom, { suspendOnWaiting: true }).pipe(Effect.timeout("2 seconds"))

  try {
    registry.mount(usersAtom)
    expect(await Effect.runPromise(settled(usersAtom))).toEqual({
      users: [{ ...user, createdAt: new Date(user.createdAt) }],
      total: 1,
    })
    expect(calls).toEqual(["listUsers"])
  } finally {
    registry.dispose()
    fetch.mockRestore()
    if (location) Object.defineProperty(globalThis, "location", location)
    else Reflect.deleteProperty(globalThis, "location")
  }
})
