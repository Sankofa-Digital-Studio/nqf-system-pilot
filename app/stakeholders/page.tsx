'use client';

import React from 'react';
import Link from 'next/link';
import { UAT_COHORT_DATA } from '@/lib/uat-live-data';
import { NATED_CROSSWALK_DATA, WORKPLACE_LOGBOOK_DATA } from '@/lib/nated-transition-data';

export default function StakeholderDashboard() {
  const totalLearners = UAT_COHORT_DATA.length;
  const avgReadiness = Math.round(UAT_COHORT_DATA.reduce((acc, l) => acc + l.overallReadiness, 0) / totalLearners);
  const totalLoggedHours = UAT_COHORT_DATA.reduce((acc, l) => acc + l.logbookHours, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Hero: High-Level Investment Thesis & Opportunity Summary */}
      <section style={{
        background: 'linear-gradient(135deg, #124d43 0%, #082822 100%)',
        border: '1px solid rgba(202, 236, 107, 0.3)',
        borderRadius: '16px',
        padding: '36px 40px',
        boxShadow: '0 12px 40px rgba(0,0,0,0.4)',
        position: 'relative'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '24px' }}>
          <div style={{ maxWidth: '820px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span style={{
                background: '#caec6b',
                color: '#124d43',
                fontSize: '11px',
                fontWeight: 900,
                padding: '4px 10px',
                borderRadius: '999px',
                letterSpacing: '0.6px',
                textTransform: 'uppercase'
              }}>
                Seed Investment Round · Open
              </span>
              <span style={{ color: '#a6beb9', fontSize: '13px' }}>
                South African EdTech &amp; TVET Compliance Infrastructure
              </span>
            </div>

            <h1 style={{ fontSize: '36px', fontWeight: 900, color: '#ffffff', margin: '0 0 14px 0', letterSpacing: '-0.5px', lineHeight: 1.2 }}>
              Bridge5: The Tripartite Compliance Engine for the South African TVET Occupational Transition
            </h1>

            <p style={{ fontSize: '16px', color: '#c5d8d3', lineHeight: 1.6, margin: 0 }}>
              South Africa is transitioning from NATED Report 191 to occupational qualifications. Under the <a href="https://www.swgc.co.za/wp-content/uploads/2025/10/TC-0134-B.pdf#page=2">amended DHET schedule</a>, the last N6 exams for eligible final cohorts are Trimester 1 of 2028 for Engineering and Semester 1 of 2029 for Business and Services. Bridge5 demonstrates practical evidence and staff handoffs; it does not confer accreditation or certify learners.
            </p>
          </div>

          {/* Investment Ticket Snapshot */}
          <div style={{
            background: 'rgba(0, 0, 0, 0.25)',
            border: '1px solid rgba(202, 236, 107, 0.4)',
            borderRadius: '14px',
            padding: '24px',
            minWidth: '280px',
            textAlign: 'right'
          }}>
            <span style={{ fontSize: '11px', color: '#a6beb9', textTransform: 'uppercase', fontWeight: 800 }}>
              Target Seed Round
            </span>
            <div style={{ fontSize: '40px', fontWeight: 900, color: '#caec6b', margin: '4px 0', lineHeight: 1 }}>
              R300,000
            </div>
            <span style={{ fontSize: '12px', color: '#ffffff', display: 'block', fontWeight: 700 }}>
              Phase 0: De-risked Validation Ticket
            </span>
            <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '11px', color: '#a6beb9' }}>
              10% Equity or SAFE (20% discount / R3.0m cap) · 18.5 Months Extended Runway
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div style={{ marginTop: '28px', display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
          <Link href="/stakeholders/investment" style={{
            background: '#caec6b',
            color: '#124d43',
            textDecoration: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            fontWeight: 900,
            fontSize: '13px',
            boxShadow: '0 4px 14px rgba(202, 236, 107, 0.3)'
          }}>
            View Scaffolding Investment Model →
          </Link>
          <Link href="/stakeholders/funding-dossiers" style={{
            background: 'rgba(255,255,255,0.08)',
            color: '#ffffff',
            textDecoration: 'none',
            padding: '12px 20px',
            borderRadius: '8px',
            fontWeight: 800,
            fontSize: '13px',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            South African Funding Dossiers (TIA, SEDA, SEFA) →
          </Link>
          <Link href="/stakeholders/sankofa-progress" style={{
            background: 'transparent',
            color: '#caec6b',
            textDecoration: 'none',
            padding: '12px 16px',
            fontSize: '13px',
            fontWeight: 800
          }}>
            Sankofa Studio Runway &amp; Burn Tracker →
          </Link>
        </div>
      </section>

      {/* 4 Core Executive Metric Cards */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        <div style={{ background: '#0e2b26', border: '1px solid rgba(202,236,107,0.2)', borderRadius: '12px', padding: '24px' }}>
          <span style={{ fontSize: '11px', color: '#caec6b', textTransform: 'uppercase', fontWeight: 800 }}>
            Market Opportunity
          </span>
          <div style={{ fontSize: '32px', fontWeight: 900, color: '#ffffff', margin: '6px 0' }}>
            R450M ARR
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: '#a6beb9', lineHeight: 1.5 }}>
            Illustrative market-sizing assumption for TVET colleges and private training providers, not a licensing requirement or verified demand.
          </p>
        </div>

        <div style={{ background: '#0e2b26', border: '1px solid rgba(202,236,107,0.2)', borderRadius: '12px', padding: '24px' }}>
          <span style={{ fontSize: '11px', color: '#caec6b', textTransform: 'uppercase', fontWeight: 800 }}>
            Final N6 examinations
          </span>
          <div style={{ fontSize: '32px', fontWeight: 900, color: '#ffffff', margin: '6px 0' }}>
            2028 / 2029
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: '#a6beb9', lineHeight: 1.5 }}>
            Engineering: Trimester 1 of 2028. Business and Services: Semester 1 of 2029. The amended provision applies only to eligible final cohorts.
          </p>
        </div>

        <div style={{ background: '#0e2b26', border: '1px solid rgba(202,236,107,0.2)', borderRadius: '12px', padding: '24px' }}>
          <span style={{ fontSize: '11px', color: '#caec6b', textTransform: 'uppercase', fontWeight: 800 }}>
            Simulated Pilot Evidence
          </span>
          <div style={{ fontSize: '32px', fontWeight: 900, color: '#ffffff', margin: '6px 0' }}>
            {totalLearners} Learners · {avgReadiness}%
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: '#a6beb9', lineHeight: 1.5 }}>
            {totalLoggedHours} example workplace hours in the demonstration dataset, not verified placements.
          </p>
        </div>

        <div style={{ background: '#0e2b26', border: '1px solid rgba(202,236,107,0.2)', borderRadius: '12px', padding: '24px' }}>
          <span style={{ fontSize: '11px', color: '#caec6b', textTransform: 'uppercase', fontWeight: 800 }}>
            Investor De-Risking
          </span>
          <div style={{ fontSize: '32px', fontWeight: 900, color: '#ffffff', margin: '6px 0' }}>
            Phase 0 Ticket
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: '#a6beb9', lineHeight: 1.5 }}>
            Milestone-gated R300k ticket releases in two R150k tranches upon verifiable TVET campus onboarding.
          </p>
        </div>
      </section>

      {/* Investment Scaffolding Hierarchy: Lowest Risk -> Highest Probability */}
      <section style={{
        background: '#0d2621',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '16px',
        padding: '32px'
      }}>
        <div style={{ marginBottom: '24px' }}>
          <span style={{ fontSize: '11px', color: '#caec6b', fontWeight: 900, letterSpacing: '0.8px', textTransform: 'uppercase' }}>
            Investment Scaffolding Architecture
          </span>
          <h2 style={{ fontSize: '24px', fontWeight: 900, color: '#ffffff', margin: '4px 0 8px 0' }}>
            Three-Phase Phased Capital Structure: Minimizing Investor Downside Risk
          </h2>
          <p style={{ fontSize: '14px', color: '#c5d8d3', margin: 0, maxWidth: '850px' }}>
            Rather than demanding a high-risk multi-million capital infusion upfront, Sankofa Digital Studio has scaffolded the Bridge5 commercialization into three discrete phases. Each phase self-funds into higher valuations and lower risk.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {/* Phase 0 */}
          <div style={{
            background: 'rgba(18, 77, 67, 0.35)',
            border: '2px solid #caec6b',
            borderRadius: '12px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ background: '#caec6b', color: '#124d43', fontSize: '10px', fontWeight: 900, padding: '2px 8px', borderRadius: '4px' }}>
                  ACTIVE OPPORTUNITY
                </span>
                <span style={{ fontSize: '12px', color: '#caec6b', fontWeight: 800 }}>Lowest Risk Tier</span>
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: '0 0 6px 0' }}>
                Phase 0: Pilot &amp; Regulatory Validation
              </h3>
              <div style={{ fontSize: '28px', fontWeight: 900, color: '#caec6b', marginBottom: '12px' }}>
                R300,000
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#c5d8d3', lineHeight: 1.6 }}>
                <li>Deploy live pilot to 2 TVET college campuses (120 learners).</li>
                <li>Automate QCTO Form 4 digital logbook compliance reporting.</li>
                <li>Integrate SHA-256 tripartite mentor stamp with 8 host employers.</li>
                <li>Secure 2 Letters of Intent (LOIs) for commercial SaaS deployment.</li>
              </ul>
            </div>
            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '11px', color: '#a6beb9' }}>
              <strong>Investor Safeguard:</strong> Split into 2 x R150,000 tranches upon delivery of QCTO integration engine.
            </div>
          </div>

          {/* Phase 1 */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '12px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ background: 'rgba(255,255,255,0.1)', color: '#ffffff', fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '4px' }}>
                  PHASE 1 (Q4 2026 - Q2 2027)
                </span>
                <span style={{ fontSize: '12px', color: '#a6beb9' }}>Commercial Expansion</span>
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: '0 0 6px 0' }}>
                Phase 1: Multi-College Rollout
              </h3>
              <div style={{ fontSize: '28px', fontWeight: 900, color: '#ffffff', marginBottom: '12px' }}>
                R1,500,000
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#a6beb9', lineHeight: 1.6 }}>
                <li>Scale from 2 to 6 TVET colleges (1,500 enrolled learners).</li>
                <li>Automated MICT SETA tranche claim submission integration.</li>
                <li>R3.2M ARR run-rate with cashflow positive break-even.</li>
                <li>Seed investors hold right of first refusal for Phase 1 prorata.</li>
              </ul>
            </div>
            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '11px', color: '#8aa6a0' }}>
              <strong>Expected Return Multiple:</strong> 3.5x valuation step-up from Phase 0 entry valuation.
            </div>
          </div>

          {/* Phase 2 */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '12px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ background: 'rgba(255,255,255,0.1)', color: '#ffffff', fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '4px' }}>
                  PHASE 2 (2027 - 2028)
                </span>
                <span style={{ fontSize: '12px', color: '#a6beb9' }}>National Dominance</span>
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: '0 0 6px 0' }}>
                Phase 2: National TVET Scale
              </h3>
              <div style={{ fontSize: '28px', fontWeight: 900, color: '#ffffff', marginBottom: '12px' }}>
                R6,000,000
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#a6beb9', lineHeight: 1.6 }}>
                <li>Coverage across 25 TVET colleges and 150 private accredited SDPs.</li>
                <li>10,000+ active learners on occupational qualifications.</li>
                <li>R16M ARR with national QCTO enterprise API integration.</li>
                <li>Institutional series A or trade sale exit route to major education group.</li>
              </ul>
            </div>
            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '11px', color: '#8aa6a0' }}>
              <strong>Target Exit:</strong> 8x - 14x cash-on-cash return for Phase 0 Seed investment.
            </div>
          </div>
        </div>
      </section>

      {/* Directory of Deep-Dive Stakeholder Dossiers */}
      <section>
        <div style={{ marginBottom: '20px' }}>
          <span style={{ fontSize: '11px', color: '#caec6b', fontWeight: 900, letterSpacing: '0.8px', textTransform: 'uppercase' }}>
            Stakeholder Intelligence Dossiers
          </span>
          <h2 style={{ fontSize: '22px', fontWeight: 900, color: '#ffffff', margin: '4px 0' }}>
            Detailed Regulatory, Technical &amp; Financial Documentation
          </h2>
          <p style={{ fontSize: '13px', color: '#a6beb9', margin: 0 }}>
            Explore each specialized route for full diligence, regulatory crosswalks, grant eligibility matrices, and technical specifications.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {/* Executive Briefing */}
          <Link href="/stakeholders/executive" style={{
            background: '#0d2520',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '12px',
            padding: '24px',
            textDecoration: 'none',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            transition: 'border 0.2s ease'
          }}>
            <div>
              <span style={{ fontSize: '20px' }}>📜</span>
              <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '8px 0 6px 0', color: '#ffffff' }}>
                Executive Briefing &amp; DHET Teach-Out
              </h3>
              <p style={{ fontSize: '13px', color: '#a6beb9', lineHeight: 1.5, margin: 0 }}>
                Comprehensive analysis of the South African regulatory shift from legacy NATED Report 191 to Occupational Qualifications. The threat to TVET college revenue and why Bridge5 is their indispensable survival tool.
              </p>
            </div>
            <div style={{ marginTop: '16px', fontSize: '12px', color: '#caec6b', fontWeight: 800 }}>
              Read Executive Case →
            </div>
          </Link>

          {/* Investment Scaffolding */}
          <Link href="/stakeholders/investment" style={{
            background: '#0d2520',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '12px',
            padding: '24px',
            textDecoration: 'none',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <span style={{ fontSize: '20px' }}>💼</span>
              <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '8px 0 6px 0', color: '#ffffff' }}>
                Investment Scaffolding &amp; Term Sheet
              </h3>
              <p style={{ fontSize: '13px', color: '#a6beb9', lineHeight: 1.5, margin: 0 }}>
                Detailed breakdown of the R300,000 Seed ticket: governance gates, use of proceeds, cap table, milestone-gated tranches, valuation rationale, and projected financial return models.
              </p>
            </div>
            <div style={{ marginTop: '16px', fontSize: '12px', color: '#caec6b', fontWeight: 800 }}>
              Examine Scaffolding Model →
            </div>
          </Link>

          {/* Funding Dossiers */}
          <Link href="/stakeholders/funding-dossiers" style={{
            background: '#0d2520',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '12px',
            padding: '24px',
            textDecoration: 'none',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <span style={{ fontSize: '20px' }}>🏛</span>
              <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '8px 0 6px 0', color: '#ffffff' }}>
                South African Development Funding Dossiers
              </h3>
              <p style={{ fontSize: '13px', color: '#a6beb9', lineHeight: 1.5, margin: 0 }}>
                Eligibility, criteria, grant values, and application guides for <strong>TIA</strong> (Seed Fund R650k &amp; TDF R5m), <strong>SEDA</strong> (TTF R800k), <strong>SEFA</strong> (Direct Lending &amp; Youth Fund), <strong>NEF</strong> (iMbewu), and <strong>MICT SETA</strong> grants.
              </p>
            </div>
            <div style={{ marginTop: '16px', fontSize: '12px', color: '#caec6b', fontWeight: 800 }}>
              View Funder Profiles &amp; Criteria →
            </div>
          </Link>

          {/* Sankofa Progress Dashboard */}
          <Link href="/stakeholders/sankofa-progress" style={{
            background: '#0d2520',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '12px',
            padding: '24px',
            textDecoration: 'none',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <span style={{ fontSize: '20px' }}>📊</span>
              <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '8px 0 6px 0', color: '#ffffff' }}>
                Sankofa Digital Studio Runway &amp; Progress
              </h3>
              <p style={{ fontSize: '13px', color: '#a6beb9', lineHeight: 1.5, margin: 0 }}>
                Live operational dashboard for Sankofa Digital Studio: current burn rate, runway calculator (18.5 months with R300k seed), technical development velocity, and milestone delivery pipeline.
              </p>
            </div>
            <div style={{ marginTop: '16px', fontSize: '12px', color: '#caec6b', fontWeight: 800 }}>
              Open Studio Runway Dashboard →
            </div>
          </Link>

          {/* Technical Specs */}
          <Link href="/stakeholders/technical" style={{
            background: '#0d2520',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '12px',
            padding: '24px',
            textDecoration: 'none',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <span style={{ fontSize: '20px' }}>⚙</span>
              <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '8px 0 6px 0', color: '#ffffff' }}>
                Technical Architecture &amp; Cryptographic Audit
              </h3>
              <p style={{ fontSize: '13px', color: '#a6beb9', lineHeight: 1.5, margin: 0 }}>
                Tripartite engine specifications, SHA-256 verifiable tamper-evident logbook signatures, offline-first IndexedDB sync for bandwidth-constrained rural campuses, and cognitive diagnostic engine.
              </p>
            </div>
            <div style={{ marginTop: '16px', fontSize: '12px', color: '#caec6b', fontWeight: 800 }}>
              Review Technical Architecture →
            </div>
          </Link>

          {/* Compliance Matrices */}
          <Link href="/stakeholders/matrices" style={{
            background: '#0d2520',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '12px',
            padding: '24px',
            textDecoration: 'none',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <span style={{ fontSize: '20px' }}>📑</span>
              <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '8px 0 6px 0', color: '#ffffff' }}>
                QCTO Form 4 &amp; NATED Crosswalk Matrices
              </h3>
              <p style={{ fontSize: '13px', color: '#a6beb9', lineHeight: 1.5, margin: 0 }}>
                Interactive matrix crosswalk linking legacy NATED subjects (Systems Support 48573) to Occupational Certificate 101408, QCTO Form 4 curriculum breakdown, and SETA grant claim mapping.
              </p>
            </div>
            <div style={{ marginTop: '16px', fontSize: '12px', color: '#caec6b', fontWeight: 800 }}>
              Open Compliance Matrices →
            </div>
          </Link>

          {/* Governance & Risks */}
          <Link href="/stakeholders/governance" style={{
            background: '#0d2520',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '12px',
            padding: '24px',
            textDecoration: 'none',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <span style={{ fontSize: '20px' }}>🛡</span>
              <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '8px 0 6px 0', color: '#ffffff' }}>
                Governance, Honest Limitations &amp; Risk Register
              </h3>
              <p style={{ fontSize: '13px', color: '#a6beb9', lineHeight: 1.5, margin: 0 }}>
                Clear disclosure of pilot simulation boundaries, regulatory risk mitigation, POPIA compliance, academic integrity guardrails, and accreditation roadmap.
              </p>
            </div>
            <div style={{ marginTop: '16px', fontSize: '12px', color: '#caec6b', fontWeight: 800 }}>
              Read Governance &amp; Risk Register →
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
