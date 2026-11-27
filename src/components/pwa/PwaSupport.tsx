"use client";

import React, { useEffect, useState } from "react";
import { Download, RefreshCw, WifiOff, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaSupport() {
  const [offline, setOffline] = useState(false);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    setOffline(!navigator.onLine);
    const goOffline = () => setOffline(true);
    const goOnline = () => setOffline(false);
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          if (reg.waiting) setWaitingWorker(reg.waiting);
          reg.addEventListener("updatefound", () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener("statechange", () => {
              if (nw.state === "installed" && navigator.serviceWorker.controller) {
                setWaitingWorker(nw);
              }
            });
          });
        })
        .catch(() => {
          // Non-blocking in dev/restricted contexts
        });
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      try {
        const dismissedAt = Number(localStorage.getItem("pwa_install_dismissed_at") ?? "0");
        if (Date.now() - dismissedAt < 30 * 24 * 60 * 60 * 1000) return;
      } catch {
        // Ignore
      }
      setInstallEvent(e as BeforeInstallPromptEvent);
      setShowInstallBanner(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    setShowInstallBanner(false);
    if (choice.outcome === "dismissed") {
      try {
        localStorage.setItem("pwa_install_dismissed_at", String(Date.now()));
      } catch {
        // Ignore
      }
    }
  };

  const dismissInstall = () => {
    setShowInstallBanner(false);
    try {
      localStorage.setItem("pwa_install_dismissed_at", String(Date.now()));
    } catch {
      // Ignore
    }
  };

  const applyUpdate = () => {
    if (!waitingWorker) return;
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
    window.location.reload();
  };

  return (
    <>
      {offline && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border border-amber-400/50 bg-[var(--status-warning-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--status-warning-fg)] shadow-lg"
        >
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>You are offline. Cached pages remain readable; live search requires internet.</span>
        </div>
      )}

      {waitingWorker && (
        <div className="fixed bottom-4 left-4 z-50 flex items-center gap-3 rounded-xl border border-line-strong bg-elevated px-4 py-2.5 text-xs shadow-xl">
          <span className="font-semibold text-ink">A new version is available.</span>
          <button
            type="button"
            onClick={applyUpdate}
            className="inline-flex items-center gap-1 rounded-lg bg-brand px-2.5 py-1 font-semibold text-white"
          >
            <RefreshCw className="h-3 w-3" /> Refresh
          </button>
        </div>
      )}

      {showInstallBanner && (
        <div className="fixed bottom-4 right-4 z-40 flex items-center gap-3 rounded-2xl border border-line-strong bg-elevated px-4 py-3 text-xs shadow-xl">
          <Download className="h-4 w-4 text-brand" />
          <div>
            <div className="font-bold text-ink">Install VeriStack</div>
            <div className="text-muted">Quick access &amp; offline reading</div>
          </div>
          <button
            type="button"
            onClick={handleInstall}
            className="rounded-lg bg-brand px-3 py-1.5 font-semibold text-white"
          >
            Install
          </button>
          <button
            type="button"
            onClick={dismissInstall}
            aria-label="Dismiss install prompt"
            className="rounded p-1 text-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
}
