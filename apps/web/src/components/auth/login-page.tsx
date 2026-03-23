import { useState } from "react";
import { motion } from "motion/react";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, Key } from "lucide-react";
import { LogoMark } from "../landing/Logo";

interface LoginPageProps {
  onLogin?: (email: string, password: string) => void;
  onSignUp?: () => void;
  onForgotPassword?: (email: string) => Promise<boolean>;
  onGoogleLogin?: () => void;
  onGitHubLogin?: () => void;
  error?: string;
  loading?: boolean;
  googleLoading?: boolean;
  githubLoading?: boolean;
  forgotLoading?: boolean;
}

const INTEGRATION_LOGOS = ["☁️", "🧡", "💬", "🎧", "💳", "🔵", "📊"];

export function LoginPage({
  onLogin = () => {},
  onSignUp = () => {},
  onForgotPassword,
  onGoogleLogin,
  onGitHubLogin,
  error,
  loading,
  googleLoading,
  githubLoading,
  forgotLoading,
}: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotForm, setShowForgotForm] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [forgotError, setForgotError] = useState("");

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError("");
    
    if (!forgotEmail || !forgotEmail.includes("@")) {
      setForgotError("Please enter a valid email address");
      return;
    }

    if (onForgotPassword) {
      const success = await onForgotPassword(forgotEmail);
      if (success) {
        setForgotSuccess(true);
      }
    }
  };

  const handleBackToLogin = () => {
    setShowForgotForm(false);
    setForgotSuccess(false);
    setForgotError("");
    setForgotEmail("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email, password);
  };

  // Forgot Password Form
  if (showForgotForm) {
    return (
      <div className="min-h-screen flex bg-brand-bg font-sans">
        {/* Left — Brand Panel */}
        <div className="hidden lg:flex lg:w-[480px] xl:w-[560px] bg-[#5A7AA0] flex-col justify-between p-12 relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full border border-white"
                style={{
                  width: `${200 + i * 160}px`,
                  height: `${200 + i * 160}px`,
                }}
              />
            ))}
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <LogoMark size={28} color="#FFFFFF" />
              <span className="text-xl font-bold text-white tracking-tight">
                IntegrateWise
              </span>
            </div>
            <p className="text-white/60 text-xs font-medium">AI-Native Integration Intelligence</p>
          </div>

          <div className="relative z-10 space-y-6 mt-[-40px]">
            <h2 className="text-[40px] font-bold text-white leading-[1.1] tracking-tight">
              Reset your
              <br />
              <span className="text-[#C97A8A]">password.</span>
            </h2>
            <p className="text-white/70 text-sm leading-relaxed max-w-sm">
              We will send you a link to reset your password. Check your inbox and follow the instructions.
            </p>
          </div>

          <div className="relative z-10 text-white/40 text-[10px]">
            &copy; 2026 IntegrateWise. All rights reserved.
          </div>
        </div>

        {/* Right — Forgot Password Form */}
        <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-[400px]"
          >
            <button
              onClick={handleBackToLogin}
              className="text-xs text-brand-gray-500 hover:text-brand-primary mb-6 flex items-center gap-1"
            >
              ← Back to login
            </button>

            {forgotSuccess ? (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-[#10B981]/10 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8 text-[#10B981]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h1 className="text-2xl font-bold text-[#1B2544]">Check your email</h1>
                <p className="text-sm text-brand-gray-500">
                  We have sent a password reset link to <strong>{forgotEmail}</strong>
                </p>
                <button
                  onClick={handleBackToLogin}
                  className="text-brand-primary font-semibold text-sm hover:underline"
                >
                  Return to login
                </button>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <h1 className="text-2xl font-bold text-[#1B2544] mb-2 tracking-tight">Forgot password?</h1>
                  <p className="text-sm text-brand-gray-500">
                    Enter your email and we will send you a reset link.
                  </p>
                </div>

                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-[#475578] mb-1.5 block">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gray-400" />
                      <input
                        type="email"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full bg-white border border-brand-gray-200 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all placeholder:text-brand-gray-400 text-brand-gray-900"
                        required
                      />
                    </div>
                  </div>

                  {forgotError && (
                    <div className="bg-brand-error/10 border border-brand-error/20 rounded-lg px-3 py-2 text-xs text-brand-error">
                      {forgotError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full bg-[#5A7AA0] hover:bg-[#4A6A90] text-white font-medium py-3 rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {forgotLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        Send reset link <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-brand-bg font-sans">
      {/* Left — Brand Panel */}
      <div className="hidden lg:flex lg:w-[480px] xl:w-[560px] bg-[#364789] flex-col justify-between p-12 relative overflow-hidden">
        {/* Subtle background concentric rings overlay */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full border border-white"
              style={{
                width: `${200 + i * 160}px`,
                height: `${200 + i * 160}px`,
              }}
            />
          ))}
        </div>

        {/* Logo and Subheadline */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <LogoMark size={28} color="#FFFFFF" />
            <span className="text-xl font-bold text-white tracking-tight">
              IntegrateWise
            </span>
          </div>
          <p className="text-white/60 text-xs font-medium">AI-Native Integration Intelligence</p>
        </div>

        {/* Main Marketing Copy */}
        <div className="relative z-10 space-y-6 mt-[-40px]">
          <h2 className="text-[40px] font-bold text-white leading-[1.1] tracking-tight">
            Unify your tools.
            <br />
            <span className="text-[#C97A8A]">Amplify your growth.</span>
          </h2>
          <p className="text-white/70 text-sm leading-relaxed max-w-sm">
            Connect every tool in your stack. IntegrateWise turns fragmented data into goal-aligned intelligence — from reality to action.
          </p>

          {/* Integration orbit / connect ribbon */}
          <div className="flex items-center gap-4 mt-12">
            <span className="text-[10px] text-white/50 uppercase font-bold tracking-widest">
              CONNECTS WITH
            </span>
            <div className="flex -space-x-1.5">
              {INTEGRATION_LOGOS.map((logo, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3 + i * 0.05 }}
                  className="w-7 h-7 rounded bg-white/10 flex items-center justify-center text-xs border border-white/20 backdrop-blur-sm"
                >
                  {logo}
                </motion.div>
              ))}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.8 }}
                className="w-7 h-7 rounded bg-white/5 flex items-center justify-center text-[9px] text-white/60 font-bold border border-white/20 backdrop-blur-sm shadow-inner"
              >
                +40
              </motion.div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 text-white/40 text-[10px]">
          &copy; 2026 IntegrateWise. All rights reserved.
        </div>
      </div>

      {/* Right — Login Form Area */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-[400px]"
        >
          {/* Mobile Logo fallback */}
          <div className="lg:hidden mb-12 flex items-center gap-3">
            <LogoMark size={28} color="#5A7AA0" />
            <span className="text-xl font-bold text-[#1B2544] tracking-tight">
              IntegrateWise
            </span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-[#1B2544] mb-2 tracking-tight">Welcome back</h1>
            <p className="text-sm text-brand-gray-500">Sign in to your workspace</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label className="text-xs font-bold text-[#475578] mb-1.5 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full bg-white border border-brand-gray-200 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-brand-gray-900 placeholder:text-brand-gray-400"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="text-xs font-bold text-[#475578] mb-1.5 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-white border border-brand-gray-200 rounded-lg pl-10 pr-10 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-brand-gray-900 placeholder:text-brand-gray-400"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-gray-400 hover:text-brand-gray-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Forgot Password action */}
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowForgotForm(true)}
                className="text-[11px] text-[#5A7AA0] font-semibold hover:underline"
              >
                Forgot password?
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-brand-error/10 border border-brand-error/20 rounded-lg px-3 py-2 text-xs text-brand-error">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#5A7AA0] hover:bg-[#4A6A90] text-white font-medium py-3 rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Sign In <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Social Divider */}
          <div className="flex items-center gap-3 my-8">
            <div className="flex-1 h-px bg-brand-gray-200" />
            <span className="text-[10px] text-brand-gray-400 uppercase font-bold tracking-wider">
              OR CONTINUE WITH
            </span>
            <div className="flex-1 h-px bg-brand-gray-200" />
          </div>

          {/* Social Logins */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onGoogleLogin?.()}
              disabled={googleLoading}
              className="flex items-center justify-center gap-2 bg-white border border-brand-gray-200 rounded-lg py-2.5 text-xs font-semibold text-brand-gray-800 hover:bg-brand-gray-50 transition-all disabled:opacity-50"
            >
              {googleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-brand-gray-400" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
              )}
              Google
            </button>
            <button
              type="button"
              className="flex items-center justify-center gap-2 bg-white border border-brand-gray-200 rounded-lg py-2.5 text-xs font-semibold text-brand-gray-800 hover:bg-brand-gray-50 transition-all disabled:opacity-50"
            >
              <Key className="w-4 h-4 text-[#F5B544]" strokeWidth={2.5} />
              SSO
            </button>
          </div>

          {/* Sign Up Link */}
          <p className="text-center text-[13px] text-brand-gray-500 mt-8">
            Don't have an account?{" "}
            <button onClick={onSignUp} className="text-[#C97A8A] font-semibold hover:underline">
              Start free trial
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
