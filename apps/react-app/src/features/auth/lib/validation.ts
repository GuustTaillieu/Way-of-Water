import { Result, Schema, SchemaIssue } from "effect"
import { SigninPayloadSchema, SignupPayloadSchema } from "@repo/domain"

const formatStandardIssues = SchemaIssue.makeFormatterStandardSchemaV1()

export type SchemaValidationSuccess<A> = {
  readonly ok: true
  readonly data: A
}

export type SchemaValidationFailure<K extends string = string> = {
  readonly ok: false
  readonly fieldErrors: Partial<Record<K, string>>
  readonly formError?: string
}

export type SchemaValidationResult<A, K extends string = string> =
  | SchemaValidationSuccess<A>
  | SchemaValidationFailure<K>

export function validateSchema<S extends Schema.Decoder<unknown>>(
  schema: S,
  input: unknown
): SchemaValidationResult<S["Type"]> {
  const result = Schema.decodeUnknownResult(schema)(input, { errors: "all" })
  if (Result.isSuccess(result)) {
    return { ok: true, data: result.success }
  }

  const formatted = formatStandardIssues(result.failure.issue)
  const fieldErrors: Record<string, string> = {}
  let formError: string | undefined

  for (const issue of formatted.issues) {
    const firstKey = issue.path?.[0]
    const fieldName =
      typeof firstKey === "string" || typeof firstKey === "number"
        ? String(firstKey)
        : firstKey && typeof firstKey === "object" && "key" in firstKey
          ? String(firstKey.key)
          : undefined

    if (fieldName) {
      fieldErrors[fieldName] ??= issue.message
    } else {
      formError ??= issue.message
    }
  }

  return { ok: false, fieldErrors, formError }
}

export function validateSignIn(input: {
  readonly email: string
  readonly password: string
}) {
  return validateSchema(SigninPayloadSchema, {
    email: input.email.trim(),
    password: input.password,
  }) as SchemaValidationResult<typeof SigninPayloadSchema.Type, "email" | "password">
}

export function validateSignUp(input: {
  readonly name: string
  readonly email: string
  readonly password: string
}) {
  return validateSchema(SignupPayloadSchema, {
    name: input.name.trim(),
    email: input.email.trim(),
    password: input.password,
  }) as SchemaValidationResult<
    typeof SignupPayloadSchema.Type,
    "name" | "email" | "password"
  >
}
