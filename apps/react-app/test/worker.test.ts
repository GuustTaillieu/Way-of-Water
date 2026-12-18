import { expect, it } from "bun:test"
import { Deferred, Effect, Layer, Schema, Stream } from "effect"
import { Reactivity } from "effect/reactivity"
import { SqlClient, type SqlConnection, Statement } from "effect/sql"
import { AuthSession } from "@repo/db/auth"
import { Database } from "@repo/db/database"
import {
  AnonymousUserSchema,
  DatabaseConnectionError,
  UserId,
  UserSchema,
} from "@repo/domain"
import { makeWorker } from "../worker/runtime"

const ctx = {
  waitUntil: (_promise: Promise<unknown>) => undefined,
  passThroughOnException: () => undefined,
}

const rpc = (id: string, tag: string, payload: unknown) =>
  ({ _tag: "Request", id, tag, payload, headers: [] })

const request = (
  path: string,
  calls: ReadonlyArray<ReturnType<typeof rpc>>,
  options?: { readonly signal?: AbortSignal; readonly cookie?: string },
) =>
  new Request(new URL(path, "https://rpc.test"), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(options?.cookie ? { cookie: options.cookie } : {}),
    },
    body: JSON.stringify(calls),
    signal: options?.signal,
  })

const guestAuthLayer = Layer.succeed(AuthSession, {
  resolveCurrentUser: () => Effect.succeed(AnonymousUserSchema.make({})),
  handleRequest: () =>
    Effect.succeed(new Response(JSON.stringify({ ok: true }), { status: 200 })),
})

const memberUser = UserSchema.make({
  id: Schema.decodeUnknownSync(UserId)("user-1"),
  email: "grace@example.com",
  displayName: "Grace",
  role: "member",
  createdAt: new Date(0),
})

const memberAuthLayer = Layer.succeed(AuthSession, {
  resolveCurrentUser: () => Effect.succeed(memberUser),
  handleRequest: () =>
    Effect.succeed(new Response(JSON.stringify({ ok: true }), { status: 200 })),
})

const clientWithQuery = (query: Effect.Effect<ReadonlyArray<object>>) => {
  const unexpected = () => Effect.die(new Error("Expected a row query"))
  const connection: SqlConnection.Connection = {
    execute: () => query,
    executeRaw: unexpected,
    executeStream: () => Stream.die(new Error("Expected a row query")),
    executeUnprepared: unexpected,
    executeValues: unexpected,
    executeValuesUnprepared: unexpected,
  }

  return SqlClient.make({
    acquirer: Effect.succeed(connection),
    compiler: Statement.makeCompilerSqlite(),
    driver: "test",
    spanAttributes: [],
  }).pipe(Effect.provide(Reactivity.layer))
}

it("routes RPC POSTs and rejects invalid payloads before opening Postgres", async () => {
  let opened = 0
  const database = Layer.effect(Database, Effect.sync(() => {
    opened++
    throw new Error("Unexpected database acquisition")
  }))
  const worker = makeWorker(database, guestAuthLayer)

  const wrongMethod = await worker.fetch(new Request("https://rpc.test/rpc"), {}, ctx)
  const wrongPath = await worker.fetch(request("/other", [rpc("1", "listTopics", {})]), {}, ctx)
  expect(wrongMethod.status).toBe(404)
  expect(wrongPath.status).toBe(404)

  const invalid = await worker.fetch(request("/rpc", [
    rpc("2", "getUser", { id: "" }),
    rpc("3", "listVideos", { topicId: "" }),
    rpc("4", "unknown", null),
  ]), {}, ctx)

  expect(invalid.status).toBe(200)
  expect(await invalid.json()).toEqual(["2", "3", "4"].map((requestId) =>
    expect.objectContaining({
      _tag: "Exit",
      requestId,
      exit: { _tag: "Failure", cause: [{ _tag: "Die", defect: expect.any(String) }] },
    })
  ))
  expect(opened).toBe(0)
})

it("rejects unauthenticated protected RPCs and authorizes signed-in profile updates", async () => {
  let opened = 0
  const updated = {
    id: "user-1",
    displayName: "Grace Hopper",
    email: "grace@example.com",
    role: "member",
    createdAt: new Date(0),
  }
  const database = Layer.effect(Database, Effect.gen(function* () {
    opened++
    return yield* clientWithQuery(Effect.succeed([updated]))
  }))

  const guestWorker = makeWorker(database, guestAuthLayer)
  const unauthenticated = await guestWorker.fetch(
    request("/rpc", [
      rpc("1", "listUsers", {}),
      rpc("2", "updateProfile", { displayName: "Grace Hopper" }),
    ]),
    {},
    ctx,
  )
  expect(unauthenticated.status).toBe(200)
  expect(await unauthenticated.json()).toEqual(["1", "2"].map((requestId) => ({
    _tag: "Exit",
    requestId,
    exit: {
      _tag: "Failure",
      cause: [{ _tag: "Fail", error: { _tag: "UnauthorizedError", message: "Sign in required." } }],
    },
  })))
  expect(opened).toBe(0)

  const authedWorker = makeWorker(database, memberAuthLayer)
  const authed = await authedWorker.fetch(
    request(
      "/rpc",
      [rpc("3", "updateProfile", { displayName: "Grace Hopper" })],
      { cookie: "better-auth.session_token=test" },
    ),
    {},
    ctx,
  )
  expect(authed.status).toBe(200)
  expect(await authed.json()).toEqual([
    {
      _tag: "Exit",
      requestId: "3",
      exit: {
        _tag: "Success",
        value: { _tag: "User", ...updated, createdAt: updated.createdAt.toISOString() },
      },
    },
  ])
})

it("opens and releases a distinct connection for each overlapping call and batched call", async () => {
  const allOpened = Deferred.makeUnsafe<void>()
  const finish = Deferred.makeUnsafe<void>()
  const closed: number[] = []
  let opened = 0
  const topic = {
    id: "topic-1",
    slug: "taoist-flow",
    name: "Taoist Flow",
    description: "Unhurried flow",
  }
  const database = Layer.effect(Database, Effect.gen(function* () {
    const id = yield* Effect.acquireRelease(
      Effect.sync(() => ++opened),
      (id) => Effect.sync(() => { closed.push(id) })
    )
    if (id === 3) yield* Deferred.succeed(allOpened, undefined)
    yield* Deferred.await(finish)
    return yield* clientWithQuery(Effect.succeed([topic]))
  }))
  const worker = makeWorker(database, guestAuthLayer)
  expect(opened).toBe(0)

  const batch = worker.fetch(request("/rpc", [rpc("1", "listTopics", {}), rpc("2", "listTopics", {})]), {}, ctx)
  const single = worker.fetch(request("/rpc/", [rpc("3", "getTopicBySlug", { slug: "taoist-flow" })]), {}, ctx)
  await Effect.runPromise(Deferred.await(allOpened))
  expect(closed).toEqual([])

  await Effect.runPromise(Deferred.succeed(finish, undefined))
  const [batchResponse, singleResponse] = await Promise.all([batch, single])
  expect(batchResponse.status).toBe(200)
  expect(await batchResponse.json()).toEqual(expect.arrayContaining([
    { _tag: "Exit", requestId: "1", exit: { _tag: "Success", value: [topic] } },
    { _tag: "Exit", requestId: "2", exit: { _tag: "Success", value: [topic] } },
  ]))
  expect(singleResponse.status).toBe(200)
  expect(await singleResponse.json()).toEqual([
    { _tag: "Exit", requestId: "3", exit: { _tag: "Success", value: topic } },
  ])
  expect(opened).toBe(3)
  expect(closed.sort()).toEqual([1, 2, 3])
})

it("encodes acquisition failures on all database-backed procedures and releases resources", async () => {
  const error = new DatabaseConnectionError({ message: "Database connection failed" })
  let closed = 0
  const database = Layer.effect(Database, Effect.gen(function* () {
    yield* Effect.acquireRelease(Effect.void, () => Effect.sync(() => { closed++ }))
    return yield* error
  }))
  const worker = makeWorker(database, guestAuthLayer)

  const response = await worker.fetch(request("/rpc", [
    rpc("1", "listTopics", {}),
    rpc("2", "getTopicBySlug", { slug: "taoist-flow" }),
    rpc("3", "listVideos", {}),
  ]), {}, ctx)
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual(expect.arrayContaining(["1", "2", "3"].map((requestId) => ({
    _tag: "Exit",
    requestId,
    exit: {
      _tag: "Failure",
      cause: [{ _tag: "Fail", error: { _tag: "DatabaseConnectionError", message: error.message } }],
    },
  }))))
  expect(closed).toBe(3)
})

it("releases the connection when an in-flight RPC request is aborted", async () => {
  const querying = Deferred.makeUnsafe<void>()
  const released = Deferred.makeUnsafe<void>()
  const database = Layer.effect(Database, Effect.gen(function* () {
    yield* Effect.acquireRelease(Effect.void, () => Deferred.succeed(released, undefined))
    return yield* clientWithQuery(Effect.andThen(Deferred.succeed(querying, undefined), Effect.never))
  }))
  const worker = makeWorker(database, guestAuthLayer)
  const abort = new AbortController()
  const response = worker.fetch(request("/rpc", [rpc("1", "listTopics", {})], { signal: abort.signal }), {}, ctx)

  await Effect.runPromise(Deferred.await(querying))
  expect(await Effect.runPromise(Deferred.isDone(released))).toBe(false)
  abort.abort()

  expect((await response).status).toBe(499)
  await Effect.runPromise(Deferred.await(released))
})

it("returns AnonymousUser for unauthenticated getCurrentViewer without opening Postgres and resolves authenticated User", async () => {
  let guestOpened = 0
  const guestDatabase = Layer.effect(Database, Effect.sync(() => {
    guestOpened++
    throw new Error("Unexpected database acquisition")
  }))

  const guestWorker = makeWorker(guestDatabase, guestAuthLayer)
  const guestResponse = await guestWorker.fetch(
    request("/rpc", [rpc("1", "getCurrentViewer", null)]),
    {},
    ctx,
  )
  expect(guestResponse.status).toBe(200)
  expect(await guestResponse.json()).toEqual([
    { _tag: "Exit", requestId: "1", exit: { _tag: "Success", value: { _tag: "AnonymousUser" } } },
  ])
  expect(guestOpened).toBe(0)

  const memberDatabase = Layer.effect(Database, clientWithQuery(Effect.succeed([])))
  const memberWorker = makeWorker(memberDatabase, memberAuthLayer)
  const memberResponse = await memberWorker.fetch(
    request("/rpc", [rpc("2", "getCurrentViewer", null)], {
      cookie: "better-auth.session_token=test-session",
    }),
    {},
    ctx,
  )
  expect(memberResponse.status).toBe(200)
  expect(await memberResponse.json()).toEqual([
    {
      _tag: "Exit",
      requestId: "2",
      exit: {
        _tag: "Success",
        value: {
          _tag: "User",
          id: "user-1",
          email: "grace@example.com",
          displayName: "Grace",
          role: "member",
          createdAt: new Date(0).toISOString(),
        },
      },
    },
  ])
})
