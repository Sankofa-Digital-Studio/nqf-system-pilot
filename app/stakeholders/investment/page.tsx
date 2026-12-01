'use client';

import React from 'react';
import Link from 'next/link';

export default function InvestmentScaffoldingPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Hero Banner */}
      <section style={{
        background: 'linear-gradient(135deg, #124d43 0%, #092621 100%)',
        border: '1px solid rgba(202, 236, 107, 0.3)',
        borderRadius: '16px',
        padding: '32px 36px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.35)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <span style={{ background: '#caec6b', color: '#124d43', fontSize: '11px', fontWeight: 900, padding: '3px 8px', borderRadius: '4px' }}>
            INVESTOR TERM SHEET &amp; RISK ARCHITECTURE
          </span>
          <span style={{ color: '#a6beb9', fontSize: '13px' }}>
            Seed Round · R300,000.00 Ticket
          </span>
        </div>
        <h1 style={{ fontSize: '32px', fontWeight: 900, color: '#ffffff', margin: '0 0 12px 0', letterSpacing: '-0.5px' }}>
          Investment Scaffolding: Lowest Downside Risk, Highest Probability of Execution
        </h1>
        <p style={{ fontSize: '15px', color: '#c5d8d3', lineHeight: 1.6, margin: 0, maxWidth: '960px' }}>
          We understand early-stage venture risk in South Africa. The Bridge5 investment model is explicitly engineered to minimize investor downside risk through milestone-gated capital releases, staged validation during the NATED transition and review of applicable requirements.
        </p>
      </section>

      {/* Key Investment Parameters Grid */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        <div style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '20px' }}>
          <span style={{ fontSize: '11px', color: '#a6beb9', textTransform: 'uppercase', fontWeight: 800 }}>Seed Investment Round</span>
          <div style={{ fontSize: '32px', fontWeight: 900, color: '#caec6b', margin: '4px 0' }}>R300,000</div>
          <span style={{ fontSize: '12px', color: '#ffffff' }}>Tranche-Gated Milestones</span>
        </div>

        <div style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '20px' }}>
          <span style={{ fontSize: '11px', color: '#a6beb9', textTransform: 'uppercase', fontWeight: 800 }}>Investment Instrument</span>
          <div style={{ fontSize: '24px', fontWeight: 900, color: '#ffffff', margin: '8px 0' }}>SAFE / 10% Equity</div>
          <span style={{ fontSize: '12px', color: '#a6beb9' }}>R3.0M Valuation Cap · 20% Discount</span>
        </div>

        <div style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '20px' }}>
          <span style={{ fontSize: '11px', color: '#a6beb9', textTransform: 'uppercase', fontWeight: 800 }}>Extended Runway</span>
          <div style={{ fontSize: '32px', fontWeight: 900, color: '#caec6b', margin: '4px 0' }}>18.5 Months</div>
          <span style={{ fontSize: '12px', color: '#ffffff' }}>Net Burn: R21,400 / month</span>
        </div>

        <div style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '20px' }}>
          <span style={{ fontSize: '11px', color: '#a6beb9', textTransform: 'uppercase', fontWeight: 800 }}>Target Return</span>
          <div style={{ fontSize: '32px', fontWeight: 900, color: '#caec6b', margin: '4px 0' }}>8x – 12x</div>
          <span style={{ fontSize: '12px', color: '#ffffff' }}>3 to 4-Year Exit Horizon</span>
        </div>
      </section>

      {/* Two-Tranche Safeguard Breakdown */}
      <section style={{ background: '#0d2621', border: '1px solid rgba(202,236,107,0.3)', borderRadius: '14px', padding: '28px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#caec6b', margin: '0 0 16px 0' }}>
          Phase 0 Milestone Safeguards: 2-Tranche Capital Release
        </h2>
        <p style={{ fontSize: '14px', color: '#c5d8d3', margin: '0 0 20px 0' }}>
          The investor commits R300,000, but capital is disbursed in two tranches conditioned upon demonstrable, objective execution proof:
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
          {/* Tranche 1 */}
          <div style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ background: '#caec6b', color: '#124d43', fontSize: '11px', fontWeight: 900, padding: '2px 8px', borderRadius: '4px' }}>
                TRANCHE 1 · 50%
              </span>
              <span style={{ fontSize: '20px', fontWeight: 900, color: '#caec6b' }}>R150,000</span>
            </div>
            <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#ffffff', margin: '8px 0' }}>
              Platform Verification &amp; Form 4 Engine Delivery
            </h3>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#c5d8d3', lineHeight: 1.6 }}>
              <li>Full deployment of the offline-first IndexedDB sync engine.</li>
              <li>Automated generation of QCTO Form 4 curriculum matrices.</li>
              <li>Verification of SHA-256 cryptographic mentor logbook signing.</li>
              <li>Completion of simulated pilot data across 8 cohorts.</li>
            </ul>
            <div style={{ marginTop: '16px', fontSize: '11px', color: '#caec6b', fontWeight: 700 }}>
              ✓ Status: Technical Milestones Completed (100% Ready for Verification)
            </div>
          </div>

          {/* Tranche 2 */}
          <div style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ background: 'rgba(255,255,255,0.12)', color: '#ffffff', fontSize: '11px', fontWeight: 900, padding: '2px 8px', borderRadius: '4px' }}>
                TRANCHE 2 · 50%
              </span>
              <span style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff' }}>R150,000</span>
            </div>
            <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#ffffff', margin: '8px 0' }}>
              TVET Campus LOIs &amp; Live Cohort Onboarding
            </h3>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#a6beb9', lineHeight: 1.6 }}>
              <li>Securing 2 signed Letters of Intent (LOIs) from TVET colleges.</li>
              <li>Onboarding 120 live learners onto the Systems Support pilot.</li>
              <li>Integration with 3 active host employer mentor portals.</li>
              <li>Formal presentation of formative audit results to QCTO regional office.</li>
            </ul>
            <div style={{ marginTop: '16px', fontSize: '11px', color: '#8aa6a0', fontWeight: 700 }}>
              Status: LOI Negotiations in Progress (Target: Q1 2027)
            </div>
          </div>
        </div>
      </section>

      {/* Use of Proceeds: Detailed R300,000 Budget Allocation */}
      <section style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '28px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: '0 0 16px 0' }}>
          Use of Proceeds: Granular R300,000 Capital Allocation
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '18px' }}>
            <div style={{ fontSize: '12px', color: '#caec6b', fontWeight: 800 }}>45% ALLOCATION</div>
            <div style={{ fontSize: '22px', fontWeight: 900, color: '#ffffff', margin: '4px 0' }}>R135,000</div>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>Technical Architecture &amp; Sync Engine</div>
            <p style={{ fontSize: '12px', color: '#a6beb9', margin: 0, lineHeight: 1.5 }}>
              Hardening of offline PWA capabilities, cryptographic hashing infrastructure, cloud database scaling, and mobile responsive optimization.
            </p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '18px' }}>
            <div style={{ fontSize: '12px', color: '#caec6b', fontWeight: 800 }}>25% ALLOCATION</div>
            <div style={{ fontSize: '22px', fontWeight: 900, color: '#ffffff', margin: '4px 0' }}>R75,000</div>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>TVET College Campus Pilots &amp; Training</div>
            <p style={{ fontSize: '12px', color: '#a6beb9', margin: 0, lineHeight: 1.5 }}>
              On-site facilitator and lecturer onboarding workshops across 2 TVET pilot campuses, learner support materials, and host mentor orientation.
            </p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '18px' }}>
            <div style={{ fontSize: '12px', color: '#caec6b', fontWeight: 800 }}>20% ALLOCATION</div>
            <div style={{ fontSize: '22px', fontWeight: 900, color: '#ffffff', margin: '4px 0' }}>R60,000</div>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>QCTO &amp; SETA Regulatory Alignment</div>
            <p style={{ fontSize: '12px', color: '#a6beb9', margin: 0, lineHeight: 1.5 }}>
              Expert accreditation review, QCTO Form 4 validation audits, MICT SETA tranche compliance legal review, and external quality moderation.
            </p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '18px' }}>
            <div style={{ fontSize: '12px', color: '#caec6b', fontWeight: 800 }}>10% ALLOCATION</div>
            <div style={{ fontSize: '22px', fontWeight: 900, color: '#ffffff', margin: '4px 0' }}>R30,000</div>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>Working Capital &amp; IP Protection</div>
            <p style={{ fontSize: '12px', color: '#a6beb9', margin: 0, lineHeight: 1.5 }}>
              Intellectual property protection filings, software copyright registration, accounting audits, and contingency buffer.
            </p>
          </div>
        </div>
      </section>

      {/* Cap Table & Valuation Step-Up Roadmap */}
      <section style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '28px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: '0 0 16px 0' }}>
          Projected Valuation Step-Ups &amp; Exit Returns
        </h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.2)', color: '#caec6b' }}>
                <th style={{ padding: '12px' }}>Round</th>
                <th style={{ padding: '12px' }}>Capital Raised</th>
                <th style={{ padding: '12px' }}>Pre-Money Valuation</th>
                <th style={{ padding: '12px' }}>Post-Money Valuation</th>
                <th style={{ padding: '12px' }}>Target ARR</th>
                <th style={{ padding: '12px' }}>Cumulative Return</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(202,236,107,0.06)' }}>
                <td style={{ padding: '14px 12px', fontWeight: 900, color: '#caec6b' }}>Phase 0 Seed (Current)</td>
                <td style={{ padding: '14px 12px' }}>R300,000</td>
                <td style={{ padding: '14px 12px' }}>R2,700,000</td>
                <td style={{ padding: '14px 12px', fontWeight: 700 }}>R3,000,000</td>
                <td style={{ padding: '14px 12px' }}>Pilot Phase</td>
                <td style={{ padding: '14px 12px', color: '#caec6b', fontWeight: 900 }}>1.0x (Entry)</td>
              </tr>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                <td style={{ padding: '14px 12px', fontWeight: 700 }}>Phase 1 (Commercial)</td>
                <td style={{ padding: '14px 12px' }}>R1,500,000</td>
                <td style={{ padding: '14px 12px' }}>R8,500,000</td>
                <td style={{ padding: '14px 12px', fontWeight: 700 }}>R10,000,000</td>
                <td style={{ padding: '14px 12px' }}>R3,200,000</td>
                <td style={{ padding: '14px 12px', color: '#caec6b', fontWeight: 800 }}>3.3x Step-Up</td>
              </tr>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                <td style={{ padding: '14px 12px', fontWeight: 700 }}>Phase 2 (National Scale)</td>
                <td style={{ padding: '14px 12px' }}>R6,000,000</td>
                <td style={{ padding: '14px 12px' }}>R30,000,000</td>
                <td style={{ padding: '14px 12px', fontWeight: 700 }}>R36,000,000</td>
                <td style={{ padding: '14px 12px' }}>R16,000,000</td>
                <td style={{ padding: '14px 12px', color: '#caec6b', fontWeight: 800 }}>12.0x Return</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <Link href="/stakeholders/executive" style={{ color: '#a6beb9', textDecoration: 'none', fontSize: '13px', fontWeight: 700 }}>
            ← Back to Executive Briefing
          </Link>
          <Link href="/stakeholders/funding-dossiers" style={{
            background: '#caec6b',
            color: '#124d43',
            textDecoration: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            fontWeight: 900,
            fontSize: '13px'
          }}>
            Review South African Public Funding Dossiers →
          </Link>
        </div>
      </section>
    </div>
  );
}
