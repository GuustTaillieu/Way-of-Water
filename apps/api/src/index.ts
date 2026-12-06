import { makeWorker } from "@/runtime";
import { AuthenticateLive } from "@/services/authenticate";
import { DatabaseLive } from "@/services/database";

export default makeWorker(
  DatabaseLive,
  AuthenticateLive,
) satisfies ExportedHandler<Env>;
