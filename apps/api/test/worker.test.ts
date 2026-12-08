import { Deferred, Effect, Layer } from "effect"
import { AuthSession, Database } from "@repo/db"
import { AnonymousUserSchema, DatabaseConnectionError } from "@repo/domain"
import { expect, it, mock } from "bun:test"
import { makeWorker } from "../src/runtime"
import { env } from "./support/cloudflare-workers"

mock.module("cloudflare:workers", () => ({ env }))
const { default: worker } = await import("../src")

const ctx = {
  waitUntil: (_promise: Promise<unknown>) => undefined,
  passThroughOnException: () => undefined,
}

const request = (path: string, init?: RequestInit) =>
  new Request(new URL(path, "https://api.test"), init)

const guestAuthLayer = Layer.succeed(AuthSession, {
  resolveCurrentUser: () => Effect.succeed(AnonymousUserSchema.make({})),
  handleRequest: () =>
    Effect.succeed(new Response(JSON.stringify({ ok: true }), { status: 200 })),
})

it("serves liveness, OpenAPI, and router errors from the real entry without reading Hyperdrive", async () => {
  const get = (path: string) => worker.fetch(request(path), {}, ctx)
  const health = await get("/api/health")
  expect(health.status).toBe(200)
  expect(await health.json()).toMatchObject({ status: "ok", timestamp: expect.any(String) })

  const spec = await get("/api/openapi.json")
  expect(spec.status).toBe(200)
  expect(await spec.json()).toMatchObject({
    paths: {
      "/api/users": {
        get: { responses: { "503": expect.anything() } },
      },
      "/api/videos": {
        get: { responses: { "200": expect.anything() } },
      },
    },
  })

  expect((await get("/api/missing")).status).toBe(404)
  expect((await get("/api/videos?topicId=")).status).toBe(400)
})

it("rejects unauthenticated requests to protected user endpoints before opening Postgres", async () => {
  let opened = 0
  const database = Layer.effect(
    Database,
    Effect.sync(() => {
      opened++
      throw new Error("Unexpected database acquisition")
    }),
  )
  const testWorker = makeWorker(database, guestAuthLayer)

  const list = await testWorker.fetch(request("/api/users"), {}, ctx)
  const get = await testWorker.fetch(request("/api/users/user-1"), {}, ctx)
  const patch = await testWorker.fetch(
    request("/api/users", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ displayName: "Ada" }),
    }),
    {},
    ctx,
  )

  expect(list.status).toBe(401)
  expect(get.status).toBe(401)
  expect(patch.status).toBe(401)
  expect(opened).toBe(0)
})

it("acquires and releases a separate database layer for each validated request", async () => {
  const bothOpened = Deferred.makeUnsafe<void>()
  const finish = Deferred.makeUnsafe<void>()
  const closed: number[] = []
  let opened = 0
  const database = Layer.effect(
    Database,
    Effect.gen(function* () {
      const id = yield* Effect.acquireRelease(
        Effect.sync(() => ++opened),
        (id) => Effect.sync(() => { closed.push(id) })
      )
      if (id === 2) yield* Deferred.succeed(bothOpened, undefined)
      yield* Deferred.await(finish)
      return yield* new DatabaseConnectionError({ message: "Database connection failed" })
    })
  )
  const testWorker = makeWorker(database, guestAuthLayer)

  expect(opened).toBe(0)
  expect((await testWorker.fetch(request("/api/health"), {}, ctx)).status).toBe(200)
  expect(opened).toBe(0)

  const topics = testWorker.fetch(request("/api/topics"), {}, ctx)
  const videos = testWorker.fetch(request("/api/videos"), {}, ctx)
  await Effect.runPromise(Deferred.await(bothOpened))
  expect(closed).toEqual([])

  await Effect.runPromise(Deferred.succeed(finish, undefined))
  const responses = await Promise.all([topics, videos])
  for (const response of responses) {
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({
      _tag: "DatabaseConnectionError",
      message: "Database connection failed",
    })
  }
  expect(opened).toBe(2)
  expect(closed.sort()).toEqual([1, 2])
})
