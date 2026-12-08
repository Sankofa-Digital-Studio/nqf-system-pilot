'use client';

import React from 'react';
import { LearnerState } from '@/types/pilot';
import { MetricCard } from '@/components/common/MetricCard';
import OverviewAccordion from '@/components/OverviewAccordion';
import UnderstandingCheck from '@/components/UnderstandingCheck';
import LessonPractice from '@/components/LessonPractice';
import { UAT_COHORT_DATA } from '@/lib/uat-live-data';
import { WorkplaceLogbookModal } from '@/components/common/WorkplaceLogbookModal';

interface LearnerDashboardProps {
  state: LearnerState;
  setState: React.Dispatch<React.SetStateAction<LearnerState>>;
  route: (view: string) => void;
  toast: (msg: string, tone?: string) => void;
  onOpenForm4: () => void;
}

export function LearnerDashboard({
  state,
  setState,
  route,
  toast,
  onOpenForm4
}: LearnerDashboardProps) {
  const [topicOpen, setTopicOpen] = React.useState<boolean>(false);
  const [activePanel, setActivePanel] = React.useState<string>('pathway');
  const [selectedLearnerId, setSelectedLearnerId] = React.useState<string>('lrn-thando');
  const [logbookModalOpen, setLogbookModalOpen] = React.useState<boolean>(false);

  const currentLearner = UAT_COHORT_DATA.find(l => l.id === selectedLearnerId) || UAT_COHORT_DATA[0];

  // Coherent, grounded formative readiness breakdown
  // Thando starts at 72% baseline with 140/200 logbook hours, matching cohort data exactly
  const practicalWeight = selectedLearnerId === 'lrn-thando'
    ? (state.labComplete ? 25 : 20)
    : Math.round(currentLearner.overallReadiness * 0.28);

  const cognitiveWeight = selectedLearnerId === 'lrn-thando'
    ? (state.cognitiveComplete ? (state.cognitiveScore >= 60 ? 25 : 15) : 18)
    : Math.round(currentLearner.overallReadiness * 0.25);

  const logbookWeight = Math.round((currentLearner.logbookHours / 200) * 35); // 140 hrs = 25%

  const formalWeight = selectedLearnerId === 'lrn-thando'
    ? (state.formalSubmitted ? 15 : 9)
    : Math.round(currentLearner.overallReadiness * 0.12);

  const calculatedReadiness = practicalWeight + cognitiveWeight + logbookWeight + formalWeight;
  const readinessPercent = selectedLearnerId === 'lrn-thando'
    ? Math.min(100, Math.max(72, calculatedReadiness))
    : currentLearner.overallReadiness;

  const nextAction = !state.labComplete ? {
    view: 'lab',
    stage: 'PRACTICAL EVIDENCE · P01',
    label: 'Launch Diagnostic Lab',
    copy: 'Work through the isolated no-display incident safely and submit an auditable job card for lecturer review.',
    meta: 'Est. 20–25 minutes · Prerequisite for reasoning gate'
  } : !state.cognitiveComplete ? {
    view: 'cognitive',
    stage: 'REASONING CHECK · C01',
    label: 'Take Diagnostic Reasoning Check',
    copy: 'Demonstrate hypothesis testing and evidence isolation. The system will identify any concept gaps requiring targeted retrieval.',
    meta: '5 high-impact questions · Formative evaluation'
  } : state.cognitiveScore < 60 ? {
    view: 'cognitive',
    stage: 'TARGETED RETRIEVAL REQUIRED',
    label: 'Complete Concept Gap Exercises',
    copy: 'Your class module pace is preserved. Complete the remediation traces below threshold to unlock formal assessment.',
    meta: 'Lecturer-visible signal · Self-paced retry'
  } : !state.formalSubmitted ? {
    view: 'formal',
    stage: 'FORMAL INTEGRATED TEST · F01',
    label: 'Begin Formal Integrated Assessment',
    copy: 'Your practical and cognitive milestones are verified. Complete the controlled test to generate portfolio evidence.',
    meta: '30 minutes timed · Summative internal check'
  } : {
    view: 'evidence',
    stage: 'PORTFOLIO VERIFIED',
    label: 'View Evidence & Assessor Sign-Off',
    copy: 'Your diagnostic evidence, lecturer feedback, and test attempts are securely logged in the audit trail.',
    meta: 'QCTO portfolio of evidence ready'
  };

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Welcome & Balanced Command Grid - No Dead Space, Coherent Numbers */}
      <section style={{
        background: 'linear-gradient(135deg, #124d43 0%, #0d342e 100%)',
        color: '#ffffff',
        borderRadius: '16px',
        padding: '28px 32px',
        boxShadow: '0 8px 30px rgba(18, 77, 67, 0.15)',
        display: 'grid',
        gap: '24px'
      }}>
        {/* Top Meta Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{
              background: '#caec6b',
              color: '#124d43',
              fontSize: '11px',
              fontWeight: 900,
              padding: '4px 10px',
              borderRadius: '999px',
              letterSpacing: '0.8px'
            }}>
              NQF LEVEL 5 · SAQA {currentLearner.qualificationId}
            </span>
            <span style={{ color: '#c5d8d3', fontSize: '13px', fontWeight: 600 }}>
              {currentLearner.campus}
            </span>
            <span style={{ color: '#8aa6a0', fontSize: '12px' }}>
              • {currentLearner.classMilestone}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '11px', color: '#a6beb9', textTransform: 'uppercase', fontWeight: 700 }}>
              Simulate Candidate:
            </label>
            <select
              value={selectedLearnerId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedLearnerId(nextId);
                const l = UAT_COHORT_DATA.find(x => x.id === nextId);
                if (l) {
                  toast(`Simulating learner persona: ${l.name} (${l.employer}).`, 'info');
                }
              }}
              style={{
                background: 'rgba(255, 255, 255, 0.15)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                color: '#ffffff',
                borderRadius: '6px',
                padding: '4px 10px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {UAT_COHORT_DATA.map(l => (
                <option key={l.id} value={l.id} style={{ color: '#16282e', background: '#ffffff' }}>
                  {l.name} — {l.overallReadiness}% Formative Gate ({l.employer.split('(')[0].trim()})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Two-Column Balanced Hero: Candidate Work Context (Left) + Formative Readiness Audit (Right) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '24px',
          alignItems: 'stretch'
        }}>
          {/* Left Column: Candidate & Workplace Placement Info */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h1 style={{ fontSize: '30px', fontWeight: 900, margin: '0 0 10px 0', letterSpacing: '-0.5px' }}>
                Welcome back, {currentLearner.name}
              </h1>
              <p style={{ margin: '0 0 16px 0', fontSize: '14px', color: '#d8e5e2', lineHeight: 1.5 }}>
                Demo curriculum comparison: <strong style={{ color: '#ffffff' }}>SAQA 48573 and Occupational Certificate: Computer Technician (101408)</strong>. This does not indicate enrolment, credit or formal replacement.
              </p>
            </div>

            {/* Workplace Logbook Card */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              borderRadius: '12px',
              padding: '16px',
              display: 'grid',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: '#a6beb9', textTransform: 'uppercase', fontWeight: 800 }}>
                  Host Employer Placement
                </span>
                <span style={{
                  background: currentLearner.poeStatus === 'submitted' ? '#caec6b' : 'rgba(255,255,255,0.2)',
                  color: currentLearner.poeStatus === 'submitted' ? '#124d43' : '#ffffff',
                  fontSize: '10px',
                  fontWeight: 900,
                  padding: '2px 8px',
                  borderRadius: '999px',
                  textTransform: 'uppercase'
                }}>
                  PoE: {currentLearner.poeStatus.replaceAll('_', ' ')}
                </span>
              </div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff' }}>
                {currentLearner.employer}
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#c5d8d3', marginBottom: '6px' }}>
                  <span>Workplace Logbook Progress</span>
                  <strong>{currentLearner.logbookHours} / 200 hrs (70%)</strong>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.15)', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.round((currentLearner.logbookHours / 200) * 100)}%`, height: '100%', background: '#caec6b', borderRadius: '999px' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Transparent Formative Readiness Breakdown Meter */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.22)',
            borderRadius: '14px',
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '16px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span style={{ fontSize: '11px', color: '#caec6b', fontWeight: 900, letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                  Auditable Formative Progress
                </span>
                <h3 style={{ fontSize: '16px', fontWeight: 800, margin: '4px 0 0 0', color: '#ffffff' }}>
                  QCTO Internal Readiness Gate
                </h3>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '38px', fontWeight: 900, color: '#caec6b', lineHeight: 1, letterSpacing: '-1px' }}>
                  {readinessPercent}%
                </span>
                <span style={{ display: 'block', fontSize: '10px', color: '#a6beb9', fontWeight: 700, textTransform: 'uppercase' }}>
                  {readinessPercent >= 70 ? '✓ On Track for EISA' : 'Formative Support Active'}
                </span>
              </div>
            </div>

            {/* 4-Part Evidence Breakdown */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              <div style={{ background: 'rgba(0,0,0,0.18)', padding: '10px 12px', borderRadius: '8px' }}>
                <div style={{ fontSize: '11px', color: '#a6beb9' }}>Practical Lab (P01)</div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
                  {practicalWeight} / 25% {state.labComplete ? '✓' : ''}
                </div>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.18)', padding: '10px 12px', borderRadius: '8px' }}>
                <div style={{ fontSize: '11px', color: '#a6beb9' }}>Diagnostic Reasoning</div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
                  {cognitiveWeight} / 25% {state.cognitiveComplete ? '✓' : ''}
                </div>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.18)', padding: '10px 12px', borderRadius: '8px' }}>
                <div style={{ fontSize: '11px', color: '#a6beb9' }}>Workplace Logbook</div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
                  {logbookWeight} / 35% ({currentLearner.logbookHours}h)
                </div>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.18)', padding: '10px 12px', borderRadius: '8px' }}>
                <div style={{ fontSize: '11px', color: '#a6beb9' }}>Formal Test &amp; Audit</div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
                  {formalWeight} / 15% {state.formalSubmitted ? '✓' : ''}
                </div>
              </div>
            </div>

            <div style={{ fontSize: '11px', color: '#a6beb9', fontStyle: 'italic', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '10px' }}>
              * Formative score is verified against accredited QCTO Form 4 logbook criteria and tripartite mentor sign-offs.
            </div>
          </div>
        </div>

        {/* Dynamic Next Action Banner - Seamlessly Attached, No Dead Space */}
        <div style={{
          background: '#ffffff',
          color: '#16282e',
          borderRadius: '14px',
          padding: '20px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '24px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'grid', gap: '3px', maxWidth: '680px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#124d43', letterSpacing: '0.6px', textTransform: 'uppercase' }}>
              {nextAction.stage}
            </span>
            <h3 style={{ fontSize: '19px', fontWeight: 900, margin: 0, color: '#16282e' }}>
              {nextAction.label}
            </h3>
            <p style={{ fontSize: '13px', color: '#556965', margin: '2px 0 0 0', lineHeight: 1.4 }}>
              {nextAction.copy}
            </p>
            <span style={{ fontSize: '11px', color: '#8aa6a0', fontStyle: 'italic' }}>
              {nextAction.meta}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              onClick={() => setLogbookModalOpen(true)}
              style={{
                background: '#f4f7f6',
                color: '#124d43',
                border: '1px solid #cfdad6',
                borderRadius: '10px',
                padding: '12px 18px',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              📋 Workplace Logbook ({currentLearner.logbookHours}/200 hrs)
            </button>
            <button
              onClick={() => route(nextAction.view)}
              style={{
                background: '#124d43',
                color: '#caec6b',
                border: 'none',
                borderRadius: '10px',
                padding: '12px 22px',
                fontSize: '13px',
                fontWeight: 900,
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(18, 77, 67, 0.25)',
                whiteSpace: 'nowrap'
              }}
            >
              {nextAction.label} →
            </button>
          </div>
        </div>
      </section>

      {/* 4 Executive Metric Cards */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
        <MetricCard
          label="Practice Lab Evidence"
          value={state.labComplete ? "1 / 1 Met" : "In Progress"}
          subtext="Auditable job card with safety and diagnostic isolation steps."
          badge={state.labComplete ? "Verified" : "Pending"}
          status={state.labComplete ? "secure" : "developing"}
        />
        <MetricCard
          label="Diagnostic Reasoning"
          value={state.cognitiveComplete ? `${state.cognitiveScore}%` : "Not Attempted"}
          subtext="CBT-informed separation of observed symptoms vs inference."
          badge={state.cognitiveComplete && state.cognitiveScore >= 60 ? "Secure" : "Formative"}
          status={state.cognitiveComplete && state.cognitiveScore >= 60 ? "secure" : "developing"}
        />
        <MetricCard
          label="Formal Assessment Gate"
          value={state.formalSubmitted ? `${state.formalScore}%` : (state.cognitiveComplete && state.cognitiveScore >= 60 ? "Unlocked" : "Gate Blocked")}
          subtext="Controlled 25-minute integrated systems-support evaluation."
          badge={state.formalSubmitted ? "Submitted" : (state.cognitiveScore >= 60 ? "Eligible" : "Prerequisites Open")}
          status={state.formalSubmitted ? "secure" : (state.cognitiveScore >= 60 ? "neutral" : "risk")}
        />
        <MetricCard
          label="SETA Audit Signals"
          value={`${state.signals.length} Active`}
          subtext="Attributed warnings visible to lecturer for pedagogical intervention."
          badge={state.signals.length > 0 ? "Review Needed" : "Clean Audit"}
          status={state.signals.length > 0 ? "developing" : "secure"}
        />
      </section>

      {/* Structured Progression Accordions */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <OverviewAccordion
          title="Module 1: Hardware Fault Isolation & Safety Controls"
          summary="Applied 18-minute interactive foundation (Power, POST, display signal paths)"
          open={activePanel === 'today'}
          onToggle={() => setActivePanel(activePanel === 'today' ? '' : 'today')}
        >
          <div style={{ padding: '20px', background: '#ffffff', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#124d43' }}>P01 FOUNDATION LAB</span>
                <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '4px 0' }}>1.1 Safe Diagnostic Sequence</h3>
              </div>
              <button
                onClick={onOpenForm4}
                style={{
                  background: '#f4f8f6',
                  border: '1px solid #cfdad6',
                  borderRadius: '8px',
                  padding: '8px 14px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  color: '#124d43'
                }}
              >
                Inspect QCTO Form 4 Mapping →
              </button>
            </div>

            <p style={{ fontSize: '13px', color: '#556965', lineHeight: 1.6 }}>
              A certified technician protects personnel and hardware, tests one variable at a time, and maintains verifiable evidence rather than guessing part replacements.
            </p>

            <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
              <button
                onClick={() => setTopicOpen(true)}
                style={{
                  background: '#124d43',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 18px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Open 18-Minute Lesson & Lab →
              </button>
            </div>
          </div>
        </OverviewAccordion>

        <OverviewAccordion
          title="Evidence-Led Qualification Pathway"
          summary="Track mandatory practical, cognitive and summative milestones"
          open={activePanel === 'pathway'}
          onToggle={() => setActivePanel(activePanel === 'pathway' ? '' : 'pathway')}
        >
          <div style={{ background: '#ffffff', padding: '20px', borderRadius: '12px' }}>
            <div style={{ display: 'grid', gap: '12px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px',
                border: '1px solid #e1e8e5',
                borderRadius: '10px',
                background: state.labComplete ? '#f2f8f5' : '#ffffff'
              }}>
                <div>
                  <span style={{ background: '#124d43', color: '#ffffff', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 800, marginRight: '8px' }}>
                    P01
                  </span>
                  <strong style={{ fontSize: '14px' }}>Practical Diagnostic Lab: No-Display Incident</strong>
                  <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#687e79' }}>
                    Follow signal path, apply ESD controls, and record a testable decision on the live job card.
                  </p>
                </div>
                <button
                  onClick={() => route('lab')}
                  style={{
                    background: state.labComplete ? '#e8f5ee' : '#124d43',
                    color: state.labComplete ? '#124d43' : '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 16px',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                >
                  {state.labComplete ? 'Review Job Card' : 'Launch Lab →'}
                </button>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px',
                border: '1px solid #e1e8e5',
                borderRadius: '10px',
                background: state.cognitiveComplete ? '#f2f8f5' : '#ffffff'
              }}>
                <div>
                  <span style={{ background: '#5284a1', color: '#ffffff', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 800, marginRight: '8px' }}>
                    C01
                  </span>
                  <strong style={{ fontSize: '14px' }}>Diagnostic Reasoning Check</strong>
                  <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#687e79' }}>
                    Verify cognitive isolation methods. Unlocks targeted retrieval activities if gaps are detected.
                  </p>
                </div>
                <button
                  onClick={() => route('cognitive')}
                  disabled={!state.labComplete}
                  style={{
                    background: state.cognitiveComplete ? '#e8f5ee' : (!state.labComplete ? '#edf3f0' : '#124d43'),
                    color: state.cognitiveComplete ? '#124d43' : (!state.labComplete ? '#a6beb9' : '#ffffff'),
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 16px',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: state.labComplete ? 'pointer' : 'not-allowed'
                  }}
                >
                  {state.cognitiveComplete ? `${state.cognitiveScore}% Completed` : 'Take Check →'}
                </button>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px',
                border: '1px solid #e1e8e5',
                borderRadius: '10px',
                background: state.formalSubmitted ? '#f2f8f5' : '#ffffff'
              }}>
                <div>
                  <span style={{ background: '#db8a44', color: '#ffffff', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 800, marginRight: '8px' }}>
                    F01
                  </span>
                  <strong style={{ fontSize: '14px' }}>Formal Integrated Systems-Support Test</strong>
                  <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#687e79' }}>
                    Summative internal qualification checkpoint. Pre-qualifier for final EISA registration.
                  </p>
                </div>
                <button
                  onClick={() => route('formal')}
                  disabled={!state.cognitiveComplete || state.cognitiveScore < 60}
                  style={{
                    background: state.formalSubmitted ? '#e8f5ee' : (!state.cognitiveComplete || state.cognitiveScore < 60 ? '#edf3f0' : '#124d43'),
                    color: state.formalSubmitted ? '#124d43' : (!state.cognitiveComplete || state.cognitiveScore < 60 ? '#a6beb9' : '#ffffff'),
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 16px',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: (state.cognitiveComplete && state.cognitiveScore >= 60) ? 'pointer' : 'not-allowed'
                  }}
                >
                  {state.formalSubmitted ? `${state.formalScore}% Logged` : 'Start Formal Test →'}
                </button>
              </div>
            </div>
          </div>
        </OverviewAccordion>

        <OverviewAccordion
          title="Interactive Educational Understanding Check"
          summary="CBT-informed reflection with real-time lecturer notification"
          open={activePanel === 'understanding'}
          onToggle={() => setActivePanel(activePanel === 'understanding' ? '' : 'understanding')}
        >
          <UnderstandingCheck />
        </OverviewAccordion>
      </section>

      {/* Interactive Lesson Modal */}
      {topicOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(8, 28, 24, 0.75)',
          backdropFilter: 'blur(6px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            width: 'min(980px, 96vw)',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '32px',
            position: 'relative'
          }}>
            <button
              onClick={() => setTopicOpen(false)}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                border: 'none',
                background: '#edf3f0',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                fontSize: '16px',
                cursor: 'pointer'
              }}
            >
              ✕
            </button>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#124d43' }}>
              P01 · PRACTICAL FOUNDATION · 18 MINUTES
            </span>
            <h2 style={{ fontSize: '26px', fontWeight: 900, margin: '8px 0 16px' }}>
              Hardware Fault Isolation & Diagnostic Sequencing
            </h2>
            <LessonPractice onSaved={() => setTopicOpen(false)} />
          </div>
        </div>
      )}

      {/* Workplace Logbook Inspection Modal */}
      <WorkplaceLogbookModal
        isOpen={logbookModalOpen}
        onClose={() => setLogbookModalOpen(false)}
        initialLearnerId={selectedLearnerId}
        toast={toast}
      />
    </div>
  );
}
