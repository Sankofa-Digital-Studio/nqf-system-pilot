'use client';

import React from 'react';
import Link from 'next/link';

export default function GovernanceRiskPage() {
  const risks = [
    {
      category: 'Regulatory & Policy',
      risk: 'DHET or QCTO announces deadline extensions or modifications to Gazette 50742 teach-out dates.',
      impact: 'Medium',
      probability: 'Low',
      mitigation: 'Bridge5 is qualification-agnostic. Our curriculum crosswalk engine dynamically remaps any legacy unit standard or NATED subject to new occupational qualifications without codebase refactoring.'
    },
    {
      category: 'TVET Institutional Adoption',
      risk: 'Bureaucracy and slow procurement cycles within public TVET College councils.',
      impact: 'High',
      probability: 'Medium',
      mitigation: 'Low-friction Phase 0 entry model (pilot at zero upfront capital to college), funded via SETA Discretionary Grant allocations or non-dilutive TIA/SEDA tech-transfer subsidies.'
    },
    {
      category: 'Host Employer Mentor Dropout',
      risk: 'Workplace mentors find daily logbook verification too cumbersome, causing learner progress bottlenecks.',
      impact: 'High',
      probability: 'Medium',
      mitigation: 'One-tap verification via SMS/WhatsApp magic link with no mandatory app download. Mentors review weekly consolidated batch hours in under 90 seconds.'
    },
    {
      category: 'Infrastructure & Rural Connectivity',
      risk: 'Extended power outages (load-shedding) and poor GSM cellular reception at rural TVET campuses.',
      impact: 'High',
      probability: 'High',
      mitigation: 'Full offline-first PWA client engine. IndexedDB retains all job cards, formative lab attempts, and mentor signatures locally. Background Sync synchronizes silently upon reconnection.'
    },
    {
      category: 'Academic Integrity & Collusion',
      risk: 'Learners fabricating diagnostic lab data or sharing answers during integrated formal assessments.',
      impact: 'Medium',
      probability: 'Low',
      mitigation: 'Browser anomaly telemetry, question randomization, step-by-step diagnostic reasoning traces, and lecturer-visible signals that flag rapid suspicious answer changes for human review.'
    }
  ];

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
            GOVERNANCE &amp; ETHICS
          </span>
          <span style={{ color: '#a6beb9', fontSize: '13px' }}>
            Risk Register, Limitations &amp; Compliance Disclaimers
          </span>
        </div>
        <h1 style={{ fontSize: '32px', fontWeight: 900, color: '#ffffff', margin: '0 0 12px 0', letterSpacing: '-0.5px' }}>
          Governance, Honest Product Limitations &amp; Enterprise Risk Register
        </h1>
        <p style={{ fontSize: '15px', color: '#c5d8d3', lineHeight: 1.6, margin: 0, maxWidth: '960px' }}>
          Sustainable institutional partnerships and investor trust require complete transparency. Below is our formal disclosure of pilot simulation boundaries, statutory compliance disclaimers, and proactive risk mitigation strategies.
        </p>
      </section>

      {/* Honest Product Boundaries & Disclaimers */}
      <section style={{ background: '#0d2621', border: '1px solid rgba(202,236,107,0.3)', borderRadius: '14px', padding: '28px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#caec6b', margin: '0 0 16px 0' }}>
          1. Honest Product Boundaries: Real vs. Simulated Capabilities
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          <div style={{ background: 'rgba(202,236,107,0.06)', border: '1px solid rgba(202,236,107,0.25)', borderRadius: '12px', padding: '22px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#caec6b', margin: '0 0 10px 0' }}>
              ✓ Real &amp; Operational in this Pilot
            </h3>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#ffffff', lineHeight: 1.6 }}>
              <li>Complete learner, lecturer, assessor, and provider role journeys.</li>
              <li>Interactive P01 hardware fault-isolation laboratory with safe sequencing.</li>
              <li>CBT-informed diagnostic reasoning checks with automated concept gap recovery.</li>
              <li>Offline-first client persistence with IndexedDB and background sync queues.</li>
              <li>Automated QCTO Form 4 curriculum compliance and logbook matrix generators.</li>
              <li>Cryptographic SHA-256 verifiable mentor stamp simulation.</li>
            </ul>
          </div>

          <div style={{ background: 'rgba(230,106,106,0.06)', border: '1px solid rgba(230,106,106,0.25)', borderRadius: '12px', padding: '22px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#e66a6a', margin: '0 0 10px 0' }}>
              ⚠ Statutory Boundaries &amp; Simulated Omissions
            </h3>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#c5d8d3', lineHeight: 1.6 }}>
              <li><strong>No Official Qualification Award:</strong> This software is a formative learning and compliance logging tool; official certification remains the sole statutory preserve of the QCTO and DHET.</li>
              <li><strong>No EISA Replacement:</strong> Internal readiness percentages represent auditable formative progress, not official External Integrated Summative Assessment (EISA) marks.</li>
              <li><strong>Simulated Identities:</strong> Demo learner accounts and host employer profiles are synthetic representations for pilot evaluation.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Comprehensive Risk Register */}
      <section style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '28px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: '0 0 16px 0' }}>
          2. Enterprise Risk Register &amp; Mitigation Framework
        </h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.2)', color: '#caec6b' }}>
                <th style={{ padding: '12px' }}>Risk Category</th>
                <th style={{ padding: '12px' }}>Risk Description</th>
                <th style={{ padding: '12px' }}>Severity</th>
                <th style={{ padding: '12px' }}>Mitigation Strategy</th>
              </tr>
            </thead>
            <tbody>
              {risks.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <td style={{ padding: '14px 12px', fontWeight: 800, color: '#ffffff', whiteSpace: 'nowrap' }}>
                    {r.category}
                  </td>
                  <td style={{ padding: '14px 12px', color: '#c5d8d3', maxWidth: '300px' }}>
                    {r.risk}
                  </td>
                  <td style={{ padding: '14px 12px' }}>
                    <span style={{
                      background: r.impact === 'High' ? 'rgba(230,106,106,0.2)' : 'rgba(202,236,107,0.15)',
                      color: r.impact === 'High' ? '#e66a6a' : '#caec6b',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontWeight: 900,
                      fontSize: '11px'
                    }}>
                      {r.impact}
                    </span>
                  </td>
                  <td style={{ padding: '14px 12px', color: '#a6beb9', maxWidth: '420px', lineHeight: 1.5 }}>
                    {r.mitigation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* POPIA & Data Privacy Compliance */}
      <section style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '28px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: '0 0 12px 0' }}>
          3. POPIA &amp; Information Governance Compliance
        </h2>
        <p style={{ fontSize: '14px', color: '#c5d8d3', lineHeight: 1.6, margin: 0 }}>
          All learner personal identifiers (ID numbers, campus records, assessment results) are processed in strict accordance with the <strong>Protection of Personal Information Act (POPIA No. 4 of 2013)</strong>. Data is encrypted in transit (TLS 1.3) and at rest (AES-256). Host employer mentor access is restricted strictly to their assigned apprentices via scoped, time-bound cryptographic tokens.
        </p>
      </section>

      {/* Bottom Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <Link href="/stakeholders/matrices" style={{ color: '#a6beb9', textDecoration: 'none', fontSize: '13px', fontWeight: 700 }}>
          ← Back to Compliance Matrices
        </Link>
        <Link href="/stakeholders" style={{
          background: '#caec6b',
          color: '#124d43',
          textDecoration: 'none',
          padding: '12px 24px',
          borderRadius: '8px',
          fontWeight: 900,
          fontSize: '13px'
        }}>
          Return to Stakeholder Summary Dashboard →
        </Link>
      </div>
    </div>
  );
}
