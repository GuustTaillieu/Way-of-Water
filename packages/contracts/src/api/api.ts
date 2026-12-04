import { HttpApi, HttpApiMiddleware } from "effect/http-api"
import { CatalogGroup, HealthGroup, UsersGroup } from "./groups"

/** All REST endpoints are served under `/api`. */
export class WorkerApi extends HttpApi.make("WorkerApi")
  .add(HealthGroup)
  .add(UsersGroup)
  .add(CatalogGroup)
  .middleware(HttpApiMiddleware.ProblemDetails)
  .prefix("/api") {}
