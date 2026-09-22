"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Chrome, AlertCircle } from "lucide-react";
import Link from "next/link";
import { getOAuthUrl, getStoredSession } from "@/lib/integratewise";

/**
 * Canonical sign-up entry (Identity Plane). Account creation is
 * provider-agnostic: the Identity authority brokers the OAuth install/sign-in
 * intent and returns a session to /auth/callback, which continues to onboarding
 * or the workspace. No provider SDK lives in the frontend.
 */
export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const session = getStoredSession();
    if (session) {
      router.push("/workspace");
    }
  }, [router]);

  const handleOAuthSignup = () => {
    setError("");
    setLoading(true);
    const oauthUrl = getOAuthUrl("https://gateway.dev.integratewise.ai", "google");
    window.location.href = oauthUrl;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/60 rounded-lg flex items-center justify-center">
              <span className="text-xl font-bold text-primary-foreground">iW</span>
            </div>
          </div>
          <h1 className="text-3xl font-bold">SpineWorkspace</h1>
          <p className="text-muted-foreground">Create your workspace account</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-red-500">{error}</p>
          </div>
        )}

        <Card className="p-6 space-y-4">
          <Button onClick={handleOAuthSignup} disabled={loading} size="lg" className="w-full gap-2">
            <Chrome className="w-4 h-4" />
            {loading ? "Redirecting..." : "Sign up with Google"}
          </Button>
          <p className="text-xs text-muted-foreground text-center">
            Your identity authority provisions the account and returns you to workspace setup.
          </p>
        </Card>

        <div className="text-center text-sm text-muted-foreground space-y-2">
          <p>
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
          <p>
            <Link href="/" className="text-primary hover:underline">
              Back to home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
