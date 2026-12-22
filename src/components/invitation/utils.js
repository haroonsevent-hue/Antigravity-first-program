import { getEventConfig } from './theme';

/**
 * Invitation Utilities
 * ────────────────────
 * ID generation, .ics calendar builder, validation, and formatting helpers.
 */

export function generateId(length = 8) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  const arr = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < length; i++) arr[i] = Math.floor(Math.random() * 256);
  }
  for (let i = 0; i < length; i++) {
    id += chars[arr[i] % chars.length];
  }
  return id;
}

export function getEventTitle(data) {
  if (!data) return 'Digital Invitation';
  const cfg = getEventConfig(data.eventType);
  if (cfg.isCouple) {
    const first = data.groomName?.trim() || 'Partner 1';
    const second = data.brideName?.trim() || 'Partner 2';
    return `${first} & ${second}'s ${cfg.label}`;
  }
  const honoree = data.groomName?.trim() || 'Celebration';
  const milestone = data.milestone?.trim() ? ` (${data.milestone.trim()})` : '';
  return `${honoree}'s ${cfg.label}${milestone}`;
}

export function buildICS({ title, description, location, startDate, endDate }) {
  const fmt = (d) => {
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return '';
    return dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  };

  const start = new Date(startDate);
  const end =
    endDate ||
    new Date((Number.isNaN(start.getTime()) ? Date.now() : start.getTime()) + 3 * 60 * 60 * 1000);

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HaroonsWeddings//InviteGen//EN',
    'BEGIN:VEVENT',
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description || ''}`,
    `LOCATION:${location || ''}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadFile(content, filename, mimeType = 'text/calendar') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function validateInvitation(data) {
  const errors = {};
  const cfg = getEventConfig(data.eventType);

  if (!data.eventType) errors.eventType = 'Please select an event type';
  if (!data.groomName?.trim()) {
    errors.groomName = cfg.isCouple
      ? 'Please enter the first name'
      : 'Please enter the birthday star / honoree name';
  }
  if (cfg.isCouple && !data.brideName?.trim()) {
    errors.brideName = 'Please enter the second name';
  }
  if (!data.eventDate) errors.eventDate = 'Please select a date';
  if (!data.eventTime) errors.eventTime = 'Please select a time';
  if (!data.venueName?.trim()) errors.venueName = 'Please enter a venue name';
  if (!data.venueAddress?.trim()) errors.venueAddress = 'Please enter an address';

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatDate(dateStr) {
  if (!dateStr) {
    return { day: '--', month: 'Month', year: '----', weekday: '' };
  }
  // Parse YYYY-MM-DD in local time to prevent UTC timezone day-shift
  const parts = String(dateStr).split('-').map(Number);
  const d =
    parts.length === 3 && !parts.some(Number.isNaN)
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : new Date(dateStr);

  if (Number.isNaN(d.getTime())) {
    return { day: '--', month: 'Month', year: '----', weekday: '' };
  }
  return {
    day: d.getDate(),
    month: d.toLocaleString('en-US', { month: 'long' }),
    year: d.getFullYear(),
    weekday: d.toLocaleString('en-US', { weekday: 'long' }),
  };
}

export function formatTime(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${m.toString().padStart(2, '0')} ${ampm}`;
}

export function getCountdown(eventDate, eventTime) {
  if (!eventDate) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: false };
  }
  const target = new Date(`${eventDate}T${eventTime || '00:00'}`);
  if (Number.isNaN(target.getTime())) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: false };
  }
  const now = new Date();
  const diff = target - now;

  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    passed: false,
  };
}

export function getMapEmbedUrl(address) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}

export function getDirectionsUrl(address) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}

export function getWhatsAppShareUrl(text, url) {
  return `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`;
}

export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    return true;
  }
}
