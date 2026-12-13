"use client";

import { useState } from "react";
import { usePushNotifications } from "@/hooks/usePushNotifications";

const DISMISSED_KEY = "lunartracker-push-prompt-dismissed";

export default function PushPromptModal() {
  const {
    isSupported,
    isSubscribed,
    permission,
    isReady,
    loading,
    error,
    subscribe,
  } = usePushNotifications();
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window === "undefined") return false;

    try {
      return sessionStorage.getItem(DISMISSED_KEY) === "true";
    } catch {
      return false;
    }
  });

  const dismiss = () => {
    try {
      sessionStorage.setItem(DISMISSED_KEY, "true");
    } catch {
      // The modal still closes for this render if storage is unavailable.
    }
    setDismissed(true);
  };

  if (
    !isReady ||
    !isSupported ||
    isSubscribed ||
    permission === "denied" ||
    dismissed !== false
  ) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-100 flex justify-center px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <section
        aria-labelledby="push-prompt-title"
        className="pointer-events-auto w-full max-w-md rounded-2xl border border-white/15 bg-neutral-950/90 p-6 text-white shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-8"
        role="dialog"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
          LunarTracker alerts
        </p>
        <h2 id="push-prompt-title" className="mt-3 text-2xl font-semibold">
          Stay in sync with the moon
        </h2>

        {error && (
          <p
            className="mt-4 rounded-lg border border-red-400/25 bg-red-950/40 px-3 py-2 text-sm text-red-200"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-white/85 disabled:cursor-wait disabled:opacity-60"
            disabled={loading}
            onClick={() => void subscribe()}
            type="button"
          >
            {loading ? "Enabling…" : "Enable Notifications"}
          </button>
          <button
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 disabled:opacity-60"
            disabled={loading}
            onClick={dismiss}
            type="button"
          >
            Maybe Later
          </button>
        </div>
      </section>
    </div>
  );
}
