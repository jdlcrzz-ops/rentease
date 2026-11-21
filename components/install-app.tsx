"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

// Chrome gives us this event when the app can be installed.
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const noSubscription = () => () => {};

function alreadyInstalled() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

// Shows "Install app" on Android/Chrome, or the Add to Home Screen steps on
// iPhone. Shows nothing if the app is already installed.
export function InstallApp() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [justInstalled, setJustInstalled] = useState(false);

  // Read from the browser safely (the server render always says "installed",
  // so nothing is shown until the page is running on the phone).
  const installed = useSyncExternalStore(noSubscription, alreadyInstalled, () => true);
  const isIos = useSyncExternalStore(
    noSubscription,
    () => /iphone|ipad|ipod/i.test(navigator.userAgent),
    () => false
  );

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as InstallPromptEvent);
    };
    const onInstalled = () => setJustInstalled(true);

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed || justInstalled) return null;
  if (!promptEvent && !isIos) return null;

  async function install() {
    if (!promptEvent) return;
    await promptEvent.prompt();
    await promptEvent.userChoice;
    setPromptEvent(null);
  }

  return (
    <section className="md-card md-stack">
      <h2 className="md-title">Install RentEase on your phone</h2>
      {promptEvent ? (
        <>
          <p className="md-muted text-sm">
            Add it to your home screen to open it like an app.
          </p>
          <button onClick={install} className="md-btn md-btn-filled md-btn-sm">
            Install app
          </button>
        </>
      ) : (
        <p className="md-muted text-sm">
          On iPhone: tap the <strong>Share</strong> button in Safari, then{" "}
          <strong>Add to Home Screen</strong>.
        </p>
      )}
    </section>
  );
}
