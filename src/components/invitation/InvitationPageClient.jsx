'use client';

import dynamic from 'next/dynamic';

const InvitationPage = dynamic(
  () => import('./InvitationPage'),
  {
    ssr: false,
    loading: () => (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: '#1a1510', color: '#C5A059',
        fontFamily: 'Cinzel, serif', fontSize: '12px', letterSpacing: '0.3em',
      }}>
        Loading your invitation...
      </div>
    ),
  }
);

export default function InvitationPageClient({ inviteId, serverData, photoUrl }) {
  return (
    <InvitationPage
      inviteId={inviteId}
      serverData={serverData}
      photoUrl={photoUrl}
    />
  );
}

