"use client";

import { useState, useEffect } from "react";
import { Sun, Moon, Menu, X, ArrowRight, TrendingUp, LogOut, Wallet } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import AuthModals from "./AuthModals";

export default function Navbar() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Auth Modal States
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "register">("login");

  // Zustand Auth Store
  const { user, isAuthenticated, logout, initializeAuth } = useAuthStore();

  useEffect(() => {
    // Hydrate local auth storage
    initializeAuth();

    // Sync initial theme state with class list
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");

    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [initializeAuth]);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
      document.documentElement.style.colorScheme = "dark";
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.style.colorScheme = "light";
      localStorage.setItem("theme", "light");
    }
  };

  const openAuth = (tab: "login" | "register") => {
    setAuthTab(tab);
    setIsAuthOpen(true);
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { name: "Features", href: "#features" },
    { name: "Markets", href: "#live-markets" },
    { name: "Charts", href: "#charts" },
    { name: "Portfolio", href: "#portfolio" },
    { name: "Analytics", href: "#analytics" },
    { name: "FAQ", href: "#faq" },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-black/5 dark:border-white/5 bg-[#f8fafc]/70 dark:bg-[#030712]/75 backdrop-blur-md"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center gap-2">
              <a href="#" className="flex items-center gap-2.5 group">
                <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white shadow-lg shadow-indigo-500/20 dark:shadow-indigo-500/10 group-hover:scale-105 transition-transform duration-300">
                  <TrendingUp className="w-5 h-5" />
                  <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-zinc-900 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
                  Trade<span className="text-indigo-500 dark:text-indigo-400">Lab</span>
                </span>
              </a>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="text-sm font-medium text-zinc-600 hover:text-indigo-500 dark:text-zinc-400 dark:hover:text-white transition-colors duration-200"
                >
                  {link.name}
                </a>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="hidden md:flex items-center gap-4">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-600 hover:text-indigo-500 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all duration-200"
                aria-label="Toggle Theme"
              >
                {theme === "dark" ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
              </button>

              {isAuthenticated && user ? (
                // Logged In Desktop State
                <div className="flex items-center gap-5">
                  <div className="flex items-center gap-2 bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/10 rounded-xl px-3 py-1.5">
                    <Wallet className="w-3.5 h-3.5 text-indigo-500" />
                    <span className="text-xs font-mono font-bold text-indigo-650 dark:text-indigo-400">
                      ₹{user.walletBalance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                    {user.name}
                  </span>
                  <button
                    onClick={logout}
                    className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-600 hover:text-rose-500 dark:text-zinc-400 dark:hover:text-rose-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors duration-200"
                    title="Sign Out"
                  >
                    <LogOut className="w-[18px] h-[18px]" />
                  </button>
                </div>
              ) : (
                // Logged Out Desktop State
                <>
                  <button
                    onClick={() => openAuth("login")}
                    className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:text-indigo-500 dark:hover:text-white transition-colors duration-200 px-3 py-2 cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => openAuth("register")}
                    className="flex items-center gap-1.5 px-4.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-sm font-semibold shadow-md shadow-indigo-600/10 hover:shadow-lg hover:shadow-indigo-600/20 active:scale-98 transition-all duration-200 cursor-pointer"
                  >
                    Start Trading
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="flex md:hidden items-center gap-3">
              {/* Theme Toggle Mobile */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                aria-label="Toggle Theme"
              >
                {theme === "dark" ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
              </button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-zinc-200 dark:border-zinc-800 bg-[#f8fafc] dark:bg-[#030712] transition-colors duration-300">
            <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-base font-medium text-zinc-600 hover:text-indigo-500 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
                >
                  {link.name}
                </a>
              ))}
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-col gap-3 px-3">
                {isAuthenticated && user ? (
                  // Logged In Mobile State
                  <div className="flex flex-col gap-3 px-1 py-2">
                    <div className="flex items-center justify-between text-sm font-semibold">
                      <span className="text-zinc-500">Account:</span>
                      <span className="text-zinc-800 dark:text-zinc-100">{user.name}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm font-semibold">
                      <span className="text-zinc-500">Balance:</span>
                      <span className="text-emerald-500 font-mono">
                        ₹{user.walletBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-rose-500/25 text-rose-500 text-base font-semibold hover:bg-rose-500/5 transition-colors mt-2"
                    >
                      <LogOut className="w-4.5 h-4.5" />
                      Sign Out
                    </button>
                  </div>
                ) : (
                  // Logged Out Mobile State
                  <>
                    <button
                      onClick={() => openAuth("login")}
                      className="w-full text-center py-2 text-base font-semibold text-zinc-700 dark:text-zinc-300 hover:text-indigo-500 dark:hover:text-white transition-colors"
                    >
                      Sign In
                    </button>
                    <button
                      onClick={() => openAuth("register")}
                      className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-indigo-600 text-white text-base font-semibold shadow-md shadow-indigo-600/10"
                    >
                      Start Trading
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Glassmorphism Auth Modals Overlay */}
      <AuthModals
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        initialTab={authTab}
      />
    </>
  );
}
