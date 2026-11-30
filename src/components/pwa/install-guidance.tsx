"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Share, PlusSquare, Smartphone } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isIosDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !("MSStream" in window);
}

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator &&
      (navigator as Navigator & { standalone?: boolean }).standalone === true)
  );
}

const emptySubscribe = () => () => {};

/**
 * Provides Android/Chrome one-tap install (via beforeinstallprompt)
 * and step-by-step iOS Safari Add to Home Screen guidance.
 */
export function InstallGuidance() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const standalone = isClient ? isStandaloneMode() : false;
  const isIos = isClient ? isIosDevice() : false;

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setInstalled(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  if (standalone || installed) {
    return (
      <section className="rounded-card bg-surface p-4">
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-pastel-mint">
            <Smartphone className="size-4 text-ink" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">App installed</p>
            <p className="text-xs text-ink-soft">
              MoneyFlow is running as an installed app on your device.
            </p>
          </div>
        </div>
      </section>
    );
  }

  async function handleAndroidInstall() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setDeferredPrompt(null);
      setInstalled(true);
    }
  }

  return (
    <section className="rounded-card bg-surface p-4">
      <p className="text-sm font-semibold text-ink">Install MoneyFlow</p>
      <p className="mt-1 text-xs text-ink-soft">
        Add MoneyFlow to your home screen for instant launch and offline entry.
      </p>

      {deferredPrompt ? (
        <button
          type="button"
          onClick={handleAndroidInstall}
          className="mt-3 inline-flex items-center gap-2 rounded-chip bg-ink px-4 py-2 text-xs font-semibold text-white"
        >
          <Download className="size-3.5" />
          Install App
        </button>
      ) : isIos ? (
        <ol className="mt-3 flex flex-col gap-2 text-xs text-ink-soft">
          <li className="flex items-center gap-2">
            <Share className="size-3.5 shrink-0 text-ink" />
            <span>
              1. Tap the <strong className="text-ink">Share</strong> button in Safari.
            </span>
          </li>
          <li className="flex items-center gap-2">
            <PlusSquare className="size-3.5 shrink-0 text-ink" />
            <span>
              2. Scroll down and tap{" "}
              <strong className="text-ink">Add to Home Screen</strong>.
            </span>
          </li>
        </ol>
      ) : (
        <p className="mt-3 text-xs text-ink-soft">
          Open your browser menu (<strong className="text-ink">⋮</strong> or{" "}
          <strong className="text-ink">Share</strong>) and choose{" "}
          <strong className="text-ink">Install app</strong> or{" "}
          <strong className="text-ink">Add to Home Screen</strong>.
        </p>
      )}
    </section>
  );
}
