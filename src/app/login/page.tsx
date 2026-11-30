"use client";

import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import { clearSyncedLocalData } from "@/lib/db/dexie-db";
import { emitOfflineSyncChange } from "@/lib/offline-sync";
import { APP_NAME } from "@/config/app";
import { cn } from "@/lib/cn";

type AuthMode = "signin" | "signup";

export default function LoginPage() {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function completeAuthNavigation() {
    try {
      await fetch("/api/auth/bootstrap", { method: "POST" });
    } catch {
      // Non-fatal: user can still enter the app.
    }
    await clearSyncedLocalData();
    emitOfflineSyncChange();
    queryClient.clear();
    const params = new URLSearchParams(window.location.search);
    const next = params.get("next");
    const target = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
    window.location.replace(target);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    let navigating = false;

    try {
      const supabase = createSupabaseBrowserClient();

      if (mode === "signin") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;

        navigating = true;
        await completeAuthNavigation();
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (signUpError) throw signUpError;

        if (data.session) {
          navigating = true;
          await completeAuthNavigation();
        } else {
          setMessage("Check your email to confirm your account, then sign in.");
          setMode("signin");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      if (!navigating) setLoading(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col justify-center py-10">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-ink">{APP_NAME}</h1>
        <p className="mt-1 text-sm text-ink-soft">
          {mode === "signin" ? "Sign in to track your transactions" : "Create your account"}
        </p>
      </div>

      <div className="rounded-card bg-surface p-5">
        <div role="tablist" className="mb-5 flex rounded-chip bg-white p-1">
          {(["signin", "signup"] as AuthMode[]).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => {
                setMode(m);
                setError(null);
                setMessage(null);
              }}
              className={cn(
                "flex-1 rounded-chip py-2 text-sm font-semibold transition-colors",
                mode === m ? "bg-ink text-white" : "text-ink-soft",
              )}
            >
              {m === "signin" ? "Sign In" : "Sign Up"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label htmlFor="email" className="mb-1 block text-xs font-semibold text-ink-soft">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 w-full rounded-chip bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-ink"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-xs font-semibold text-ink-soft">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-11 w-full rounded-chip bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-ink"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-chip bg-pastel-rose px-3 py-2 text-xs font-medium text-ink">
              {error}
            </p>
          )}

          {message && (
            <p role="status" className="rounded-chip bg-pastel-mint px-3 py-2 text-xs font-medium text-ink">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 h-12 w-full rounded-chip bg-ink text-sm font-semibold text-white transition-opacity disabled:opacity-40"
          >
            {loading ? "Please wait…" : mode === "signin" ? "Sign In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
