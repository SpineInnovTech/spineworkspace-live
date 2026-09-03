import Link from "next/link";

export default function HomePage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
      }}
    >
      <div>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "1rem" }}>SpineWorkspace</h1>
        <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>Sign in to your workspace</p>

        <div style={{ display: "gap", flexDirection: "column", alignItems: "center" }}>
          <Link href="/sign-in" style={{ display: "block", marginBottom: "0.5rem" }}>
            Sign In
          </Link>
          <Link href="/sign-up" style={{ display: "block" }}>
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}
