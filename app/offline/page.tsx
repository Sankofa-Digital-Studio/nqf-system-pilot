'use client';

import Link from 'next/link';

export default function OfflinePage() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '20px 16px',
        background: '#f5f7f3',
        color: '#16282e',
      }}
    >
      <section
        aria-labelledby="offline-title"
        style={{
          width: '100%',
          maxWidth: '480px',
          background: '#ffffff',
          border: '1px solid #dce5e2',
          borderRadius: '16px',
          padding: '28px 22px',
          boxShadow: '0 14px 36px rgba(18, 77, 67, 0.08)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '16px',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              background: '#caec6b',
              color: '#153d37',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 900,
              fontSize: '14px',
              flexShrink: 0,
            }}
          >
            B5
          </span>
          <div>
            <p
              style={{
                margin: 0,
                fontSize: '10px',
                fontWeight: 800,
                letterSpacing: '0.1em',
                color: '#1d6657',
                textTransform: 'uppercase',
              }}
            >
              Offline Mode
            </p>
            <h1
              id="offline-title"
              style={{
                margin: '2px 0 0',
                fontSize: '22px',
                lineHeight: 1.2,
                color: '#124d43',
              }}
            >
              You are currently offline
            </h1>
          </div>
        </div>

        <p
          style={{
            margin: '0 0 18px',
            fontSize: '13px',
            lineHeight: 1.6,
            color: '#526569',
          }}
        >
          This page has not been cached yet, and Bridge5 could not reach the
          network. Your saved device-local drafts and assessment checkpoints
          remain intact in browser storage and will sync when connectivity
          returns.
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              minHeight: '42px',
              padding: '10px 18px',
              borderRadius: '8px',
              border: 0,
              background: '#124d43',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            Retry connection
          </button>
          <Link
            href="/"
            style={{
              minHeight: '42px',
              padding: '10px 18px',
              borderRadius: '8px',
              border: '1px solid #dce5e2',
              background: '#edf2ef',
              color: '#124d43',
              fontSize: '13px',
              fontWeight: 800,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            Open cached workspace
          </Link>
        </div>
      </section>
    </main>
  );
}
