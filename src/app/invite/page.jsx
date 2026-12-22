'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import InvitationPageClient from '../../components/invitation/InvitationPageClient';

function InviteQueryInner() {
  const params = useSearchParams();
  const id = params.get('id') || 'demo';

  return (
    <InvitationPageClient
      inviteId={id}
      serverData={null}
      photoUrl={null}
    />
  );
}

export default function InviteQueryPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#1a1510',
            color: '#C5A059',
            fontFamily: 'Cinzel, serif',
            fontSize: '12px',
            letterSpacing: '0.3em',
          }}
        >
          Loading your invitation...
        </div>
      }
    >
      <InviteQueryInner />
    </Suspense>
  );
}
