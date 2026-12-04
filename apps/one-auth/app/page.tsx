import { DEFAULT_DESTINATION, clerkSignInUrl } from "@/lib/destinations";

/**
 * One Auth landing.
 *
 * It states the session condition and offers exactly one action. It does not render an application launcher of its own:
 * the launcher belongs to whoever holds a verified actor, and nothing here has one yet.
 */
export default function OneAuthHome() {
  const issuer = process.env.CLERK_ISSUER ?? "https://clerk.spineworkspace.com";
  const configured = Boolean(process.env.CLERK_ISSUER);

  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: "96px 24px" }}>
      <p style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "#5E6785", margin: 0 }}>
        Spine Workspace · One Auth
      </p>
      <h1 style={{ fontSize: 32, lineHeight: 1.1, letterSpacing: "-0.03em", margin: "16px 0 12px" }}>
        One place to sign in. Every application already trusts it.
      </h1>
      <p style={{ fontSize: 15, lineHeight: 1.6, color: "#5E6785", margin: 0 }}>
        Authentication is Clerk. Authorization is One Access at the Gateway. This page holds no tenant, no role and no
        entitlement — it only starts the sign-in and returns you to the application you came from.
      </p>
      <a
        href={clerkSignInUrl(issuer, DEFAULT_DESTINATION)}
        style={{ display: "inline-block", marginTop: 28, padding: "12px 20px", borderRadius: 12, background: "#1A5CFF", color: "#fff", fontWeight: 600, textDecoration: "none" }}
      >
        Sign in
      </a>
      <p style={{ marginTop: 20, fontSize: 12, color: "#9AA3BC" }}>
        Session: not established. Issuer: <code>{issuer}</code>{configured ? "" : " (from default, not env)"}
      </p>
    </main>
  );
}
