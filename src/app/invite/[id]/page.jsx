/* eslint-disable no-undef */
import InvitationPageClient from '../../../components/invitation/InvitationPageClient';
import { getEventTitle } from '../../../components/invitation/utils';

export async function generateStaticParams() {
  return [{ id: 'demo' }];
}

// ──────────────────────────────────────────────
// Server-side data fetch
// ──────────────────────────────────────────────
async function getInvitation(id) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const res = await fetch(`${baseUrl}/api/invitations/${id}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// ──────────────────────────────────────────────
// Dynamic metadata for Open Graph
// ──────────────────────────────────────────────
export async function generateMetadata({ params }) {
  const { id } = await params;
  const invitation = await getInvitation(id);

  if (!invitation) {
    return { title: 'Invitation Not Found' };
  }

  const d = invitation.data;
  const title = getEventTitle(d);
  const description = `You are invited to ${title}`;

  return {
    title: `${title} — Invitation`,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      images: d.photoUrl ? [{ url: d.photoUrl }] : [],
    },
  };
}

// ──────────────────────────────────────────────
// Page component
// ──────────────────────────────────────────────
export default async function InvitePage({ params }) {
  const { id } = await params;
  const invitation = await getInvitation(id);

  return (
    <InvitationPageClient
      inviteId={id}
      serverData={invitation?.data || null}
      photoUrl={invitation?.data?.photoUrl || null}
    />
  );
}
