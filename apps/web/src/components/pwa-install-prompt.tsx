"use client";

import { useEffect, useState } from "react";
import { Button } from "@garageiq/ui";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}

export function PwaInstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const visits = Number(localStorage.getItem("garageiq-visits") ?? "0") + 1;
    localStorage.setItem("garageiq-visits", String(visits));

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      if (visits >= 3) setShow(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!show || !deferred) return null;

  return (
    <div className="fixed bottom-24 left-4 right-4 z-50 rounded-card bg-primary p-4 text-white shadow-lg">
      <p className="mb-3 text-sm">Install GarageIQ for faster garage discovery</p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          className="flex-1"
          onClick={async () => {
            await deferred.prompt();
            setShow(false);
          }}
        >
          Install
        </Button>
        <Button variant="ghost" className="text-white" onClick={() => setShow(false)}>
          Later
        </Button>
      </div>
    </div>
  );
}
