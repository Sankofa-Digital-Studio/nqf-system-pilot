'use client';

import React from 'react';
import Link from 'next/link';

interface FunderProfile {
  id: string;
  name: string;
  acronym: string;
  agencyType: string;
  programs: {
    title: string;
    value: string;
    type: 'Grant (Non-Repayable)' | 'Concessional Debt' | 'Equity / SAFE' | 'Blend';
    trlRange: string;
  }[];
  eligibilityScore: number; // 0-100
  status: 'High Eligibility' | 'Targeted Call' | 'In Preparation';
  description: string;
  keyCriteria: string[];
  requiredDocuments: string[];
  applicationProcess: string[];
  submissionWindow: string;
}

const FUNDERS: FunderProfile[] = [
  {
    id: 'tia',
    name: 'Technology Innovation Agency',
    acronym: 'TIA',
    agencyType: 'Department of Science, Technology and Innovation (DSI)',
    programs: [
      {
        title: 'TIA Seed Fund Programme',
        value: 'Up to R650,000',
        type: 'Grant (Non-Repayable)',
        trlRange: 'TRL 3 to TRL 6'
      },
      {
        title: 'Technology Development Fund (TDF)',
        value: 'R1,000,000 to R5,000,000',
        type: 'Grant (Non-Repayable)',
        trlRange: 'TRL 5 to TRL 8'
      }
    ],
    eligibilityScore: 92,
    status: 'High Eligibility',
    description: 'South Africa’s premier public entity tasked with bridging the innovation chasm between technology development and commercial market adoption. Focuses on tech-enabled EdTech, digital systems, and intellectual property development.',
    keyCriteria: [
      'South African registered legal entity with primary operations in South Africa.',
      'Majority black-owned (B-BBEE Level 1 or 2) technology innovation venture.',
      'Clear technological novelty with demonstrable defensible IP.',
      'Technology Readiness Level (TRL) 4+ prototype ready for pilot field validation.',
      'Verifiable socio-economic impact addressing youth unemployment and TVET skills alignment.'
    ],
    requiredDocuments: [
      'Valid Tax Clearance Compliance Pin from SARS.',
      'CIPC Company Registration Documents (CoR 14.3).',
      'B-BBEE Sworn Affidavit or Accredited Certificate (Level 1).',
      'Certified ID copies of all founding directors.',
      'Technical Architecture Dossier & Prototype Demonstration Video.',
      'Letters of Support / Endorsement from TVET College Pilot partners.'
    ],
    applicationProcess: [
      'Step 1: Application submission via an accredited TIA Seed Fund Conduit (e.g. Regional University Technology Transfer Office or Incubation Hub).',
      'Step 2: Technical and commercial merit screening by TIA appointed technical panel.',
      'Step 3: Formal Pitch to TIA Investment Assessment Committee.',
      'Step 4: Due diligence audit and contracting milestones schedule sign-off.',
      'Step 5: Tranche disbursement against agreed developmental milestones.'
    ],
    submissionWindow: 'Annual Call Windows (March / August) & Rolling Conduit Applications.'
  },
  {
    id: 'seda',
    name: 'Small Enterprise Development Agency',
    acronym: 'SEDA',
    agencyType: 'Department of Small Business Development (DSBD)',
    programs: [
      {
        title: 'Technology Transfer Fund (TTF)',
        value: 'Up to R800,000',
        type: 'Grant (Non-Repayable)',
        trlRange: 'Commercial Deployment'
      },
      {
        title: 'Seda Incubation & Technology Programme',
        value: 'Subsidized Advisory & Infrastructure',
        type: 'Grant (Non-Repayable)',
        trlRange: 'Growth Stage'
      }
    ],
    eligibilityScore: 88,
    status: 'High Eligibility',
    description: 'Dedicated to enterprise development, technology transfer, and business scaling for micro and small enterprises across South Africa. TTF grants are specifically intended for acquiring software development tools and IP.',
    keyCriteria: [
      '100% South African owned micro or small enterprise.',
      'Trading history or verified working MVP with commercial market traction.',
      'Direct contribution to local job creation and digital skills transfer.',
      'Full compliance with statutory requirements (SARS, CIPC, COIDA).'
    ],
    requiredDocuments: [
      'CIPC Registration and Shareholding Register.',
      'Valid SARS Tax Compliance Status PIN.',
      '3-Year Financial Projections & Cash Flow Statement.',
      'Quotations for Technology Infrastructure / Cloud Architecture Transfer.',
      'Business Plan highlighting TVET college customer pipeline.'
    ],
    applicationProcess: [
      'Step 1: Diagnostic business review session at local Seda Branch / Technology Incubator.',
      'Step 2: Formal application submission to Seda Technology Programme (STP).',
      'Step 3: Verification of enterprise status and technology quotation audits.',
      'Step 4: Approval by National TTF Committee and tripartite vendor payment mandate.'
    ],
    submissionWindow: 'Continuous rolling application window across municipal Seda branches.'
  },
  {
    id: 'sefa',
    name: 'Small Enterprise Finance Agency',
    acronym: 'SEFA',
    agencyType: 'Development Finance Institution (under DSBD / IDC)',
    programs: [
      {
        title: 'Youth Challenge Fund (YCF)',
        value: 'R150,000 to R1,500,000',
        type: 'Blend',
        trlRange: 'Commercial Pilot'
      },
      {
        title: 'Direct Lending Facility',
        value: 'Up to R5,000,000',
        type: 'Concessional Debt',
        trlRange: 'Commercial Scale'
      }
    ],
    eligibilityScore: 85,
    status: 'High Eligibility',
    description: 'Provides direct debt and concessional blended finance to youth-owned and early-stage small businesses, featuring subsidized prime-minus interest rates and initial repayment holidays.',
    keyCriteria: [
      'Majority youth ownership (aged 18 to 35 years) with active executive management.',
      'Demonstrated commercial viability and contract pipeline with institutional customers.',
      'Commitment to creating sustainable employment for historically disadvantaged youth.'
    ],
    requiredDocuments: [
      'Comprehensive Business Plan with detailed financial model.',
      'CIPC CoR 14.3 & Memorandum of Incorporation.',
      '6 Months Bank Statements of the operating entity.',
      'Valid Tax Clearance Pin & Proof of Physical Business Address.'
    ],
    applicationProcess: [
      'Step 1: Online pre-screening assessment on the Sefa portal.',
      'Step 2: Submission of comprehensive business dossier and pilot contracts.',
      'Step 3: Credit scoring and field appraisal by Sefa investment officer.',
      'Step 4: Approval by Credit Committee and term sheet execution.'
    ],
    submissionWindow: 'Open year-round on Sefa digital portal.'
  },
  {
    id: 'nef',
    name: 'National Empowerment Fund',
    acronym: 'NEF',
    agencyType: 'Broad-Based Black Economic Empowerment (B-BBEE) DFI',
    programs: [
      {
        title: 'iMbewu Entrepreneurship Fund',
        value: 'R500,000 to R3,000,000',
        type: 'Concessional Debt',
        trlRange: 'Commercial Pilot to Scaling'
      },
      {
        title: 'Women Empowerment Fund',
        value: 'Up to R10,000,000',
        type: 'Blend',
        trlRange: 'Commercial Rollout'
      }
    ],
    eligibilityScore: 80,
    status: 'Targeted Call',
    description: 'Established under the National Empowerment Fund Act (Act 105 of 1998) to promote and facilitate black economic participation through debt, equity, and quasi-equity funding.',
    keyCriteria: [
      'Minimum 51% black ownership and effective management control.',
      'Commercially sustainable business case in high-growth digital sectors.',
      'Demonstrated operational capacity to deliver on customer contracts.'
    ],
    requiredDocuments: [
      'Audited financial statements or verified management accounts.',
      'Detailed 5-Year Financial Model and Sensitivity Analysis.',
      'Customer Contracts or Letters of Intent (LOIs) from TVET colleges.',
      'Full statutory compliance pack (SARS, CIPC, B-BBEE).'
    ],
    applicationProcess: [
      'Step 1: Initial enquiry and pre-application assessment.',
      'Step 2: Formal submission to NEF Deal Origination desk.',
      'Step 3: Comprehensive commercial, legal, and ESG due diligence.',
      'Step 4: Presentation to NEF Executive Investment Committee (EIC).'
    ],
    submissionWindow: 'Rolling window throughout the financial year.'
  },
  {
    id: 'mict-seta',
    name: 'Media, Information and Communication Technologies SETA',
    acronym: 'MICT SETA',
    agencyType: 'Sector Education and Training Authority (DHET)',
    programs: [
      {
        title: 'Discretionary Grant: 4IR Skills Development Tooling',
        value: 'R1,200,000 to R3,500,000',
        type: 'Grant (Non-Repayable)',
        trlRange: 'Institutional TVET Rollout'
      },
      {
        title: 'Special Projects Window: Digital Workplace Logbooks',
        value: 'Direct Project Allocation',
        type: 'Grant (Non-Repayable)',
        trlRange: 'Full Scale'
      }
    ],
    eligibilityScore: 95,
    status: 'High Eligibility',
    description: 'The statutory custodian of IT and telecommunications skills in South Africa. MICT SETA dispatches hundreds of millions annually in Discretionary Grants to modernize TVET delivery and support youth apprenticeships.',
    keyCriteria: [
      'Partnership with an accredited public TVET College or SDP delivering SAQA 48573 / 101408.',
      'Alignment with MICT SETA Sector Skills Plan (SSP) digital transformation mandates.',
      'Direct provision of workplace tracking and tripartite host employer logbook compliance.'
    ],
    requiredDocuments: [
      'Joint TVET College - SDP partnership agreement or MOU.',
      'Detailed project proposal with curriculum milestone mapping.',
      'SETA Workplace Skills Plan (WSP) / Annual Training Report (ATR) alignment.',
      'Standard SETA Discretionary Grant Application Pack.'
    ],
    applicationProcess: [
      'Step 1: Submission during the official MICT SETA Discretionary Grant Window (typically Q3 / Q4).',
      'Step 2: Verification of alignment with scarce and critical IT skills list.',
      'Step 3: Approval by MICT SETA Accounting Authority / Board.',
      'Step 4: Tripartite contracting between SETA, TVET College, and Technology Partner.'
    ],
    submissionWindow: 'Annual Discretionary Grant Window (announced via Government Gazette).'
  }
];

export default function FundingDossiersPage() {
  const [selectedFunderId, setSelectedFunderId] = React.useState<string>('tia');
  const selectedFunder = FUNDERS.find(f => f.id === selectedFunderId) || FUNDERS[0];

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
            PUBLIC SECTOR &amp; DFI INTELLIGENCE
          </span>
          <span style={{ color: '#a6beb9', fontSize: '13px' }}>
            South African Development Funding Ecosystem
          </span>
        </div>
        <h1 style={{ fontSize: '32px', fontWeight: 900, color: '#ffffff', margin: '0 0 12px 0', letterSpacing: '-0.5px' }}>
          South African Development Funding Dossiers: TIA, SEDA, SEFA &amp; SETA Opportunities
        </h1>
        <p style={{ fontSize: '15px', color: '#c5d8d3', lineHeight: 1.6, margin: 0, maxWidth: '960px' }}>
          South Africa has substantial non-dilutive grant and concessional development capital earmarked for technology innovation, digital skills infrastructure, and youth economic transformation. Below is the audited eligibility dossier, processes, and criteria for each priority public funding group.
        </p>
      </section>

      {/* Overview Cards of Priority Funders */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        {FUNDERS.map(f => {
          const isSelected = f.id === selectedFunderId;
          return (
            <div
              key={f.id}
              onClick={() => setSelectedFunderId(f.id)}
              style={{
                background: isSelected ? 'rgba(202,236,107,0.12)' : '#0d2621',
                border: isSelected ? '2px solid #caec6b' : '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                padding: '20px',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff' }}>{f.acronym}</span>
                <span style={{
                  fontSize: '11px',
                  fontWeight: 900,
                  color: isSelected ? '#124d43' : '#caec6b',
                  background: isSelected ? '#caec6b' : 'rgba(202,236,107,0.15)',
                  padding: '2px 6px',
                  borderRadius: '4px'
                }}>
                  {f.eligibilityScore}% Fit
                </span>
              </div>
              <div style={{ fontSize: '12px', color: '#a6beb9', lineHeight: 1.4, marginBottom: '10px' }}>
                {f.name}
              </div>
              <div style={{ fontSize: '11px', color: '#ffffff', fontWeight: 700 }}>
                {f.programs[0]?.value}
              </div>
            </div>
          );
        })}
      </section>

      {/* Selected Funder Detailed Dossier Panel */}
      <section style={{
        background: '#0d2621',
        border: '1px solid rgba(202, 236, 107, 0.3)',
        borderRadius: '16px',
        padding: '32px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <span style={{ background: '#caec6b', color: '#124d43', fontSize: '12px', fontWeight: 900, padding: '3px 8px', borderRadius: '4px' }}>
                {selectedFunder.acronym}
              </span>
              <span style={{ fontSize: '13px', color: '#a6beb9' }}>{selectedFunder.agencyType}</span>
            </div>
            <h2 style={{ fontSize: '26px', fontWeight: 900, color: '#ffffff', margin: 0 }}>
              {selectedFunder.name}
            </h2>
            <p style={{ margin: '8px 0 0 0', fontSize: '14px', color: '#c5d8d3', maxWidth: '800px', lineHeight: 1.5 }}>
              {selectedFunder.description}
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '11px', color: '#a6beb9', textTransform: 'uppercase', fontWeight: 800 }}>
              Sankofa Eligibility Score
            </span>
            <div style={{ fontSize: '38px', fontWeight: 900, color: '#caec6b', lineHeight: 1 }}>
              {selectedFunder.eligibilityScore}%
            </div>
            <span style={{ fontSize: '11px', color: '#ffffff', fontWeight: 700 }}>
              {selectedFunder.status}
            </span>
          </div>
        </div>

        {/* Available Funding Programs */}
        <div style={{ marginTop: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#caec6b', textTransform: 'uppercase', marginBottom: '12px' }}>
            Target Funding Programs &amp; Grant Values
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            {selectedFunder.programs.map((p, i) => (
              <div key={i} style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '18px' }}>
                <span style={{ background: 'rgba(255,255,255,0.1)', color: '#ffffff', fontSize: '10px', fontWeight: 800, padding: '2px 6px', borderRadius: '4px' }}>
                  {p.type}
                </span>
                <h4 style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff', margin: '8px 0 4px 0' }}>
                  {p.title}
                </h4>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#caec6b', margin: '4px 0' }}>
                  {p.value}
                </div>
                <span style={{ fontSize: '11px', color: '#a6beb9' }}>Target Readiness: {p.trlRange}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Two-Column Criteria & Requirements */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px', marginTop: '28px' }}>
          {/* Key Eligibility Criteria */}
          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '22px' }}>
            <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff', margin: '0 0 12px 0' }}>
              ✓ Mandatory Eligibility Criteria
            </h4>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#c5d8d3', lineHeight: 1.6 }}>
              {selectedFunder.keyCriteria.map((c, i) => (
                <li key={i} style={{ marginBottom: '6px' }}>{c}</li>
              ))}
            </ul>
          </div>

          {/* Required Verification Documents */}
          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '22px' }}>
            <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff', margin: '0 0 12px 0' }}>
              📋 Required Compliance Documentation Pack
            </h4>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#c5d8d3', lineHeight: 1.6 }}>
              {selectedFunder.requiredDocuments.map((d, i) => (
                <li key={i} style={{ marginBottom: '6px' }}>{d}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Step-by-Step Application Process */}
        <div style={{ marginTop: '28px', background: 'rgba(0,0,0,0.25)', borderRadius: '12px', padding: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
            <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#caec6b', margin: 0, textTransform: 'uppercase' }}>
              Application Roadmap &amp; Decision Protocol
            </h4>
            <span style={{ fontSize: '12px', color: '#a6beb9' }}>
              Window: <strong>{selectedFunder.submissionWindow}</strong>
            </span>
          </div>
          <ol style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#c5d8d3', lineHeight: 1.7 }}>
            {selectedFunder.applicationProcess.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>

        {/* Navigation Actions */}
        <div style={{ marginTop: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <Link href="/stakeholders/investment" style={{ color: '#a6beb9', textDecoration: 'none', fontSize: '13px', fontWeight: 700 }}>
            ← Back to Investment Scaffolding
          </Link>
          <Link href="/stakeholders/sankofa-progress" style={{
            background: '#caec6b',
            color: '#124d43',
            textDecoration: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            fontWeight: 900,
            fontSize: '13px'
          }}>
            View Sankofa Digital Studio Runway &amp; Progress Dashboard →
          </Link>
        </div>
      </section>
    </div>
  );
}
