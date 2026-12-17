'use client';

import React from 'react';

interface WizardStep {
  title: string;
  badge: string;
  icon: string;
  subtitle: string;
  description: string;
  bullets: string[];
  callout: string;
}

const WIZARD_STEPS: WizardStep[] = [
  {
    title: 'Welcome to Bridge5 Systems Support Pilot',
    badge: 'Pilot & Transition',
    icon: '🏛',
    subtitle: 'Systems Support prototype · NATED Report 191 transition context',
    description: 'Bridge5 demonstrates how learners, lecturers and workplace mentors can capture and hand off practical evidence during the transition to occupational qualifications.',
    bullets: [
      'DHET’s amended timetable applies to eligible final cohorts. The last N6 exams are Trimester 1 of 2028 for Engineering and Semester 1 of 2029 for Business and Services.',
      'Tripartite Collaboration: Bridges the learner, TVET lecturer, and host employer mentor into a single auditable workflow.',
      'The prototype uses simulated evidence to show practice labs, review and reporting workflows.'
    ],
    callout: 'Bridge5 does not register or certify learners, grant exemptions or guarantee accreditation. See the Executive Briefing for the DHET sources.'
  },
  {
    title: 'Diagnostic Labs & Cognitive Reasoning Checks',
    badge: 'Formative Learning',
    icon: '⚡',
    subtitle: 'Practice Lab (P01) · Cognitive Checks (C01) · Safe Fault-Isolation',
    description: 'Learners move through structured, evidence-led gates. Competence is proven through repeatable safety sequences, signal tracing, and auditable job cards rather than guesswork.',
    bullets: [
      'Interactive No-Display Lab: Teaches least-invasive hardware diagnostics with live auto-saving job cards.',
      'Cognitive Reasoning Checks: Low-stakes diagnostics that distinguish observable symptoms from speculative inference.',
      'Targeted Remediation Traces: Identifies concept gaps and provides instant retrieval practice without holding back class pacing.'
    ],
    callout: '💡 Key Insight: Automated lecturer signals alert facilitators to rapid answer changes or concept gaps for targeted human intervention.'
  },
  {
    title: 'Cryptographic Workplace Logbook (200 Hours)',
    badge: 'Workplace Evidence',
    icon: '📋',
    subtitle: 'Host Employer Verification with SHA-256 Tamper-Evident Stamps',
    description: 'Occupational qualifications mandate genuine workplace experiential learning. Bridge5 replaces vulnerable paper logbooks with a mobile-friendly, tamper-evident digital tracking engine.',
    bullets: [
      'The pilot uses synthetic placements to demonstrate the host-mentor workflow; employers shown are examples, not confirmed partners.',
      'One-Tap Mentor Sign-Off: Host employer mentors verify logged hours and job tasks in seconds via secure magic links.',
      'SHA-256 Audit Trail: Every approved entry generates a timestamped hash for the demo audit trail.'
    ],
    callout: '💡 Key Insight: The evidence format does not determine assessment admission.'
  },
  {
    title: 'Automated QCTO Form 4 & SETA Tranche Claims',
    badge: 'Statutory Compliance',
    icon: '📑',
    subtitle: 'Instant Curriculum Annexures & Discretionary Grant Drawdowns',
    description: 'Administrative delays and rejected paper claims strangle TVET college cash flows. Bridge5 automates regulatory compliance reporting with the touch of a button.',
    bullets: [
      'QCTO Form 4 Generator: Instantly cross-references knowledge modules, practical skills labs, and workplace experience.',
      'NATED Report 191 Crosswalk: Shows a proposed curriculum comparison. It does not award exemptions or establish a formal replacement.',
      'SETA Tranche Automation: Pre-packages verified milestone evidence, reducing claim turnaround from 10 months to 48 hours.'
    ],
    callout: '💡 Key Insight: Unlocks millions in delayed SETA Discretionary Grant tranches for participating education institutions.'
  },
  {
    title: 'Stakeholder & Investor Intelligence Suite',
    badge: 'Seed Model & Grants',
    icon: '💼',
    subtitle: 'De-Risked Scaffolding Investment Model (R300k Seed) & Public Dossiers',
    description: 'A comprehensive executive intelligence suite designed to provide early investors with lowest downside risk and highest probability of execution, alongside public sector grant opportunities.',
    bullets: [
      'Phased Capital Scaffolding: R300,000 Seed ticket releases in two R150k milestone tranches (18.5 months extended runway).',
      'South African Funding Dossiers: Audited eligibility matrices and application guides for TIA (R650k / R5m), SEDA (R800k), and SEFA.',
      'Sankofa Digital Studio Dashboard: Real-time tracking of operational burn rate (R21.4k/mo), technical velocity, and capital needs.'
    ],
    callout: '💡 Key Insight: Access the full executive intelligence suite anytime via the "🏛 Stakeholder & Investor Suite →" header button.'
  }
];

interface OnboardingWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFinish?: () => void;
}

export function OnboardingWizardModal({ isOpen, onClose, onFinish }: OnboardingWizardModalProps) {
  const [currentStepIndex, setCurrentStepIndex] = React.useState<number>(0);
  const [dontShowAgain, setDontShowAgain] = React.useState<boolean>(false);

  React.useEffect(() => {
    // Restore the client preference after hydration, without a synchronous effect update.
    const restore = window.setTimeout(() => {
      try {
        setDontShowAgain(window.localStorage.getItem('b5-tutorial-dismissed') === 'true');
      } catch {
        // The tour remains usable when browser storage is unavailable.
      }
    }, 0);
    return () => window.clearTimeout(restore);
  }, []);

  if (!isOpen) return null;

  const totalSteps = WIZARD_STEPS.length;
  const progressPercent = Math.round(((currentStepIndex + 1) / totalSteps) * 100);

  function handleNext() {
    if (currentStepIndex < totalSteps - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      handleComplete();
    }
  }

  function handlePrev() {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  }

  function handleComplete() {
    if (dontShowAgain) {
      localStorage.setItem('b5-tutorial-dismissed', 'true');
    } else {
      localStorage.removeItem('b5-tutorial-dismissed');
    }
    if (onFinish) onFinish();
    onClose();
  }

  function handleSkip() {
    if (dontShowAgain) {
      localStorage.setItem('b5-tutorial-dismissed', 'true');
    }
    onClose();
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'rgba(5, 20, 18, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      onClick={handleSkip}
    >
      <div
        style={{
          background: 'linear-gradient(135deg, #0e302a 0%, #081d19 100%)',
          border: '1px solid rgba(202, 236, 107, 0.4)',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '680px',
          minWidth: 0,
          maxHeight: 'calc(100dvh - 40px)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6)',
          color: '#ffffff',
          overflow: 'hidden',
          display: 'grid',
          gridTemplateRows: 'auto auto auto minmax(0, 1fr) auto',
          position: 'relative'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Progress Meter Bar */}
        <div style={{ width: '100%', height: '6px', background: 'rgba(255, 255, 255, 0.1)', position: 'relative' }}>
          <div
            style={{
              width: `${progressPercent}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #caec6b 0%, #a6d84a 100%)',
              transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
          />
        </div>

        {/* Header with Title and Close Button */}
        <div style={{ padding: 'clamp(12px, 4vw, 24px) clamp(12px, 4vw, 28px) 16px', display: 'flex', gap: '10px', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ display: 'grid', minWidth: 0 }}>
              {WIZARD_STEPS.map((step, index) => (
                <span key={step.title} aria-hidden={index !== currentStepIndex} style={{
                  gridArea: '1 / 1',
                  visibility: index === currentStepIndex ? 'visible' : 'hidden',
                  background: '#caec6b',
                  color: '#124d43',
                  fontSize: '11px',
                  fontWeight: 900,
                  padding: '3px 8px',
                  borderRadius: '4px',
                  textTransform: 'uppercase'
                }}>
                  {step.badge}
                </span>
              ))}
            </div>
            <span style={{ fontSize: '13px', color: '#a6beb9', fontWeight: 700 }}>
              Step {currentStepIndex + 1} of {totalSteps} ({progressPercent}%)
            </span>
          </div>

          <button
            onClick={handleSkip}
            aria-label="Close tutorial"
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              flexShrink: 0,
              color: '#c5d8d3',
              fontSize: '18px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s ease'
            }}
          >
            ×
          </button>
        </div>

        {/* Interactive Step Dot Bar */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', padding: '12px 0', background: 'rgba(0,0,0,0.15)' }}>
          {WIZARD_STEPS.map((step, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentStepIndex(idx)}
              style={{
                width: '22px',
                height: '8px',
                borderRadius: '999px',
                background: idx === currentStepIndex ? '#caec6b' : (idx < currentStepIndex ? 'rgba(202,236,107,0.5)' : 'rgba(255,255,255,0.2)'),
                border: 'none',
                cursor: 'pointer',
                transition: 'background-color 0.25s ease'
              }}
              aria-current={idx === currentStepIndex ? 'step' : undefined}
              aria-label={`Jump to step ${idx + 1}: ${step.title}`}
            />
          ))}
        </div>

        {/* All panels share one grid cell so the longest step sets its size. */}
        <div style={{ display: 'grid', minWidth: 0, minHeight: 0 }}>
          {WIZARD_STEPS.map((step, index) => {
            const active = index === currentStepIndex;
            return (
              <section
                key={step.title}
                aria-hidden={!active}
                inert={!active}
                style={{
                  gridArea: '1 / 1',
                  minHeight: 0,
                  minWidth: 0,
                  overflowY: 'auto',
                  overscrollBehavior: 'contain',
                  visibility: active ? 'visible' : 'hidden',
                  padding: 'clamp(12px, 4vw, 24px) clamp(12px, 5vw, 32px)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                  <div style={{
                    fontSize: '32px',
                    background: 'rgba(202, 236, 107, 0.12)',
                    border: '1px solid rgba(202, 236, 107, 0.3)',
                    borderRadius: '12px',
                    width: '56px',
                    height: '56px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {step.icon}
                  </div>
                  <div>
                    <h2 style={{ fontSize: '22px', fontWeight: 900, color: '#ffffff', margin: '0 0 4px 0', letterSpacing: '-0.3px' }}>
                      {step.title}
                    </h2>
                    <div style={{ fontSize: '13px', color: '#caec6b', fontWeight: 700 }}>
                      {step.subtitle}
                    </div>
                  </div>
                </div>

                <p style={{ fontSize: '14px', color: '#c5d8d3', lineHeight: 1.6, margin: 0 }}>
                  {step.description}
                </p>

                {/* Bulleted Highlights */}
                <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '16px 20px' }}>
                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#e6f0ed', lineHeight: 1.6 }}>
                    {step.bullets.map((b, i) => (
                      <li key={i} style={{ marginBottom: i < step.bullets.length - 1 ? '6px' : 0 }}>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Callout Box */}
                <div style={{
                  background: 'rgba(202, 236, 107, 0.08)',
                  borderLeft: '4px solid #caec6b',
                  borderRadius: '6px',
                  padding: '10px 14px',
                  fontSize: '12px',
                  color: '#caec6b',
                  fontWeight: 600,
                  lineHeight: 1.5
                }}>
                  {step.callout}
                </div>
              </section>
            );
          })}
        </div>

        {/* Footer with Controls and Checkbox */}
        <div style={{
          padding: 'clamp(10px, 3vw, 20px) clamp(12px, 4vw, 28px)',
          background: 'rgba(0, 0, 0, 0.3)',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          {/* Don't show again checkbox */}
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#a6beb9', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => {
                const checked = e.target.checked;
                setDontShowAgain(checked);
                if (checked) {
                  localStorage.setItem('b5-tutorial-dismissed', 'true');
                } else {
                  localStorage.removeItem('b5-tutorial-dismissed');
                }
              }}
              style={{ accentColor: '#caec6b', width: '16px', height: '16px', cursor: 'pointer' }}
            />
            <span>Don&apos;t show this tutorial again on launch</span>
          </label>

          {/* Navigation Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px', width: 'min(100%, 13rem)' }}>
            <button
              onClick={handlePrev}
              disabled={currentStepIndex === 0}
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '8px',
                  padding: '9px 16px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: currentStepIndex === 0 ? 'default' : 'pointer',
                  opacity: currentStepIndex === 0 ? .5 : 1,
                }}
              >
                ← Back
              </button>

            <button
              onClick={handleNext}
              style={{
                background: '#caec6b',
                color: '#124d43',
                border: 'none',
                borderRadius: '8px',
                padding: '9px 20px',
                fontSize: '13px',
                fontWeight: 900,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(202, 236, 107, 0.3)'
              }}
            >
              {currentStepIndex === totalSteps - 1 ? 'Finish' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
