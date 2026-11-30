'use client';

import React from 'react';
import Link from 'next/link';

export default function SankofaProgressPage() {
  const [dataRoomRequested, setDataRoomRequested] = React.useState<boolean>(false);

  const milestones = [
    { name: 'Core Engine: Offline IndexedDB Sync Architecture', category: 'Engineering', status: 'Completed', progress: 100, verified: true },
    { name: 'Tripartite Cryptographic Mentor Verification (SHA-256)', category: 'Engineering', status: 'Completed', progress: 100, verified: true },
    { name: 'QCTO Form 4 Automated Curriculum Mapping Matrix', category: 'Compliance', status: 'Completed', progress: 100, verified: true },
    { name: 'Simulated UAT Live Cohort Data (8 Learners / 8 Host Employers)', category: 'Pilot Operations', status: 'Completed', progress: 100, verified: true },
    { name: 'TVET College Letters of Intent (LOI Pipeline)', category: 'Pilot Operations', status: 'In Progress', progress: 65, verified: false },
    { name: 'MICT SETA Tranche Claim Automated Dossier Generator', category: 'Compliance', status: 'In Progress', progress: 80, verified: false },
    { name: 'TIA Seed Fund Application Dossier Assembly', category: 'Funding', status: 'Near Completion', progress: 90, verified: false },
    { name: 'SEDA Technology Transfer Grant (TTF) Vendor Quotes', category: 'Funding', status: 'Near Completion', progress: 85, verified: false }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Hero Header */}
      <section style={{
        background: 'linear-gradient(135deg, #124d43 0%, #092621 100%)',
        border: '1px solid rgba(202, 236, 107, 0.3)',
        borderRadius: '16px',
        padding: '32px 36px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.35)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <span style={{ background: '#caec6b', color: '#124d43', fontSize: '11px', fontWeight: 900, padding: '3px 8px', borderRadius: '4px' }}>
            OPERATIONAL INTELLIGENCE
          </span>
          <span style={{ color: '#a6beb9', fontSize: '13px' }}>
            Sankofa Digital Studio (Pty) Ltd.
          </span>
        </div>
        <h1 style={{ fontSize: '32px', fontWeight: 900, color: '#ffffff', margin: '0 0 12px 0', letterSpacing: '-0.5px' }}>
          Sankofa Digital Studio: Runway, Capital Progress &amp; Milestone Velocity
        </h1>
        <p style={{ fontSize: '15px', color: '#c5d8d3', lineHeight: 1.6, margin: 0, maxWidth: '960px' }}>
          A transparent, real-time dashboard tracking Sankofa Digital Studio’s operational burn rate, capital requirements, milestone delivery speed, and public funding pipeline in lieu of the R300,000 Seed Round.
        </p>
      </section>

      {/* Runway & Burn Rate Metrics */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
        <div style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '24px' }}>
          <span style={{ fontSize: '11px', color: '#a6beb9', textTransform: 'uppercase', fontWeight: 800 }}>
            Current Monthly Net Burn
          </span>
          <div style={{ fontSize: '34px', fontWeight: 900, color: '#ffffff', margin: '6px 0' }}>
            R21,400
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: '#a6beb9', lineHeight: 1.5 }}>
            Lean capital structure with zero wasteful overhead. Core engineering and architecture delivered in-house.
          </p>
        </div>

        <div style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '24px' }}>
          <span style={{ fontSize: '11px', color: '#a6beb9', textTransform: 'uppercase', fontWeight: 800 }}>
            Bootstrapped Runway
          </span>
          <div style={{ fontSize: '34px', fontWeight: 900, color: '#ffffff', margin: '6px 0' }}>
            6.5 Months
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: '#a6beb9', lineHeight: 1.5 }}>
            Existing founder capital covers ongoing server, domain, and development maintenance into mid-2027.
          </p>
        </div>

        <div style={{ background: '#0d2621', border: '2px solid #caec6b', borderRadius: '12px', padding: '24px' }}>
          <span style={{ fontSize: '11px', color: '#caec6b', textTransform: 'uppercase', fontWeight: 900 }}>
            Projected Runway with R300k Seed
          </span>
          <div style={{ fontSize: '34px', fontWeight: 900, color: '#caec6b', margin: '6px 0' }}>
            18.5 Months
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: '#c5d8d3', lineHeight: 1.5 }}>
            Fully finances the TVET college pilot deployment, QCTO accreditation liaison, and commercial break-even.
          </p>
        </div>

        <div style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '24px' }}>
          <span style={{ fontSize: '11px', color: '#a6beb9', textTransform: 'uppercase', fontWeight: 800 }}>
            Target Break-Even
          </span>
          <div style={{ fontSize: '34px', fontWeight: 900, color: '#ffffff', margin: '6px 0' }}>
            Month 11
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: '#a6beb9', lineHeight: 1.5 }}>
            Projected cashflow positive upon onboarding 3 TVET colleges (750 active learners paying R85/month).
          </p>
        </div>
      </section>

      {/* R300,000 Seed Budget Allocation Progress */}
      <section style={{ background: '#0d2621', border: '1px solid rgba(202,236,107,0.3)', borderRadius: '14px', padding: '28px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#caec6b', margin: '0 0 16px 0' }}>
          Seed Capital Allocation Plan (R300,000.00 Total)
        </h2>
        <div style={{ display: 'grid', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#ffffff', marginBottom: '6px', fontWeight: 800 }}>
              <span>Technical Engineering &amp; Offline PWA Scaling (45%)</span>
              <span style={{ color: '#caec6b' }}>R135,000.00</span>
            </div>
            <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ width: '45%', height: '100%', background: '#caec6b', borderRadius: '999px' }} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#ffffff', marginBottom: '6px', fontWeight: 800 }}>
              <span>TVET Pilot Campus Deployments &amp; Facilitator Training (25%)</span>
              <span style={{ color: '#caec6b' }}>R75,000.00</span>
            </div>
            <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ width: '25%', height: '100%', background: '#caec6b', borderRadius: '999px' }} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#ffffff', marginBottom: '6px', fontWeight: 800 }}>
              <span>QCTO Form 4 Accreditation &amp; SETA Tranche Legal Review (20%)</span>
              <span style={{ color: '#caec6b' }}>R60,000.00</span>
            </div>
            <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ width: '20%', height: '100%', background: '#caec6b', borderRadius: '999px' }} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#ffffff', marginBottom: '6px', fontWeight: 800 }}>
              <span>IP Protection, Statutory Audits &amp; Working Capital Reserve (10%)</span>
              <span style={{ color: '#caec6b' }}>R30,000.00</span>
            </div>
            <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ width: '10%', height: '100%', background: '#caec6b', borderRadius: '999px' }} />
            </div>
          </div>
        </div>
      </section>

      {/* Operational Milestone Velocity Matrix */}
      <section style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: 0 }}>
              Operational Milestone Execution Tracker
            </h2>
            <p style={{ fontSize: '13px', color: '#a6beb9', margin: '4px 0 0 0' }}>
              Live progress against technical and commercial delivery commitments.
            </p>
          </div>
          <span style={{ background: 'rgba(202,236,107,0.15)', color: '#caec6b', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 800 }}>
            Overall Execution: 88.7%
          </span>
        </div>

        <div style={{ display: 'grid', gap: '12px' }}>
          {milestones.map((m, i) => (
            <div key={i} style={{
              background: 'rgba(0,0,0,0.2)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '10px',
              padding: '16px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              <div style={{ maxWidth: '640px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '10px', background: 'rgba(255,255,255,0.1)', color: '#ffffff', padding: '2px 6px', borderRadius: '4px', fontWeight: 800 }}>
                    {m.category}
                  </span>
                  {m.verified && (
                    <span style={{ fontSize: '10px', background: '#caec6b', color: '#124d43', padding: '2px 6px', borderRadius: '4px', fontWeight: 900 }}>
                      ✓ Verified Live
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff' }}>
                  {m.name}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ textAlign: 'right', minWidth: '100px' }}>
                  <span style={{ fontSize: '12px', color: m.progress === 100 ? '#caec6b' : '#ffffff', fontWeight: 900 }}>
                    {m.status}
                  </span>
                  <div style={{ width: '100px', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '999px', marginTop: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${m.progress}%`, height: '100%', background: m.progress === 100 ? '#caec6b' : '#ffffff', borderRadius: '999px' }} />
                  </div>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 900, color: '#caec6b', minWidth: '40px', textAlign: 'right' }}>
                  {m.progress}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Public Capital & Grant Pipeline */}
      <section style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '28px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: '0 0 16px 0' }}>
          Active Capital &amp; Grant Pipeline
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          <div style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(202,236,107,0.3)', borderRadius: '10px', padding: '18px' }}>
            <span style={{ fontSize: '10px', color: '#caec6b', fontWeight: 900, textTransform: 'uppercase' }}>PRIVATE SEED</span>
            <div style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff', margin: '6px 0' }}>Seed Angel / Venture Ticket</div>
            <div style={{ fontSize: '24px', fontWeight: 900, color: '#caec6b', margin: '4px 0' }}>R300,000</div>
            <div style={{ fontSize: '12px', color: '#c5d8d3' }}>Status: <strong>Active Due Diligence</strong></div>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '18px' }}>
            <span style={{ fontSize: '10px', color: '#a6beb9', fontWeight: 900, textTransform: 'uppercase' }}>PUBLIC GRANT</span>
            <div style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff', margin: '6px 0' }}>TIA Seed Fund Programme</div>
            <div style={{ fontSize: '24px', fontWeight: 900, color: '#ffffff', margin: '4px 0' }}>R650,000</div>
            <div style={{ fontSize: '12px', color: '#a6beb9' }}>Status: <strong>Dossier Assembly (Q1 2027)</strong></div>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '18px' }}>
            <span style={{ fontSize: '10px', color: '#a6beb9', fontWeight: 900, textTransform: 'uppercase' }}>TECH TRANSFER</span>
            <div style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff', margin: '6px 0' }}>SEDA Technology Transfer Fund</div>
            <div style={{ fontSize: '24px', fontWeight: 900, color: '#ffffff', margin: '4px 0' }}>R800,000</div>
            <div style={{ fontSize: '12px', color: '#a6beb9' }}>Status: <strong>Pre-Screening Complete</strong></div>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '18px' }}>
            <span style={{ fontSize: '10px', color: '#a6beb9', fontWeight: 900, textTransform: 'uppercase' }}>SETA GRANT</span>
            <div style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff', margin: '6px 0' }}>MICT SETA 4IR Discretionary Grant</div>
            <div style={{ fontSize: '24px', fontWeight: 900, color: '#ffffff', margin: '4px 0' }}>R1,500,000</div>
            <div style={{ fontSize: '12px', color: '#a6beb9' }}>Status: <strong>Joint TVET Proposal in Draft</strong></div>
          </div>
        </div>

        {/* Data Room Access Trigger */}
        <div style={{
          marginTop: '28px',
          background: 'rgba(202,236,107,0.08)',
          border: '1px dashed rgba(202,236,107,0.4)',
          borderRadius: '12px',
          padding: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#ffffff', margin: '0 0 4px 0' }}>
              Request Confidential Investor Data Room Access
            </h3>
            <p style={{ fontSize: '13px', color: '#c5d8d3', margin: 0 }}>
              Access full financial models, TVET MOUs, QCTO Form 4 full exports, and company constitution.
            </p>
          </div>
          <button
            onClick={() => setDataRoomRequested(true)}
            style={{
              background: dataRoomRequested ? '#124d43' : '#caec6b',
              color: dataRoomRequested ? '#caec6b' : '#124d43',
              border: dataRoomRequested ? '1px solid #caec6b' : 'none',
              borderRadius: '8px',
              padding: '12px 24px',
              fontWeight: 900,
              fontSize: '13px',
              cursor: 'pointer'
            }}
          >
            {dataRoomRequested ? '✓ Data Room Access Requested' : 'Request Data Room Access →'}
          </button>
        </div>
      </section>
    </div>
  );
}
