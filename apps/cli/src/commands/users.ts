import { Effect } from "effect";
import { Argument, Command, Flag } from "effect/cli";
import {
  GetUserResponseSchema,
  ListUsersResponseSchema,
  User,
  UserIdSchema,
} from "@repo/domain";
import { printResult } from "../output";
import { requestApi } from "../services/api";
import { root } from "./root";

const userLine = (user: User) =>
  [
    user.id,
    JSON.stringify(user.email),
    JSON.stringify(user.displayName),
    user.role,
    user.createdAt.toISOString(),
  ].join("\t");

const list = Command.make(
  "list",
  {
    limit: Flag.Int("limit").pipe(
      Flag.withAlias("l"),
      Flag.withDescription("Limit number of users to return"),
      Flag.withDefault(20),
    ),
    page: Flag.Int("page").pipe(
      Flag.withAlias("p"),
      Flag.withDescription("Page number"),
      Flag.withDefault(1),
    ),
  },
  Effect.fn(function* ({ limit, page }) {
    const { apiUrl, json } = yield* root;
    const result = yield* requestApi(apiUrl, (api) =>
      api.users.list({ query: { limit, page } }),
    );
    yield* printResult(json, ListUsersResponseSchema, result, ({ users }) =>
      users.length === 0
        ? "No users found."
        : ["ID\tEMAIL\tNAME\tROLE\tCREATED AT", ...users.map(userLine)].join(
            "\n",
          ),
    );
  }),
).pipe(Command.withDescription("List users"));

const get = Command.make(
  "get",
  {
    id: Argument.String("id").pipe(
      Argument.withDescription("User ID"),
      Argument.withSchema(UserIdSchema),
    ),
  },
  Effect.fn(function* ({ id }) {
    const { apiUrl, json } = yield* root;
    const result = yield* requestApi(apiUrl, (api) =>
      api.users.get({ params: { id } }),
    );
    yield* printResult(json, GetUserResponseSchema, result, userLine);
  }),
).pipe(Command.withDescription("Look up a user by ID"));

export const users = Command.make("users").pipe(
  Command.withDescription("Manage users"),
  Command.withSubcommands([list, get]),
);
