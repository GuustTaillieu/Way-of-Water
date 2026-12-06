import { Layer } from "effect";
import { FetchHttpClient } from "effect/http";
import { AtomRpc } from "effect/reactivity";
import { RpcClient, RpcSerialization } from "effect/rpc";
import { TopicRpc, UsersRpc, VideoRpc } from "@repo/contracts/rpc";

const rpcHttpLayer = Layer.provide(
  RpcClient.layerProtocolHttp({ url: "/rpc" }),
  [
    RpcSerialization.layerJson,
    FetchHttpClient.layer,
    Layer.succeed(FetchHttpClient.RequestInit, { credentials: "include" }),
  ],
);

export class UsersClient extends AtomRpc.Service<UsersClient>()(
  "@repo/react-app/UsersClient",
  {
    group: UsersRpc,
    protocol: rpcHttpLayer,
  },
) {}

export class TopicClient extends AtomRpc.Service<TopicClient>()(
  "@repo/react-app/TopicClient",
  {
    group: TopicRpc,
    protocol: rpcHttpLayer,
  },
) {}

export class VideoClient extends AtomRpc.Service<VideoClient>()(
  "@repo/react-app/VideoClient",
  {
    group: VideoRpc,
    protocol: rpcHttpLayer,
  },
) {}
