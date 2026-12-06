import { HttpApi, HttpApiMiddleware } from "effect/http-api";
import { HealthGroup, TopicsGroup, UsersGroup, VideosGroup } from "./groups";

/** All REST endpoints are served under `/api`. */
export class WorkerApi extends HttpApi.make("WorkerApi")
  .add(HealthGroup)
  .add(UsersGroup)
  .add(TopicsGroup)
  .add(VideosGroup)
  .middleware(HttpApiMiddleware.ProblemDetails)
  .prefix("/api") {}
