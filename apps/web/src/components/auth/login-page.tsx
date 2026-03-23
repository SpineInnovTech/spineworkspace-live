import { useState } from "react";
import { motion } from "motion/react";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, Key } from "lucide-react";
import { LogoMark } from "../landing/Logo";

interface LoginPageProps {
  onLogin?: (email: string, password: string) => void;
  onSignUp?: () => void;
  onForgotPassword?: () => void;
  onGoogleLogin?: () => void;
  onGitHubLogin?: () => void;
  error?: string;
  loading?: boolean;
  googleLoading?: boolean;
  githubLoading?: boolean;
}

const INTEGRATION_LOGOS = ["☁️", "🧡", "💬", "🎧", "💳", "🔵", "📊"];

export function LoginPage({
  onLogin = () => {},
  onSignUp = () => {},
  onForgotPassword = () => {},
  onGoogleLogin,
  error,
  loading,
  googleLoading,
}: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMessage, setForgotMessage] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email, password);
  };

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
            <span className="text-[#F54476]">Amplify your growth.</span>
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
            <LogoMark size={28} color="#364789" />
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
                onClick={() => {
                  onForgotPassword();
                  setForgotMessage(true);
                }}
                className="text-[11px] text-[#4154A3] font-semibold hover:underline"
              >
                Forgot password?
              </button>
            </div>

            {/* Forgot message toast */}
            {forgotMessage && (
              <div className="bg-brand-primary-light/10 border border-brand-primary-light/20 rounded-lg px-3 py-2 text-xs text-brand-primary flex items-center justify-between">
                <span>Password reset link sent to your email.</span>
                <button
                  type="button"
                  onClick={() => setForgotMessage(false)}
                  className="text-brand-primary hover:text-brand-primary-dark ml-2 font-bold"
                >
                  &times;
                </button>
              </div>
            )}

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
              className="w-full bg-[#364789] hover:bg-[#2F3D5E] text-white font-medium py-3 rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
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
            <button onClick={onSignUp} className="text-[#F54476] font-semibold hover:underline">
              Start free trial
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
