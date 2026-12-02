"use client";

import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import { clearSyncedLocalData } from "@/lib/db/dexie-db";
import { emitOfflineSyncChange } from "@/lib/offline-sync";

export function useLogin() {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    let navigating = false;

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) throw signInError;

      navigating = true;
      await completeAuthNavigation();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      if (!navigating) setLoading(false);
    }
  }

  return {
    email,
    setEmail,
    password,
    setPassword,
    loading,
    error,
    handleSubmit,
  };
}
