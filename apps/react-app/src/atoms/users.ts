import { UsersClient } from "./rpc"

const usersKeys = ["users"]

export const usersAtom = UsersClient.query("listUsers", {}, { reactivityKeys: usersKeys })
