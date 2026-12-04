import { makeWorker } from "./runtime"
import { AuthLive } from "./services/auth"
import { DatabaseLive } from "./services/database"

export default makeWorker(DatabaseLive, AuthLive) satisfies ExportedHandler<Env>
