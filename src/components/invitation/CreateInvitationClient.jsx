'use client';

import dynamic from 'next/dynamic';

const InvitationForm = dynamic(
  () => import('./InvitationForm'),
  { ssr: false }
);

export default function CreateInvitationClient() {
  return <InvitationForm />;
}

