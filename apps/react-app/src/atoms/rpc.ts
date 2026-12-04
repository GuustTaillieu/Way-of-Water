import { Layer } from "effect"
import { FetchHttpClient } from "effect/http"
import { AtomRpc } from "effect/reactivity"
import { RpcClient, RpcSerialization } from "effect/rpc"
import { CatalogRpc, UsersRpc } from "@repo/contracts/rpc"

const rpcHttpLayer = Layer.provide(
  RpcClient.layerProtocolHttp({ url: "/rpc" }),
  [
    RpcSerialization.layerJson,
    FetchHttpClient.layer,
    Layer.succeed(FetchHttpClient.RequestInit, { credentials: "include" }),
  ]
)

export class UsersClient extends AtomRpc.Service<UsersClient>()("@repo/react-app/UsersClient", {
  group: UsersRpc,
  protocol: rpcHttpLayer,
}) {}

export class CatalogClient extends AtomRpc.Service<CatalogClient>()("@repo/react-app/CatalogClient", {
  group: CatalogRpc,
  protocol: rpcHttpLayer,
}) {}
