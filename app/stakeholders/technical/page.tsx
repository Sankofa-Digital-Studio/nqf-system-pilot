'use client';

import React from 'react';
import Link from 'next/link';

export default function TechnicalArchitecturePage() {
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
            TECHNICAL SPECIFICATIONS
          </span>
          <span style={{ color: '#a6beb9', fontSize: '13px' }}>
            Zero-Trust Tripartite Engine &amp; Cryptographic Audit Trail
          </span>
        </div>
        <h1 style={{ fontSize: '32px', fontWeight: 900, color: '#ffffff', margin: '0 0 12px 0', letterSpacing: '-0.5px' }}>
          System Architecture: Tripartite Integrity, Offline Sync &amp; Cryptographic Evidence
        </h1>
        <p style={{ fontSize: '15px', color: '#c5d8d3', lineHeight: 1.6, margin: 0, maxWidth: '960px' }}>
          Bridge5 is purpose-built for South Africa’s demanding post-school operating realities. It combines cryptographic tamper-evidence, an offline-first client sync engine for load-shed and bandwidth-constrained campuses, and an immutable tripartite verification chain.
        </p>
      </section>

      {/* 3 Core Technical Pillars */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* Pillar 1 */}
        <div style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '24px' }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>🔐</div>
          <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff', margin: '0 0 8px 0' }}>
            1. Tripartite Verification Architecture
          </h3>
          <p style={{ fontSize: '13px', color: '#a6beb9', lineHeight: 1.6, margin: '0 0 14px 0' }}>
            Occupational qualification compliance strictly requires agreement between three independent entities:
          </p>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#c5d8d3', lineHeight: 1.6 }}>
            <li><strong>Learner:</strong> Captures workplace task logs, equipment serial numbers, and self-reflection.</li>
            <li><strong>Host Employer Mentor:</strong> Signs off practical competence and hours using one-tap authenticated OTP links.</li>
            <li><strong>TVET Assessor:</strong> Moderates evidence against QCTO Form 4 criteria and applies registered assessor stamp.</li>
          </ul>
        </div>

        {/* Pillar 2 */}
        <div style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '24px' }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>⛓</div>
          <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff', margin: '0 0 8px 0' }}>
            2. SHA-256 Verifiable Audit Trail
          </h3>
          <p style={{ fontSize: '13px', color: '#a6beb9', lineHeight: 1.6, margin: '0 0 14px 0' }}>
            Every job card, diagnostic lab outcome, and mentor signature generates a SHA-256 cryptographic hash anchored to an immutable audit record:
          </p>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#c5d8d3', lineHeight: 1.6 }}>
            <li>Guarantees zero retroactive tampering with student hours or scores.</li>
            <li>Provides external QCTO and SETA auditors with one-click verification of evidence provenance.</li>
            <li>Pre-generates cryptographically stamped Portfolio of Evidence (PoE) PDF packs.</li>
          </ul>
        </div>

        {/* Pillar 3 */}
        <div style={{ background: '#0d2621', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '24px' }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>📡</div>
          <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff', margin: '0 0 8px 0' }}>
            3. Offline-First PWA Sync Engine
          </h3>
          <p style={{ fontSize: '13px', color: '#a6beb9', lineHeight: 1.6, margin: '0 0 14px 0' }}>
            Built specifically to withstand campus load-shedding and poor cellular coverage in townships and rural campuses:
          </p>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#c5d8d3', lineHeight: 1.6 }}>
            <li>Client-side persistence using IndexedDB and Service Workers.</li>
            <li>Automatic conflict resolution queue (`b5-sync-queue`) that merges records once back online.</li>
            <li>Zero data loss during unexpected device shutdowns or network drops.</li>
          </ul>
        </div>
      </section>

      {/* Technical Data Flow Architecture Diagram (Visual) */}
      <section style={{ background: '#0d2621', border: '1px solid rgba(202,236,107,0.3)', borderRadius: '14px', padding: '28px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#caec6b', margin: '0 0 16px 0' }}>
          Tripartite Data Flow &amp; Audit Pipeline
        </h2>
        <div style={{
          background: 'rgba(0,0,0,0.35)',
          borderRadius: '12px',
          padding: '24px',
          fontFamily: 'monospace',
          fontSize: '13px',
          color: '#caec6b',
          lineHeight: 1.8,
          overflowX: 'auto'
        }}>
          <div>[1. LEARNER INTERACTION]  → Practical Lab / Logbook Entry (Offline IndexedDB / LocalStorage)</div>
          <div style={{ color: '#ffffff' }}>       │  Hash: sha256(learner_id + timestamp + job_card_data)</div>
          <div>[2. AUTO-SYNC ENGINE]    → Background Sync Queue → `/api/pilot?action=sync_learner_progress`</div>
          <div style={{ color: '#ffffff' }}>       │  Verifies network status &amp; writes to Central Auditable Evidence Vault</div>
          <div>[3. MENTOR SIGN-OFF]     → Host Employer Secure Token → Digital Signature Verification</div>
          <div style={{ color: '#ffffff' }}>       │  Stamp: verified_authentic (Datatec, BCX, Dimension Data)</div>
          <div>[4. TVET LECTURER GATE]  → Formative Readiness Calculation → Pedagogical Interventions</div>
          <div style={{ color: '#ffffff' }}>       │  Calculates Formative Gate: Practical (25%) + Reasoning (25%) + Logbook (35%) + Formal (15%)</div>
          <div>[5. QCTO FORM 4 EXPORT]  → Generates Standard Annexure Curriculum Map + SETA Tranche Dossier</div>
        </div>
      </section>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <Link href="/stakeholders/sankofa-progress" style={{ color: '#a6beb9', textDecoration: 'none', fontSize: '13px', fontWeight: 700 }}>
          ← Back to Studio Runway &amp; Progress
        </Link>
        <Link href="/stakeholders/matrices" style={{
          background: '#caec6b',
          color: '#124d43',
          textDecoration: 'none',
          padding: '12px 24px',
          borderRadius: '8px',
          fontWeight: 900,
          fontSize: '13px'
        }}>
          View QCTO Form 4 &amp; NATED Transition Matrices →
        </Link>
      </div>
    </div>
  );
}
