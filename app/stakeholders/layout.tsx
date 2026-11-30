'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { OnboardingWizardModal } from '@/components/common/OnboardingWizardModal';

export default function StakeholderLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [wizardOpen, setWizardOpen] = React.useState<boolean>(false);

  const navLinks = [
    { href: '/stakeholders', label: 'Summary Dashboard', badge: 'Overview' },
    { href: '/stakeholders/executive', label: 'Executive Briefing', badge: 'Gazette 50742' },
    { href: '/stakeholders/investment', label: 'Investment Scaffolding', badge: 'R300k Seed' },
    { href: '/stakeholders/funding-dossiers', label: 'SA Funding Dossiers', badge: 'TIA / SEDA / SEFA' },
    { href: '/stakeholders/sankofa-progress', label: 'Sankofa Studio Progress', badge: 'Runway & Burn' },
    { href: '/stakeholders/technical', label: 'Technical Architecture', badge: 'Tripartite' },
    { href: '/stakeholders/matrices', label: 'Compliance Matrices', badge: 'Form 4 & Crosswalk' },
    { href: '/stakeholders/governance', label: 'Governance & Risks', badge: 'Disclaimers' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#0a1d1a', color: '#e6f0ed', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Top Banner / Header */}
      <header style={{
        background: 'linear-gradient(90deg, #0d2823 0%, #124d43 50%, #0d2823 100%)',
        borderBottom: '1px solid rgba(202, 236, 107, 0.25)',
        padding: '16px 32px',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Link href="/" style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textDecoration: 'none',
              background: 'rgba(255,255,255,0.08)',
              padding: '6px 14px',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#caec6b',
              fontSize: '12px',
              fontWeight: 800,
              transition: 'all 0.2s ease'
            }}>
              <span>←</span> Return to Pilot Workspace
            </Link>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff', letterSpacing: '-0.3px' }}>
                  Bridge<span style={{ color: '#caec6b' }}>5</span>
                </span>
                <span style={{ fontSize: '11px', background: '#caec6b', color: '#124d43', padding: '2px 8px', borderRadius: '4px', fontWeight: 900 }}>
                  STAKEHOLDER &amp; INVESTOR SUITE
                </span>
                <span style={{ fontSize: '11px', color: '#a6beb9' }}>
                  by Sankofa Digital Studio
                </span>
              </div>
              <p style={{ margin: 0, fontSize: '12px', color: '#a6beb9' }}>
                Executive Intelligence, Scaffolding Investment Model, and South African Funding Dossiers
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{
              background: 'rgba(202, 236, 107, 0.12)',
              border: '1px solid rgba(202, 236, 107, 0.3)',
              color: '#caec6b',
              padding: '6px 12px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 800
            }}>
              Seed Ticket: R300,000.00
            </span>
            <span style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#ffffff',
              padding: '6px 12px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 800
            }}>
              Gazette 50742 Aligned
            </span>
            <button
              onClick={() => setWizardOpen(true)}
              style={{
                background: 'rgba(202, 236, 107, 0.15)',
                border: '1px solid rgba(202, 236, 107, 0.4)',
                color: '#caec6b',
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
              title="Launch interactive platform walkthrough"
            >
              <span>🎓</span> System Tour
            </button>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <nav style={{
          maxWidth: '1400px',
          margin: '14px auto 0 auto',
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          paddingBottom: '4px'
        }}>
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  textDecoration: 'none',
                  padding: '8px 14px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: isActive ? '#caec6b' : 'rgba(255, 255, 255, 0.06)',
                  color: isActive ? '#124d43' : '#c5d8d3',
                  border: isActive ? 'none' : '1px solid rgba(255, 255, 255, 0.1)',
                  transition: 'all 0.15s ease'
                }}
              >
                <span>{link.label}</span>
                <span style={{
                  fontSize: '9px',
                  padding: '2px 5px',
                  borderRadius: '4px',
                  background: isActive ? '#124d43' : 'rgba(255,255,255,0.12)',
                  color: isActive ? '#caec6b' : '#a6beb9'
                }}>
                  {link.badge}
                </span>
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Main Content Area */}
      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px 24px' }}>
        {children}
      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '24px 32px',
        textAlign: 'center',
        color: '#8aa6a0',
        fontSize: '12px',
        background: '#071513'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <span>© 2026 Sankofa Digital Studio (Pty) Ltd. · Bridge5 NQF Systems Support Pilot</span>
          <span>Aligned with QCTO Circular 1 of 2024 &amp; Government Gazette 50742</span>
          <span>Confidential Stakeholder &amp; Investor Information</span>
        </div>
      </footer>
      <OnboardingWizardModal isOpen={wizardOpen} onClose={() => setWizardOpen(false)} />
    </div>
  );
}
