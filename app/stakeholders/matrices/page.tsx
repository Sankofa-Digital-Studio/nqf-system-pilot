'use client';

import React from 'react';
import Link from 'next/link';
import { NATED_CROSSWALK_DATA, SETA_CONTRACT_DATA, TransitionCrosswalkMapping } from '@/lib/nated-transition-data';

export default function ComplianceMatricesPage() {
  const [selectedFilter, setSelectedFilter] = React.useState<string>('all');

  const filteredCrosswalk = selectedFilter === 'all'
    ? NATED_CROSSWALK_DATA
    : NATED_CROSSWALK_DATA.filter((m: TransitionCrosswalkMapping) => m.urgency === selectedFilter);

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
            STATUTORY MATRICES
          </span>
          <span style={{ color: '#a6beb9', fontSize: '13px' }}>
            QCTO Form 4 Curriculum &amp; NATED Transition Crosswalk
          </span>
        </div>
        <h1 style={{ fontSize: '32px', fontWeight: 900, color: '#ffffff', margin: '0 0 12px 0', letterSpacing: '-0.5px' }}>
          Regulatory Compliance Matrices: NATED Report 191 to Occupational Articulation
        </h1>
        <p style={{ fontSize: '15px', color: '#c5d8d3', lineHeight: 1.6, margin: 0, maxWidth: '960px' }}>
          These illustrative curriculum crosswalks show proposed Recognition of Prior Learning comparisons and example practical or workplace evidence. They do not grant exemptions, establish formal replacements or set deadlines. Confirm the programme, cohort and recognition rules with an accredited provider.
        </p>
      </section>

      {/* Filter Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[
            { id: 'all', label: 'All Crosswalks' },
            { id: 'critical', label: 'Demo: critical priority' },
            { id: 'urgent', label: 'Urgent Transition' },
            { id: 'moderate', label: 'Moderate' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setSelectedFilter(f.id)}
              style={{
                background: selectedFilter === f.id ? '#caec6b' : 'rgba(255,255,255,0.06)',
                color: selectedFilter === f.id ? '#124d43' : '#c5d8d3',
                border: selectedFilter === f.id ? 'none' : '1px solid rgba(255,255,255,0.1)',
                borderRadius: '6px',
                padding: '6px 14px',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span style={{ fontSize: '12px', color: '#a6beb9' }}>
          Showing <strong>{filteredCrosswalk.length}</strong> articulation pathways
        </span>
      </div>

      {/* Transition Matrix Table */}
      <section style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '24px', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.2)', color: '#caec6b' }}>
              <th style={{ padding: '12px' }}>NATED Subject (Report 191)</th>
              <th style={{ padding: '12px' }}>Target Occupational Qualification</th>
              <th style={{ padding: '12px' }}>Illustrative RPL match</th>
              <th style={{ padding: '12px' }}>Example Practical Labs</th>
              <th style={{ padding: '12px' }}>Workplace Logbook</th>
              <th style={{ padding: '12px' }}>Exam schedule context</th>
            </tr>
          </thead>
          <tbody>
            {filteredCrosswalk.map((row: TransitionCrosswalkMapping) => (
              <tr key={row.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                <td style={{ padding: '14px 12px' }}>
                  <div style={{ fontWeight: 800, color: '#ffffff' }}>{row.natedSubjectName}</div>
                  <span style={{ fontSize: '11px', color: '#caec6b' }}>{row.natedSubjectCode} · {row.natedLevel}</span>
                </td>

                <td style={{ padding: '14px 12px' }}>
                  <div style={{ fontWeight: 700, color: '#c5d8d3' }}>{row.targetQualificationTitle}</div>
                  <span style={{ fontSize: '11px', color: '#8aa6a0' }}>SAQA ID: {row.targetSaqaId}</span>
                </td>

                <td style={{ padding: '14px 12px' }}>
                  <span style={{
                    background: 'rgba(202,236,107,0.15)',
                    color: '#caec6b',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    fontWeight: 900
                  }}>
                    {row.rplRecognitionPercentage}% Theory
                  </span>
                </td>

                <td style={{ padding: '14px 12px' }}>
                  <div style={{ fontSize: '12px', color: '#ffffff' }}>
                    {row.missingPracticalModules.length} Modules ({row.missingPracticalModules.reduce((acc: number, mod: { hours: number }) => acc + mod.hours, 0)} hrs)
                  </div>
                  <span style={{ fontSize: '11px', color: '#a6beb9' }}>
                    {row.missingPracticalModules[0]?.title}
                  </span>
                </td>

                <td style={{ padding: '14px 12px' }}>
                  <div style={{ fontSize: '12px', color: '#ffffff' }}>
                    {row.missingWorkplaceModules.reduce((acc: number, mod: { requiredHours: number }) => acc + mod.requiredHours, 0)} Logbook Hours
                  </div>
                  <span style={{ fontSize: '11px', color: '#a6beb9' }}>
                    {row.missingWorkplaceModules[0]?.logbookMilestone}
                  </span>
                </td>

                <td style={{ padding: '14px 12px' }}>
                  <span style={{
                    background: row.urgency === 'critical' ? 'rgba(230,106,106,0.2)' : 'rgba(255,255,255,0.1)',
                    color: row.urgency === 'critical' ? '#e66a6a' : '#ffffff',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 800
                  }}>
                    {row.teachOutDeadline}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* SETA Grant Tranche Claim Integration */}
      <section style={{ background: '#0d2621', border: '1px solid rgba(202,236,107,0.3)', borderRadius: '14px', padding: '28px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#caec6b', margin: '0 0 8px 0' }}>
          MICT SETA Discretionary Grant Tranche Drawdown Crosswalk
        </h2>
        <p style={{ fontSize: '13px', color: '#c5d8d3', margin: '0 0 20px 0' }}>
          Contract: <strong>{SETA_CONTRACT_DATA.contractNumber}</strong> · SETA: <strong>{SETA_CONTRACT_DATA.setaName}</strong> · Total Grant Value: <strong>R{SETA_CONTRACT_DATA.totalGrantValue.toLocaleString()}</strong>
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          {SETA_CONTRACT_DATA.tranches.map((t, idx: number) => (
            <div key={idx} style={{
              background: 'rgba(0,0,0,0.25)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '10px',
              padding: '18px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '11px', color: '#caec6b', fontWeight: 900 }}>TRANCHE {t.trancheNumber} ({t.percentage}%)</span>
                <span style={{
                  background: t.status === 'disbursed' ? '#caec6b' : 'rgba(255,255,255,0.1)',
                  color: t.status === 'disbursed' ? '#124d43' : '#ffffff',
                  fontSize: '10px',
                  fontWeight: 900,
                  padding: '2px 6px',
                  borderRadius: '4px',
                  textTransform: 'uppercase'
                }}>
                  {t.status.replaceAll('_', ' ')}
                </span>
              </div>
              <div style={{ fontSize: '22px', fontWeight: 900, color: '#ffffff', margin: '4px 0' }}>
                R{t.amount.toLocaleString()}
              </div>
              <div style={{ fontSize: '12px', color: '#c5d8d3', fontWeight: 700, marginBottom: '6px' }}>
                {t.milestone}
              </div>
              <p style={{ fontSize: '11px', color: '#a6beb9', margin: 0, lineHeight: 1.4 }}>
                Required: {t.evidenceRequired}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <Link href="/stakeholders/technical" style={{ color: '#a6beb9', textDecoration: 'none', fontSize: '13px', fontWeight: 700 }}>
          ← Back to Technical Specifications
        </Link>
        <Link href="/stakeholders/governance" style={{
          background: '#caec6b',
          color: '#124d43',
          textDecoration: 'none',
          padding: '12px 24px',
          borderRadius: '8px',
          fontWeight: 900,
          fontSize: '13px'
        }}>
          View Governance, Limitations &amp; Risk Register →
        </Link>
      </div>
    </div>
  );
}
