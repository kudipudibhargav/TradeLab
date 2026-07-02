"use client";

import { useState, useEffect } from "react";
import { X, Mail, Lock, User, AlertCircle, ArrowRight, Chrome } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

interface AuthModalsProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: "login" | "register";
}

export default function AuthModals({ isOpen, onClose, initialTab = "login" }: AuthModalsProps) {
  const [tab, setTab] = useState<"login" | "register">(initialTab);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const { login, register, loginWithGoogle, isLoading, error, clearError } = useAuthStore();

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setValidationError(null);
      clearError();
    }
  }, [initialTab, isOpen, clearError]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    clearError();

    if (!email || !password) {
      setValidationError("All fields are required.");
      return;
    }

    if (tab === "register" && !name) {
      setValidationError("Please enter your name.");
      return;
    }

    try {
      if (tab === "login") {
        await login({ email, password });
        onClose();
        // Reset fields
        setEmail("");
        setPassword("");
      } else {
        await register({ name, email, password });
        // Automatically log user in upon successful sign up
        await login({ email, password });
        onClose();
        setName("");
        setEmail("");
        setPassword("");
      }
    } catch (err) {
      // Error is already set in the store
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
      onClose();
    } catch (err) {
      // Error handled in store
    }
  };

  const handleDemoLogin = async () => {
    try {
      await login({ email: "demo@tradelab.com", password: "password" });
      onClose();
    } catch (err) {
      // Error handled in store
    }
  };

  const handleTabChange = (nextTab: "login" | "register") => {
    setTab(nextTab);
    setValidationError(null);
    clearError();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl border border-zinc-200/50 dark:border-zinc-800/50 animate-[scaleUp_0.3s_cubic-bezier(0.16,1,0.3,1)] z-10">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Logo Banner */}
        <div className="text-center mb-6">
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-zinc-900 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
            Trade<span className="text-indigo-500">Lab</span>
          </span>
          <p className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mt-1 font-mono">
            {tab === "login" ? "Sign In to Terminal" : "Create Simulation Account"}
          </p>
        </div>

        {/* Tab switchers */}
        <div className="grid grid-cols-2 gap-2 bg-zinc-100 dark:bg-black/40 p-1.5 rounded-2xl mb-6">
          <button
            onClick={() => handleTabChange("login")}
            className={`py-2 rounded-xl text-xs font-bold transition-all duration-300 ${
              tab === "login"
                ? "bg-indigo-650 dark:bg-indigo-500 text-white shadow-md shadow-indigo-600/10"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-850 dark:hover:text-white"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => handleTabChange("register")}
            className={`py-2 rounded-xl text-xs font-bold transition-all duration-300 ${
              tab === "register"
                ? "bg-indigo-650 dark:bg-indigo-500 text-white shadow-md shadow-indigo-600/10"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-850 dark:hover:text-white"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Error notifications */}
        {(validationError || error) && (
          <div className="flex items-start gap-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-2xl p-4 text-xs font-medium mb-5 leading-relaxed">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{validationError || error}</span>
          </div>
        )}

        {/* Auth form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Name Field (Register only) */}
          {tab === "register" && (
            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-zinc-400" />
                <input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-black/25 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all duration-200"
                />
              </div>
            </div>
          )}

          {/* Email Field */}
          <div>
            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-zinc-400" />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-black/25 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all duration-200"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                Password
              </label>
              {tab === "login" && (
                <a
                  href="#forgot"
                  className="text-[9px] font-bold text-indigo-500 hover:underline tracking-wider"
                >
                  Forgot Password?
                </a>
              )}
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-zinc-400" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-black/25 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all duration-200"
              />
            </div>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-1.5 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-50 dark:hover:bg-zinc-100 text-white dark:text-zinc-950 font-bold shadow-lg shadow-indigo-650/15 dark:shadow-white/5 active:scale-98 transition-all disabled:opacity-50 mt-2"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : tab === "login" ? (
              <>
                Sign In
                <ArrowRight className="w-4.5 h-4.5" />
              </>
            ) : (
              <>
                Create Wallet Account
                <ArrowRight className="w-4.5 h-4.5" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-5 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-200 dark:border-zinc-800/80" />
          </div>
          <span className="relative bg-background dark:bg-[#080d19] px-3.5 text-[9px] uppercase tracking-widest text-zinc-400 font-mono">
            Or connect instantly
          </span>
        </div>

        {/* Quick Sandbox Login buttons */}
        <div className="flex flex-col gap-2.5">
          {tab === "login" && (
            <button
              onClick={handleDemoLogin}
              type="button"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-indigo-500/5 hover:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold transition-all border border-indigo-500/15 cursor-pointer"
            >
              🚀 Instant Login (Demo Account)
            </button>
          )}

          {/* Google Authentication button */}
          <button
            onClick={handleGoogleLogin}
            type="button"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/10 hover:bg-zinc-100 dark:hover:bg-white/5 text-zinc-700 dark:text-zinc-300 text-xs font-semibold backdrop-blur-sm transition-all cursor-pointer"
          >
            <Chrome className="w-4 h-4 text-indigo-500" />
            Continue with Google Auth
          </button>
        </div>
      </div>
    </div>
  );
}
