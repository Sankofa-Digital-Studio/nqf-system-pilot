'use client';

import React from 'react';
import Link from 'next/link';

export default function ExecutiveBriefingPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Header */}
      <section style={{
        background: 'linear-gradient(135deg, #124d43 0%, #092621 100%)',
        border: '1px solid rgba(202, 236, 107, 0.3)',
        borderRadius: '16px',
        padding: '32px 36px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.35)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <span style={{ background: '#caec6b', color: '#124d43', fontSize: '11px', fontWeight: 900, padding: '3px 8px', borderRadius: '4px' }}>
            REGULATORY BRIEFING
          </span>
          <span style={{ color: '#a6beb9', fontSize: '13px' }}>
            Government Gazette 50742 &amp; QCTO Circular 1 of 2024
          </span>
        </div>
        <h1 style={{ fontSize: '32px', fontWeight: 900, color: '#ffffff', margin: '0 0 12px 0', letterSpacing: '-0.5px' }}>
          The South African TVET Transition Crisis: The Urgent Strategic Case for Bridge5
        </h1>
        <p style={{ fontSize: '15px', color: '#c5d8d3', lineHeight: 1.6, margin: 0, maxWidth: '960px' }}>
          South Africa’s post-school education and training system is undergoing its largest structural overhaul since 1994. The Quality Council for Trades and Occupations (QCTO) and the Department of Higher Education and Training (DHET) have formally deregistered all legacy unit-standard and NATED (Report 191) qualifications. For TVET colleges and SDPs, survival is no longer an academic debate—it is an immediate operational compliance emergency.
        </p>
      </section>

      {/* Critical Regulatory Timeline */}
      <section style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '28px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#caec6b', margin: '0 0 16px 0' }}>
          1. The Regulatory Cliff: Key Milestones Under Gazette 50742
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
          <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '18px' }}>
            <span style={{ fontSize: '11px', color: '#e66a6a', fontWeight: 900, textTransform: 'uppercase' }}>PAST DEADLINE</span>
            <div style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: '4px 0' }}>30 June 2024</div>
            <p style={{ fontSize: '13px', color: '#a6beb9', margin: 0, lineHeight: 1.5 }}>
              Last date of registration for all pre-2009 historical unit standards and legacy qualifications on the NQF.
            </p>
          </div>

          <div style={{ background: 'rgba(202,236,107,0.08)', border: '1px solid rgba(202,236,107,0.3)', borderRadius: '10px', padding: '18px' }}>
            <span style={{ fontSize: '11px', color: '#caec6b', fontWeight: 900, textTransform: 'uppercase' }}>CRITICAL ENROLMENT GATE</span>
            <div style={{ fontSize: '20px', fontWeight: 900, color: '#caec6b', margin: '4px 0' }}>30 June 2026</div>
            <p style={{ fontSize: '13px', color: '#c5d8d3', margin: 0, lineHeight: 1.5 }}>
              Final date for any TVET college or SDP to legally enrol a student into a legacy NATED or unit-standard programme.
            </p>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '18px' }}>
            <span style={{ fontSize: '11px', color: '#8aa6a0', fontWeight: 900, textTransform: 'uppercase' }}>FINAL TEACH-OUT</span>
            <div style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: '4px 0' }}>30 June 2027</div>
            <p style={{ fontSize: '13px', color: '#a6beb9', margin: 0, lineHeight: 1.5 }}>
              Absolute teach-out and examination deadline. Any student uncompleted after this date receives no certificate.
            </p>
          </div>
        </div>
      </section>

      {/* The 4 Systemic Weaknesses in the Current Post-School Ecosystem */}
      <section style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '28px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: '0 0 16px 0' }}>
          2. Systemic Failures in Current Delivery Models
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '20px', borderLeft: '4px solid #e66a6a' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff', margin: '0 0 8px 0' }}>
              The Workplace Logbook Black Hole
            </h3>
            <p style={{ fontSize: '13px', color: '#a6beb9', margin: 0, lineHeight: 1.5 }}>
              Occupational qualifications mandate that 20% to 50% of learning hours take place in verified workplaces. Over 80% of TVET colleges still rely on paper logbooks that are regularly lost, forged, or left unverified by busy host employers, resulting in mass audit rejections by QCTO.
            </p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '20px', borderLeft: '4px solid #e66a6a' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff', margin: '0 0 8px 0' }}>
              SETA Tranche Claim Rejections &amp; Delayed Cash Flow
            </h3>
            <p style={{ fontSize: '13px', color: '#a6beb9', margin: 0, lineHeight: 1.5 }}>
              SETA Discretionary Grants disburse funding in strict tranches tied to verified learner milestones. Because paper evidence is fragmented, claims take 6 to 14 months to process, suffocating TVET colleges and SDPs in working capital deficits.
            </p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '20px', borderLeft: '4px solid #e66a6a' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff', margin: '0 0 8px 0' }}>
              The Tripartite Verification Vacuum
            </h3>
            <p style={{ fontSize: '13px', color: '#a6beb9', margin: 0, lineHeight: 1.5 }}>
              QCTO accreditation requires signed tripartite collaboration between the Learner, the TVET College Lecturer, and the Host Employer Mentor. Currently, these three stakeholders operate in completely disconnected silos with no single source of truth.
            </p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '20px', borderLeft: '4px solid #e66a6a' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff', margin: '0 0 8px 0' }}>
              Rural TVET Campus Connectivity Barriers
            </h3>
            <p style={{ fontSize: '13px', color: '#a6beb9', margin: 0, lineHeight: 1.5 }}>
              Modern SaaS products fail in South African TVET campuses because they demand persistent high-speed fibre. When campus power or cellular towers drop, learning and attendance logging halts completely.
            </p>
          </div>
        </div>
      </section>

      {/* The Bridge5 Solution Architecture */}
      <section style={{ background: 'linear-gradient(135deg, #0d2e27 0%, #091f1a 100%)', border: '1px solid rgba(202,236,107,0.3)', borderRadius: '14px', padding: '28px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#caec6b', margin: '0 0 16px 0' }}>
          3. How Bridge5 Solves the Post-School Crisis
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          <div style={{ background: 'rgba(0,0,0,0.25)', padding: '20px', borderRadius: '10px' }}>
            <span style={{ fontSize: '24px' }}>📱</span>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff', margin: '8px 0 6px 0' }}>
              Cryptographic Tripartite Logbook
            </h3>
            <p style={{ fontSize: '13px', color: '#c5d8d3', margin: 0, lineHeight: 1.5 }}>
              Mobile and desktop logbook with SHA-256 tamper-evident verification. Host mentors sign off hours in seconds via secure SMS/WhatsApp one-time links or in-app biometrics.
            </p>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.25)', padding: '20px', borderRadius: '10px' }}>
            <span style={{ fontSize: '24px' }}>⚡</span>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff', margin: '8px 0 6px 0' }}>
              Offline-First PWA Sync Engine
            </h3>
            <p style={{ fontSize: '13px', color: '#c5d8d3', margin: 0, lineHeight: 1.5 }}>
              Full IndexedDB local persistence. Learners complete diagnostic labs, readings, and logbook entries without internet. Data automatically synchronizes when connectivity is restored.
            </p>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.25)', padding: '20px', borderRadius: '10px' }}>
            <span style={{ fontSize: '24px' }}>📑</span>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff', margin: '8px 0 6px 0' }}>
              Automated QCTO Form 4 &amp; SETA Claims
            </h3>
            <p style={{ fontSize: '13px', color: '#c5d8d3', margin: 0, lineHeight: 1.5 }}>
              Instantly exports QCTO Form 4 curriculum compliance matrices and pre-formats SETA Discretionary Grant tranche dossiers, cutting claim turnaround times from 10 months to 48 hours.
            </p>
          </div>
        </div>
      </section>

      {/* Commercial Business Model & Unit Economics */}
      <section style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '28px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: '0 0 16px 0' }}>
          4. Commercial Business Model &amp; Revenue Engines
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '20px' }}>
            <div style={{ fontSize: '12px', color: '#caec6b', fontWeight: 800, textTransform: 'uppercase' }}>Revenue Engine A</div>
            <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff', margin: '6px 0' }}>SaaS Per-Learner Subscriptions</h3>
            <div style={{ fontSize: '24px', fontWeight: 900, color: '#caec6b', margin: '4px 0' }}>R85 / learner / month</div>
            <p style={{ fontSize: '13px', color: '#a6beb9', margin: 0, lineHeight: 1.5 }}>
              Paid by TVET Colleges and SDPs out of their DHET capitation and SETA administrative budgets. Predictable recurring ARR.
            </p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '20px' }}>
            <div style={{ fontSize: '12px', color: '#caec6b', fontWeight: 800, textTransform: 'uppercase' }}>Revenue Engine B</div>
            <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff', margin: '6px 0' }}>SETA Grant Claim Compliance Fee</h3>
            <div style={{ fontSize: '24px', fontWeight: 900, color: '#caec6b', margin: '4px 0' }}>1.5% of Tranche Value</div>
            <p style={{ fontSize: '13px', color: '#a6beb9', margin: 0, lineHeight: 1.5 }}>
              Success fee earned upon expedited SETA tranche drawdown, saving colleges millions in delayed interest and working capital pain.
            </p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '20px' }}>
            <div style={{ fontSize: '12px', color: '#caec6b', fontWeight: 800, textTransform: 'uppercase' }}>Revenue Engine C</div>
            <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff', margin: '6px 0' }}>Enterprise Provider Portal</h3>
            <div style={{ fontSize: '24px', fontWeight: 900, color: '#caec6b', margin: '4px 0' }}>R45,000 / year / campus</div>
            <p style={{ fontSize: '13px', color: '#a6beb9', margin: 0, lineHeight: 1.5 }}>
              Institutional multi-campus command centre license for TVET college principals, curriculum directors, and academic boards.
            </p>
          </div>
        </div>

        <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
          <Link href="/stakeholders/investment" style={{
            background: '#caec6b',
            color: '#124d43',
            textDecoration: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            fontWeight: 900,
            fontSize: '13px'
          }}>
            Proceed to Investment Scaffolding (R300k Seed Model) →
          </Link>
        </div>
      </section>
    </div>
  );
}
