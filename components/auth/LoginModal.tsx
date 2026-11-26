"use client";

import React, { useEffect, useState } from "react";
import {
  ApiError,
  apiFetch,
  checkEmail,
  getCachedBrandId,
  getCachedRemoteConfig,
  resolveBrandFromConfig,
} from "@/lib/apiClient";
import type { AuthUser } from "./AuthProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";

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

export type LoginModalProps = {
  open: boolean;
  reason?: string;
  onClose: () => void;
  onAuthenticated: (user: AuthUser) => void;
};

export function LoginModal({
  open,
  reason,
  onClose,
  onAuthenticated,
}: LoginModalProps) {
  const [step, setStep] = useState<"email" | "password" | "register">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [userFoundName, setUserFoundName] = useState<string | null>(null);

  // Registration fields
  const [regName, setRegName] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [socialModal, setSocialModal] = useState<"google" | "facebook" | null>(null);
  const [error, setError] = useState("");
  const [userNotFound, setUserNotFound] = useState(false);
  const { t } = useLocalization();

  // Reset transient state whenever modal opens
  useEffect(() => {
    if (open) {
      setError("");
      setUserNotFound(false);
      setSocialModal(null);
      setPassword("");
      setRegConfirmPassword("");
      setStep("email");
    }
  }, [open]);

  // Close on Escape and lock body scroll while open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const getActiveBrandId = () => {
    try {
      const cachedConfig = getCachedRemoteConfig();
      const resolved = resolveBrandFromConfig(cachedConfig);
      if (resolved) return resolved;
    } catch { }
    return getCachedBrandId() || "wanderly";
  };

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
      setError(err instanceof Error ? err.message : "Unable to verify email. Please try again.");
    } finally {
      setLoading(false);
    }
  };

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
        headers: { "X-Brand": brandId },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });
      onAuthenticated(user);
    } catch (err: unknown) {
      if (err instanceof ApiError || err instanceof Error) {
        setError(err.message);
      } else {
        setError("Invalid email or password. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!regName.trim() || !email.trim() || !password) {
      setError("Please complete all required fields.");
      return;
    }
    if (password !== regConfirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const brandId = getActiveBrandId();
      await apiFetch<{ id: string }>("/api/auth/register", {
        method: "POST",
        headers: { "X-Brand": brandId },
        body: JSON.stringify({
          name: regName.trim(),
          email: email.trim(),
          password,
          confirmPassword: regConfirmPassword,
        }),
      });

      const loggedInUser = await apiFetch<AuthUser>("/api/auth/login", {
        method: "POST",
        headers: { "X-Brand": brandId },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      onAuthenticated(loggedInUser);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSocialMockLogin = async (provider: "google" | "facebook") => {
    setError("");
    setLoading(true);
    try {
      const brandId = getActiveBrandId();
      const testEmail = `${provider}_tester@demo.com`;
      const res = await apiFetch<AuthUser>(`/api/auth/${provider}`, {
        method: "POST",
        headers: { "X-Brand": brandId },
        body: JSON.stringify({
          token: "local-dev-test-token",
          email: testEmail,
          name: provider === "google" ? "Google User" : "Facebook User",
        }),
      });
      setSocialModal(null);
      onAuthenticated(res);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Social login failed.");
      setSocialModal(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[440px] rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-2xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Modal Header */}
        <div className="mb-5 pr-8">
          <h2 id="login-modal-title" className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {step === "register" ? t("auth.createAccount", "Create Account") : t("auth.signInTitle", "Sign in to continue")}
          </h2>
          {reason ? (
            <p className="mt-2 rounded-xl bg-amber-50 border border-amber-200/80 px-3 py-2 text-xs font-semibold text-amber-900 flex items-start gap-2">
              <span className="shrink-0 leading-none">🔒</span>
              <span>{reason}</span>
            </p>
          ) : (
            <p className="mt-1.5 text-sm text-slate-500">
              {step === "register"
                ? t("auth.createSubtitle", "Create your account without leaving this page")
                : t("auth.signInSubtitle", "Sign in right here without losing your progress")}
            </p>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-600">
            {error}
          </div>
        )}

        {/* Social Buttons on Email Step */}
        {step === "email" && !socialModal && (
          <>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setSocialModal("google")}
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-300 shadow-xs disabled:opacity-60 cursor-pointer"
              >
                <GoogleIcon />
                <span>{t("auth.continueGoogle", "Continue with Google")}</span>
              </button>

              <button
                type="button"
                onClick={() => setSocialModal("facebook")}
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-300 shadow-xs disabled:opacity-60 cursor-pointer"
              >
                <FacebookIcon />
                <span>{t("auth.continueFacebook", "Continue with Facebook")}</span>
              </button>
            </div>

            <div className="relative my-5 text-center">
              <div className="absolute left-0 top-1/2 w-full -translate-y-1/2 border-t border-slate-200" />
              <span className="relative z-10 bg-white px-3 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
                {t("auth.or", "OR")}
              </span>
            </div>
          </>
        )}

        {/* Quick Social Dev Confirmation */}
        {socialModal && (
          <div className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex items-center gap-2.5">
              {socialModal === "google" ? <GoogleIcon /> : <FacebookIcon />}
              <h3 className="text-sm font-bold text-slate-900">
                {socialModal === "google" ? "Google Sign-In" : "Facebook Login"}
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Sign in with a local demo {socialModal === "google" ? "Google" : "Facebook"} session to continue right on this page.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSocialMockLogin(socialModal)}
                className="flex-1 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Signing in..." : `Continue as ${socialModal === "google" ? "Google" : "Facebook"} User`}
              </button>
              <button
                type="button"
                onClick={() => setSocialModal(null)}
                className="rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-white cursor-pointer"
              >
                Back
              </button>
            </div>
          </div>
        )}

        {/* Unregistered Email Prompt */}
        {userNotFound && step === "email" && !socialModal && (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50/90 p-3.5">
            <p className="text-xs font-medium text-amber-900">
              No account found with <strong className="font-bold">{email}</strong>.
            </p>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setUserNotFound(false);
                  setError("");
                  setPassword("");
                  setStep("register");
                }}
                className="flex-1 rounded-xl bg-sky-600 px-3 py-2 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
              >
                Create an account →
              </button>
              <button
                type="button"
                onClick={() => setUserNotFound(false)}
                className="rounded-xl border border-amber-300 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100/70 cursor-pointer"
              >
                Edit email
              </button>
            </div>
          </div>
        )}

        {/* STEP 1: Email */}
        {step === "email" && !socialModal && (
          <form onSubmit={handleEmailContinue} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="modal-login-email" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Email Address
              </label>
              <input
                id="modal-login-email"
                type="email"
                autoComplete="email"
                autoFocus
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (userNotFound) setUserNotFound(false);
                  if (error) setError("");
                }}
                className="block h-12 w-full rounded-2xl border border-slate-300 bg-slate-50/50 px-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-500/10"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition-all hover:bg-sky-700 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Checking..." : "Continue →"}
            </button>
          </form>
        )}

        {/* STEP 2: Password */}
        {step === "password" && (
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5">
              <div className="truncate">
                {userFoundName && (
                  <p className="truncate text-xs font-bold text-slate-900">
                    Hi, {userFoundName.split(" ")[0]}
                  </p>
                )}
                <p className="truncate text-xs text-slate-500 font-medium">{email}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setPassword("");
                  setError("");
                }}
                className="shrink-0 text-xs font-bold text-sky-600 hover:underline cursor-pointer"
              >
                Change
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="modal-login-password" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  id="modal-login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  autoFocus
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block h-12 w-full rounded-2xl border border-slate-300 bg-slate-50/50 pl-4 pr-11 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-500/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition-all hover:bg-sky-700 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </form>
        )}

        {/* STEP 3: Inline Registration */}
        {step === "register" && (
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="modal-reg-name" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Full Name
              </label>
              <input
                id="modal-reg-name"
                type="text"
                required
                autoFocus
                placeholder="Your full name"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="block h-11 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="modal-reg-email" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Email Address
              </label>
              <input
                id="modal-reg-email"
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block h-11 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="modal-reg-password" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Password
              </label>
              <input
                id="modal-reg-password"
                type="password"
                required
                minLength={6}
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block h-11 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="modal-reg-confirm" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Confirm Password
              </label>
              <input
                id="modal-reg-confirm"
                type="password"
                required
                minLength={6}
                placeholder="Confirm password"
                value={regConfirmPassword}
                onChange={(e) => setRegConfirmPassword(e.target.value)}
                className="block h-11 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition-all hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Creating account..." : "Create Account & Sign In →"}
            </button>
          </form>
        )}

        {/* Footer mode toggle */}
        <div className="mt-5 text-center text-xs text-slate-500">
          {step === "register" ? (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep("email");
                }}
                className="font-bold text-slate-900 underline decoration-sky-500 decoration-2 underline-offset-4 hover:text-sky-600 cursor-pointer"
              >
                Sign in
              </button>
            </>
          ) : (
            <>
              New user?{" "}
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setPassword("");
                  setStep("register");
                }}
                className="font-bold text-slate-900 underline decoration-sky-500 decoration-2 underline-offset-4 hover:text-sky-600 cursor-pointer"
              >
                Create an account
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
