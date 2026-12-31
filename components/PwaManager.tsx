'use client';

import { useEffect, useRef, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

const INSTALL_DISMISSED_KEY = 'b5-pwa-install-dismissed';

export default function PwaManager() {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const reloadingRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    const isLocalhost =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
    const shouldRegister =
      window.isSecureContext &&
      (process.env.NODE_ENV === 'production' || isLocalhost);

    if (!shouldRegister) {
      return;
    }

    let cancelled = false;
    let registrationRef: ServiceWorkerRegistration | null = null;
    let installingWorkerRef: ServiceWorker | null = null;

    const handleStateChange = () => {
      if (
        !cancelled &&
        installingWorkerRef &&
        installingWorkerRef.state === 'installed' &&
        navigator.serviceWorker.controller
      ) {
        setWaitingWorker(installingWorkerRef);
      }
    };

    const handleUpdateFound = () => {
      if (!registrationRef) return;
      const nextWorker = registrationRef.installing;
      if (!nextWorker) return;
      installingWorkerRef?.removeEventListener('statechange', handleStateChange);
      installingWorkerRef = nextWorker;
      nextWorker.addEventListener('statechange', handleStateChange);
    };

    const handleControllerChange = () => {
      if (reloadingRef.current) {
        window.location.reload();
      }
    };

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((registration) => {
        if (cancelled) return;
        registrationRef = registration;
        if (registration.waiting && navigator.serviceWorker.controller) {
          setWaitingWorker(registration.waiting);
        }
        registration.addEventListener('updatefound', handleUpdateFound);
      })
      .catch(() => {
        // Registration errors are non-fatal for the pilot workspace.
      });

    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
      registrationRef?.removeEventListener('updatefound', handleUpdateFound);
      installingWorkerRef?.removeEventListener('statechange', handleStateChange);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      ('standalone' in window.navigator &&
        Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone));

    if (isStandalone) return;

    const handleBeforeInstallPrompt = (event: Event) => {
      const promptEvent = event as BeforeInstallPromptEvent;
      promptEvent.preventDefault();
      try {
        if (localStorage.getItem(INSTALL_DISMISSED_KEY) === '1') {
          return;
        }
      } catch {
        // Ignore storage read issues.
      }
      setInstallPrompt(promptEvent);
    };

    const handleAppInstalled = () => {
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const applyUpdate = () => {
    if (!waitingWorker) return;
    reloadingRef.current = true;
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  };

  const triggerInstall = async () => {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'dismissed') {
        try {
          localStorage.setItem(INSTALL_DISMISSED_KEY, '1');
        } catch {
          // Ignore storage write issues.
        }
      }
    } finally {
      setInstallPrompt(null);
    }
  };

  const dismissInstall = () => {
    try {
      localStorage.setItem(INSTALL_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage write issues.
    }
    setInstallPrompt(null);
  };

  if (!waitingWorker && !installPrompt) {
    return null;
  }

  return (
    <div
      style={{
        padding: 'max(10px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) 10px max(12px, env(safe-area-inset-left))',
        overflowWrap: 'anywhere',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '10px',
        pointerEvents: 'none',
      }}
    >
      {waitingWorker && (
        <section
          role="status"
          aria-live="polite"
          style={{
            pointerEvents: 'auto',
            width: 'min(390px, 100%)',
            background: '#124d43',
            color: '#ffffff',
            border: '1px solid rgba(202, 236, 107, 0.45)',
            borderRadius: '12px',
            padding: '14px',
            boxShadow: '0 14px 32px rgba(10, 33, 29, 0.3)',
            display: 'grid',
            gap: '10px',
          }}
        >
          <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.5 }}>
            A newer version of Bridge5 is ready. Save your current work before
            reloading.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              onClick={applyUpdate}
              style={{
                minHeight: '44px',
                padding: '8px 14px',
                borderRadius: '8px',
                border: 0,
                background: '#caec6b',
                color: '#153d37',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Update now
            </button>
            <button
              type="button"
              onClick={() => setWaitingWorker(null)}
              style={{
                minHeight: '44px',
                padding: '8px 14px',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                background: 'transparent',
                color: '#e8f0ee',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Later
            </button>
          </div>
        </section>
      )}

      {!waitingWorker && installPrompt && (
        <section
          aria-label="Install Bridge5 app"
          style={{
            pointerEvents: 'auto',
            width: 'min(360px, 100%)',
            background: '#ffffff',
            color: '#16282e',
            border: '1px solid #dce5e2',
            borderRadius: '12px',
            padding: '12px 14px',
            boxShadow: '0 14px 32px rgba(10, 33, 29, 0.16)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <strong style={{ display: 'block', fontSize: '12px', color: '#124d43' }}>
              Install Bridge5
            </strong>
            <span style={{ display: 'block', fontSize: '11px', color: '#526569' }}>
              Open Bridge5 from your home screen
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={triggerInstall}
              style={{
                minHeight: '44px',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 0,
                background: '#124d43',
                color: '#caec6b',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Install
            </button>
            <button
              type="button"
              onClick={dismissInstall}
              aria-label="Dismiss install prompt"
              style={{
                minHeight: '44px',
                minWidth: '44px',
                padding: '8px 10px',
                borderRadius: '8px',
                border: '1px solid #dce5e2',
                background: '#f5f7f3',
                color: '#526569',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              ✕
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
