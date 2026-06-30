/**
 * lib/shared/index.ts
 *
 * Barrel export for the shared infrastructure layer.
 * Every independent application projection imports from here.
 *
 * Architecture: many frontends → one backend.
 * This is the boundary between application projections and shared infra.
 */

export * from "./types"
export * from "./auth"
export * from "./spine"
export * from "./loader"
export * from "./services"
export * from "./integrations"
