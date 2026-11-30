---
trigger: always_on
---

# API Response and Types Rules (Frontend only, always apply)

Scope: frontend code only. Backend modules follow the backend skill and are not affected by these rules.

Apply whenever frontend code consumes an API response or the user shares an endpoint and response. Full detail: skill `next-api-response-types`.

1. The endpoint and response the user provides are correct and final. Use exactly those keys with exactly that spelling and casing.
2. Never write fallback chains to guess keys: no `employerId || companyId || id || Id`, no `a ?? b ?? c` across different key names. One field, one key.
3. Never invent keys that are not in the provided response. If the UI needs a value the response lacks, ask the user.
4. Do not rename or reshape response keys in the data layer unless the user asks.
5. An optional key may be marked `?` and given a default for that same key only. That is not a fallback to a different key.
6. If the endpoint or response was not provided, ask for it before writing code that consumes it. Do not guess.
7. Every feature has its own `types.ts` holding the API request/response interfaces for that feature, mirroring the response keys exactly.
8. Declare each interface once in the feature's `types.ts` and import it where needed. No duplicate inline types in components, hooks or services.
9. Use real interfaces/types, never `any`.
10. Do not create `index.ts` files (no barrel or re-export files). Import directly from the real file path, for example `@/features/employees/types`.
11. If something in the provided response looks inconsistent, mention it in one line and continue with the keys exactly as given.

