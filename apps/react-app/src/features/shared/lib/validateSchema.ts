import { Schema } from "effect"

export async function validateWithSchema<S extends Schema.ConstraintDecoder<unknown>>(
  schema: S,
  input: unknown
): Promise<{ readonly ok: true; readonly data: S["Type"] } | { readonly ok: false; readonly fieldErrors: Record<string, string[]> }> {
  const std = Schema.toStandardSchemaV1(schema, {
    parseOptions: { errors: "all" },
  })
  const result = await std["~standard"].validate(input)

  if (!("issues" in result) || !result.issues) {
    return { ok: true, data: result.value }
  }

  const fieldErrors: Map<string, string[]> = new Map()
  for (const issue of result.issues) {
    const key = String(issue.path?.[0])
    if (fieldErrors.has(key)) {
      fieldErrors.get(key)?.push(issue.message)
    } else {
      fieldErrors.set(key, [issue.message])
    }
  }
  return { ok: false, fieldErrors: Object.fromEntries(fieldErrors) }
}
