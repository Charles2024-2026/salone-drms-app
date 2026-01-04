"use client";

import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import PasswordInput from "@/components/ui/PasswordInput";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const verified = searchParams.get("verified");
    const reset = searchParams.get("reset");
    if (verified === "true") {
      setSuccess("Email verified successfully! You can now sign in.");
    } else if (reset === "true") {
      setSuccess("Password reset successfully! You can now sign in.");
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
        setLoading(false);
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-white py-12 md:py-16">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="mb-8">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white font-bold text-xl">
                SL
              </div>
              <div>
                <div className="font-bold text-xl text-foreground">Salone DRMS</div>
                <div className="text-sm text-foreground-muted">Agency Portal</div>
              </div>
            </Link>
          </div>

          <h1 className="text-2xl font-bold text-foreground mb-2">Welcome back</h1>
          <p className="text-foreground-muted mb-8">
            Sign in to access the disaster management dashboard
          </p>

          {error && (
            <div className="bg-danger-light border border-danger/30 rounded-lg p-4 mb-6 flex items-center gap-3">
              <svg className="h-5 w-5 text-danger shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-danger">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-success-light border border-success/30 rounded-lg p-4 mb-6 flex items-center gap-3">
              <svg className="h-5 w-5 text-success shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-success">{success}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="your@email.com"
              />
            </div>

            <PasswordInput
              id="password"
              label="Password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary/20"
                />
                <span className="text-sm text-foreground-muted">Remember me</span>
              </label>
              <Link href="/forgot-password" className="text-sm font-medium text-primary hover:underline">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-border">
            <p className="text-sm text-foreground-muted text-center mb-4">
              Demo accounts for testing:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="bg-background-secondary rounded-lg p-3">
                <p className="font-medium text-foreground">Super Admin</p>
                <p className="text-foreground-muted">superadmin@ndma.gov.sl</p>
                <p className="text-foreground-muted">admin123</p>
              </div>
              <div className="bg-background-secondary rounded-lg p-3">
                <p className="font-medium text-foreground">Coordinator</p>
                <p className="text-foreground-muted">coordinator@ndma.gov.sl</p>
                <p className="text-foreground-muted">coordinator123</p>
              </div>
              <div className="bg-background-secondary rounded-lg p-3">
                <p className="font-medium text-foreground">Responder</p>
                <p className="text-foreground-muted">responder1@redcross.sl</p>
                <p className="text-foreground-muted">responder123</p>
              </div>
              <div className="bg-background-secondary rounded-lg p-3">
                <p className="font-medium text-foreground">User</p>
                <p className="text-foreground-muted">citizen@gmail.com</p>
                <p className="text-foreground-muted">user123</p>
              </div>
              <div className="bg-background-secondary rounded-lg p-3">
                <p className="font-medium text-foreground">Viewer</p>
                <p className="text-foreground-muted">viewer@ndma.gov.sl</p>
                <p className="text-foreground-muted">viewer123</p>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-2">
            <p className="text-center text-sm text-foreground-muted">
              Don't have an account?{" "}
              <Link href="/signup" className="font-medium text-primary hover:underline">
                Sign up
              </Link>
            </p>
            <p className="text-center text-sm text-foreground-muted">
              Not an agency member?{" "}
              <Link href="/" className="font-medium text-primary hover:underline">
                Return Home
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Decorative */}
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-primary to-primary-dark items-center justify-center p-12">
        <div className="max-w-lg text-center">
          <div className="w-24 h-24 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-8">
            <svg className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">
            Protecting Sierra Leone Together
          </h2>
          <p className="text-white/80 leading-relaxed">
            Access real-time disaster data, coordinate response efforts, and manage resources 
            to protect communities across the nation.
          </p>
          <div className="flex items-center justify-center gap-8 mt-12 text-white/60 text-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">24/7</div>
              <div>Monitoring</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white">4</div>
              <div>Regions</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white">10+</div>
              <div>Agencies</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
