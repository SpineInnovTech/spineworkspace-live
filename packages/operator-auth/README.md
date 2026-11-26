# @spineworkspace/operator-auth

Operator authority for the SpineWorkspace operator applications, `apps/admin` and `apps/monitor`
(ADR-2026-11-26-04, decision 5). It verifies operator credentials, resolves operator identity, roles and scopes,
reads tenant support-access grants, and holds the operator database pool.

Server-only and private: it is never published. Import a module by path, for example
`@spineworkspace/operator-auth/server-session`. Customer applications use One Auth through the Gateway, never this
package.
