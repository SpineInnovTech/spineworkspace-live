"use client";

import { useState } from "react";
import Link from "next/link";

const s = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "2rem",
  },
  card: {
    maxWidth: 420,
    width: "100%",
    background: "var(--iw-bg-card)",
    borderRadius: 12,
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    padding: "3rem 2rem",
  },
  logo: {
    fontSize: "1.5rem",
    fontWeight: 700,
    textAlign: "center" as const,
    marginBottom: "0.5rem",
  },
  subtitle: {
    color: "var(--iw-text-muted)",
    fontSize: "0.875rem",
    textAlign: "center" as const,
    marginBottom: "2rem",
  },
  label: {
    display: "block",
    fontSize: "0.875rem",
    fontWeight: 500,
    marginBottom: "0.375rem",
    color: "var(--iw-text-primary)",
  },
  input: {
    width: "100%",
    padding: "0.625rem 0.75rem",
    borderRadius: 8,
    border: "1px solid var(--iw-border)",
    fontSize: "0.875rem",
    outline: "none",
    boxSizing: "border-box" as const,
    marginBottom: "1rem",
  },
  button: {
    width: "100%",
    padding: "0.75rem 1rem",
    borderRadius: 8,
    border: "none",
    background: "var(--iw-primary)",
    color: "var(--iw-text-inverse)",
    fontSize: "0.875rem",
    fontWeight: 600,
    cursor: "pointer",
    marginTop: "0.5rem",
  },
  footer: {
    textAlign: "center" as const,
    marginTop: "1.5rem",
    fontSize: "0.875rem",
    color: "var(--iw-text-muted)",
  },
  link: {
    color: "var(--iw-primary)",
    textDecoration: "none",
    fontWeight: 500,
  },
  error: {
    background: "var(--iw-danger-soft)",
    color: "var(--iw-danger)",
    padding: "0.75rem",
    borderRadius: 8,
    fontSize: "0.875rem",
    marginBottom: "1rem",
  },
  success: {
    background: "#f0fdf4",
    color: "#16a34a",
    padding: "0.75rem",
    borderRadius: 8,
    fontSize: "0.875rem",
    marginBottom: "1rem",
  },
};

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/v1/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, company, action: "sign-up" }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.message || "Sign up failed");
        return;
      }

      const data = await res.json();
      if (data.token) {
        localStorage.setItem("iw_api_token", data.token);
        window.location.href = data.redirectTo || "/onboarding";
      } else {
        setSuccess("Account created! Check your email to verify.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.container}>
      <div style={s.card}>
        <div style={s.logo}>SpineWorkspace</div>
        <p style={s.subtitle}>Create your workspace account</p>

        {error && <div style={s.error}>{error}</div>}
        {success && <div style={s.success}>{success}</div>}

        <form onSubmit={handleSubmit}>
          <label style={s.label}>Full Name</label>
          <input
            type="text"
            style={s.input}
            placeholder="Jane Smith"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label style={s.label}>Work Email</label>
          <input
            type="email"
            style={s.input}
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label style={s.label}>Company</label>
          <input
            type="text"
            style={s.input}
            placeholder="Acme Corp"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />

          <label style={s.label}>Password</label>
          <input
            type="password"
            style={s.input}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />

          <button type="submit" style={s.button} disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p style={s.footer}>
          Already have an account?{" "}
          <Link href="/sign-in" style={s.link}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
