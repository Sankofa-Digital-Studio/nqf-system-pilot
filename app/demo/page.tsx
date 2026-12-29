'use client';
import PilotDemo from '@/components/PilotDemo';

export default function DemoPage() {
  return <PilotDemo exit={() => window.location.assign('/')} />;
}
