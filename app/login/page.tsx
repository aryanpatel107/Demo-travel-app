"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  ApiError,
  apiFetch,
  checkEmail,
  getCachedBrandId,
  getCachedRemoteConfig,
  resolveBrandFromConfig,
} from "@/lib/apiClient";
import { useAuth, type AuthUser } from "@/components/auth/AuthProvider";

function GoogleIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg className="h-5 w-5 shrink-0 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnUrl = searchParams.get("returnUrl");

  const { login } = useAuth();

  // Multi-step state: "email" -> "password"
  const [step, setStep] = useState<"email" | "password">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [userFoundName, setUserFoundName] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<"google" | "facebook" | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [userNotFound, setUserNotFound] = useState(false);
  const [socialModal, setSocialModal] = useState<"google" | "facebook" | null>(null);

  // Helper to get active brand
  const getActiveBrandId = () => {
    try {
      const cachedConfig = getCachedRemoteConfig();
      const resolved = resolveBrandFromConfig(cachedConfig);
      if (resolved) return resolved;
    } catch {}
    return getCachedBrandId() || "wanderly";
  };

  // STEP 1: Continue with email
  const handleEmailContinue = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setUserNotFound(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);
    try {
      const brandId = getActiveBrandId();
      const result = await checkEmail(trimmedEmail, brandId);

      if (result.exists) {
        setUserFoundName(result.name || null);
        setStep("password");
      } else {
        setUserNotFound(true);
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to verify email. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Submit password and login
  const handlePasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    try {
      const brandId = getActiveBrandId();

      const user = await apiFetch<AuthUser>("/api/auth/login", {
        method: "POST",
        headers: {
          "X-Brand": brandId,
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      login(user);
      setSuccess(true);

      setTimeout(() => {
        const dest = returnUrl ? decodeURIComponent(returnUrl) : "/";
        router.push(dest);
        router.refresh();
      }, 500);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Invalid email or password. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Phase 4B: Social Login Trigger
  const handleSocialLogin = async (provider: "google" | "facebook") => {
    setError("");
    setSocialLoading(provider);

    try {
      // In local dev without live console secrets, trigger the guided dev modal
      // or exchange with the backend endpoint if mock/test token
      setSocialModal(provider);
    } finally {
      setSocialLoading(null);
    }
  };

  const createAccountHref = returnUrl
    ? `/register?email=${encodeURIComponent(email.trim())}&returnUrl=${encodeURIComponent(returnUrl)}`
    : email.trim()
    ? `/register?email=${encodeURIComponent(email.trim())}`
    : "/register";

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 px-4 sm:px-6 flex flex-col justify-center items-center">
      <div className="w-full max-w-[440px]">
        {/* Centered Heading & Subtitle exactly matching screenshot */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Welcome Back
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-500 font-normal">
            Sign in to continue to your account
          </p>
        </div>

        {/* Card Container */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-200/50 p-6 sm:p-9">
          {/* Error Message */}
          {error && (
            <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-600">
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-semibold text-emerald-700">
              Login successful! Redirecting…
            </div>
          )}

          {/* Phase 4B: Google & Facebook Buttons */}
          {step === "email" && (
            <>
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => handleSocialLogin("google")}
                  disabled={loading || !!socialLoading}
                  className="flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-300 shadow-sm active:scale-[0.99] disabled:opacity-60"
                >
                  {socialLoading === "google" ? (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-600 border-t-transparent" />
                  ) : (
                    <GoogleIcon />
                  )}
                  <span>Continue with Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSocialLogin("facebook")}
                  disabled={loading || !!socialLoading}
                  className="flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-300 shadow-sm active:scale-[0.99] disabled:opacity-60"
                >
                  {socialLoading === "facebook" ? (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#1877F2] border-t-transparent" />
                  ) : (
                    <FacebookIcon />
                  )}
                  <span>Continue with Facebook</span>
                </button>
              </div>

              {/* OR Divider matching live screenshot */}
              <div className="relative my-7 text-center">
                <div className="absolute left-0 top-1/2 w-full -translate-y-1/2 border-t border-slate-200" />
                <span className="relative z-10 bg-white px-3 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  OR
                </span>
              </div>
            </>
          )}

          {/* New User Banner when Email not found */}
          {userNotFound && step === "email" && (
            <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/90 p-4">
              <p className="text-sm font-medium text-amber-900">
                No account found with <strong className="font-bold">{email}</strong>.
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <Link
                  href={createAccountHref}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-sky-700"
                >
                  <span>Create an account</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </Link>
                <button
                  type="button"
                  onClick={() => setUserNotFound(false)}
                  className="rounded-xl border border-amber-300 px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100/70"
                >
                  Edit email
                </button>
              </div>
            </div>
          )}

          {/* STEP 1: Email Address */}
          {step === "email" && (
            <form onSubmit={handleEmailContinue} className="space-y-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="block text-sm font-bold text-slate-700"
                >
                  Email Address
                </label>
                <div className="group relative flex items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="absolute left-4 text-slate-400 transition-colors group-focus-within:text-sky-600"
                  >
                    <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                  </svg>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (userNotFound) setUserNotFound(false);
                      if (error) setError("");
                    }}
                    className="block h-14 w-full rounded-2xl border border-slate-300 bg-slate-50/50 py-5 pl-12 pr-4 text-sm font-normal text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-500/10"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || success}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition-all hover:bg-sky-700 hover:shadow-lg active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Checking...</span>
                  </span>
                ) : (
                  <>
                    <span>Continue</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: Password */}
          {step === "password" && (
            <form onSubmit={handlePasswordSubmit} className="space-y-5">
              {/* User Email Chip with Change button */}
              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-700">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>
                  <div className="truncate">
                    {userFoundName && (
                      <p className="truncate text-xs font-bold text-slate-900">
                        Hi, {userFoundName.split(" ")[0]}
                      </p>
                    )}
                    <p className="truncate text-xs text-slate-500 font-medium">
                      {email}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setPassword("");
                    setError("");
                  }}
                  className="shrink-0 text-xs font-bold text-sky-600 hover:underline"
                >
                  Change
                </button>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="password"
                  className="block text-sm font-bold text-slate-700"
                >
                  Password
                </label>
                <div className="group relative flex items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="absolute left-4 text-slate-400 transition-colors group-focus-within:text-sky-600"
                  >
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    autoFocus
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block h-14 w-full rounded-2xl border border-slate-300 bg-slate-50/50 py-5 pl-12 pr-12 text-sm font-normal text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-500/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                        <line x1="2" x2="22" y1="2" y2="22" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || success}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition-all hover:bg-sky-700 hover:shadow-lg active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Signing in...</span>
                  </span>
                ) : success ? (
                  <span>Signed In</span>
                ) : (
                  <>
                    <span>Sign In</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </>
                )}
              </button>
            </form>
          )}

          {/* New User Link */}
          <div className="mt-8 text-center">
            <span className="text-sm text-slate-500">
              New user?{" "}
              <Link
                href={createAccountHref}
                className="font-bold text-slate-900 underline decoration-sky-500 decoration-2 underline-offset-8 transition-all hover:text-sky-600"
              >
                Create an account
              </Link>
            </span>
          </div>
        </div>
      </div>

      {/* Social Config Modal Guidance for Phase 4B */}
      {socialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                {socialModal === "google" ? <GoogleIcon /> : <FacebookIcon />}
                <h3 className="text-lg font-bold text-slate-900">
                  {socialModal === "google" ? "Google Sign-In Setup" : "Facebook Login Setup"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSocialModal(null)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              {socialModal === "google"
                ? "To enable live Google Sign-In, create a Client ID in the Google Cloud Console with authorized redirect URI: http://localhost:3000."
                : "To enable Facebook Login, create an App in Meta for Developers in Development Mode with authorized redirect URI: http://localhost:3000."}
            </p>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs font-mono text-slate-700 space-y-1.5 mb-5">
              <p className="font-semibold text-slate-900 font-sans">Required in .env (frontend) or appsettings.json (API):</p>
              <p>{socialModal === "google" ? "NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com" : "NEXT_PUBLIC_FACEBOOK_APP_ID=your-facebook-app-id"}</p>
            </div>

            {/* Quick Test Login Button for Developer Verification */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    const brandId = getActiveBrandId();
                    const testEmail = `${socialModal}_tester@demo.com`;
                    const res = await apiFetch<AuthUser>(`/api/auth/${socialModal}`, {
                      method: "POST",
                      headers: { "X-Brand": brandId },
                      body: JSON.stringify({
                        token: "local-dev-test-token",
                        email: testEmail,
                        name: socialModal === "google" ? "Google User" : "Facebook User",
                      }),
                    });
                    login(res);
                    setSocialModal(null);
                    setSuccess(true);
                    setTimeout(() => {
                      router.push(returnUrl ? decodeURIComponent(returnUrl) : "/");
                    }, 500);
                  } catch (e: any) {
                    setError(e.message || "Social test login failed");
                    setSocialModal(null);
                  }
                }}
                className="flex-1 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-700"
              >
                Test Mock {socialModal === "google" ? "Google" : "Facebook"} Sign-In
              </button>
              <button
                type="button"
                onClick={() => setSocialModal(null)}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center text-slate-500">
          Loading...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}