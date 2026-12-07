import { Appointment } from '../types';

/**
 * Returns local today's date string in YYYY-MM-DD format
 */
export function getTodayDateString(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Formats a given YYYY-MM-DD and HH:MM string to local JavaScript Date safely
 */
export function getAppointmentDates(appointment: Appointment, durationMinutes: number = 30) {
  const safeDate = sanitizeDate(appointment.date) || getTodayDateString();
  const safeTime = sanitizeTime(appointment.time) || '08:00';
  const [year, month, day] = safeDate.split('-').map(Number);
  const [hours, minutes] = safeTime.split(':').map(Number);

  const start = new Date(year, month - 1, day, hours, minutes);
  const safeDuration = Number.isFinite(durationMinutes) && durationMinutes > 0 ? durationMinutes : 30;
  const end = new Date(start.getTime() + safeDuration * 60 * 1000);

  return { start, end };
}

/**
 * Helper to get ISO 8601 string in basic format (YYYYMMDDTHHmmssZ) in UTC
 */
function toUTCBasicISO(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

/**
 * Formats reminder minutes into a human-readable Portuguese label
 */
export function formatReminderLabel(minutes: number): string {
  if (!minutes || minutes <= 0) return 'Desativado';
  if (minutes >= 1440 && minutes % 1440 === 0) {
    const days = minutes / 1440;
    return days === 1 ? '1 dia antes (24h)' : `${days} dias antes`;
  }
  if (minutes >= 60 && minutes % 60 === 0) {
    const hours = minutes / 60;
    return hours === 1 ? '1 hora antes' : `${hours} horas antes`;
  }
  return `${minutes} minutos antes`;
}

/**
 * Returns the active deduplicated reminder values (in minutes) configured for an appointment.
 * Defaults to 1440 (1 day before) and 30 (30 minutes before) when unspecified.
 */
export function getConfiguredReminders(appointment: Appointment): number[] {
  const r1 = appointment.reminder1Minutes !== undefined ? appointment.reminder1Minutes : 1440;
  const r2 = appointment.reminder2Minutes !== undefined ? appointment.reminder2Minutes : 30;

  return Array.from(new Set([r1, r2])).filter(
    (m) => typeof m === 'number' && Number.isFinite(m) && m > 0 && m <= 10080
  );
}

/**
 * Generates an event template URL for Google Calendar.
 * Note: Google Calendar's public action=TEMPLATE URL does not support custom reminder
 * parameters natively (it uses the user's default calendar notification, typically 30 min).
 * We include a clear reminder note in `details` so the patient can add the extra alert if desired.
 */
export function generateGoogleCalendarLink(appointment: Appointment, durationMinutes: number = 30): string {
  const baseUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE';
  const { start, end } = getAppointmentDates(appointment, durationMinutes);

  const datesStr = `${toUTCBasicISO(start)}/${toUTCBasicISO(end)}`;
  const title = `${appointment.title} - ${appointment.patientName}`;

  const detailLines: string[] = [];
  if (appointment.establishment) {
    detailLines.push(`Estabelecimento: ${appointment.establishment}`);
  }
  if (appointment.location) {
    detailLines.push(`Local: ${appointment.location}`);
  }
  if (appointment.notes) {
    detailLines.push(`Orientações administrativas: ${appointment.notes}`);
  }

  const reminders = getConfiguredReminders(appointment);
  if (reminders.length > 0) {
    const labels = reminders.map((m) => formatReminderLabel(m)).join(' e ');
    detailLines.push(
      `Alertas recomendados: ${labels}. Caso apareça apenas 1 notificação padrão no Google Agenda, toque em "Adicionar notificação" para incluir o outro lembrete.`
    );
  }

  detailLines.push('Lembrete gerado pelo protótipo Retorno UBS (PET-Saúde Digital UFRR).');

  const params = new URLSearchParams({
    text: title,
    dates: datesStr,
    details: detailLines.join('\n\n'),
    location: appointment.location || '',
    sf: 'true',
    output: 'xml',
  });

  return `${baseUrl}&${params.toString()}`;
}

/**
 * Escapes text fields for RFC 5545 iCalendar (.ics) safety
 */
function escapeICSText(value: string): string {
  return (value || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/**
 * Generates standard text content for a universal iCalendar (.ics) file
 * with separate RFC 5545 VALARM blocks for each configured reminder (default: 24h and 30m).
 */
export function generateICSEventContent(appointment: Appointment, durationMinutes: number = 30): string {
  const { start, end } = getAppointmentDates(appointment, durationMinutes);

  const uniqueId = `uid-${appointment.id || Date.now()}@retornointeligente.ubs`;
  const stamp = toUTCBasicISO(new Date());
  const startStr = toUTCBasicISO(start);
  const endStr = toUTCBasicISO(end);

  const summary = escapeICSText(`${appointment.title} - ${appointment.patientName}`);
  const descParts: string[] = [];
  if (appointment.establishment) {
    descParts.push(`Estabelecimento: ${appointment.establishment}`);
  }
  if (appointment.notes) {
    descParts.push(`Orientações administrativas: ${appointment.notes}`);
  }
  descParts.push('Lembrete gerado pelo protótipo Retorno UBS (PET-Saúde Digital UFRR).');
  const cleanDescription = escapeICSText(descParts.join('\n\n'));
  const location = escapeICSText(appointment.location || '');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Retorno UBS Prototipo//PET-Saude Digital UFRR//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uniqueId}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${startStr}`,
    `DTEND:${endStr}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${cleanDescription}`,
    `LOCATION:${location}`,
    'SEQUENCE:0',
    'STATUS:CONFIRMED',
    'TRANSP:OPAQUE',
  ];

  // Emit separate RFC 5545 VALARM blocks so both alerts (e.g. 24h and 30min) coexist independently
  const uniqueReminders = getConfiguredReminders(appointment);

  for (const mins of uniqueReminders) {
    lines.push(
      'BEGIN:VALARM',
      `TRIGGER:-PT${Math.round(mins)}M`,
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeICSText(`Lembrete (${formatReminderLabel(mins)}): ${appointment.title}`)}`,
      'END:VALARM'
    );
  }

  lines.push('END:VEVENT', 'END:VCALENDAR');
  return lines.join('\r\n');
}

/**
 * Sanitizes text to prevent injection of malicious characters, tags or excessive payloads
 */
export function sanitizeString(str: unknown, maxLength: number = 250): string {
  if (typeof str !== 'string') return '';
  return str
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Validates that dateStr is a real calendar date (YYYY-MM-DD), accounting for leap years and month lengths
 */
export function sanitizeDate(dateStr: unknown): string {
  if (typeof dateStr !== 'string') return '';
  const trimmed = dateStr.trim();
  const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return '';

  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const day = parseInt(match[3], 10);

  if (year < 2000 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return '';
  }

  const d = new Date(year, month - 1, day);
  if (
    d.getFullYear() !== year ||
    d.getMonth() !== month - 1 ||
    d.getDate() !== day
  ) {
    return '';
  }

  return trimmed;
}

/**
 * Validates time format HH:MM (24h)
 */
export function sanitizeTime(timeStr: unknown): string {
  if (typeof timeStr !== 'string') return '';
  const match = timeStr.trim().match(/^([01]\d|2[0-3]):[0-5]\d$/);
  return match ? match[0] : '';
}

const SENSITIVE_CLINICAL_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\bcid[\s:-]*[a-z]?\d{0,3}\b/i, label: 'código CID' },
  { pattern: /\bprontuari[oa]s?\b/i, label: 'número de prontuário' },
  { pattern: /\bdiagnostic[oa]s?\b/i, label: 'diagnóstico' },
  { pattern: /\bpatologia\b/i, label: 'patologia' },
  { pattern: /\bpre[-\s]?natal\b/i, label: 'pré-natal' },
  { pattern: /\bgestante\b|\bgestacao\b|\bgravidez\b/i, label: 'gestação' },
  { pattern: /\bcirurgi[ao]s?\b|\bcirurgic[oa]\b|\bpos[-\s]?operatorio\b/i, label: 'informação cirúrgica' },
  { pattern: /\bpos[-\s]?exame\b|\bsorologia\b|\bbiopsia\b/i, label: 'exame clínico' },
  { pattern: /\bhiv\b|\baids\b|\bsifilis\b|\btuberculose\b|\bhanseniase\b|\bhepatite\b/i, label: 'condição clínica sensível' },
  { pattern: /\bcancer\b|\btumor\b|\boncologi[ao]\b/i, label: 'informação oncológica' },
  { pattern: /\bpsiquiatri[ao]\b|\bdepressao\b|\bansiedade\b|\besquizofrenia\b/i, label: 'saúde mental' },
  { pattern: /\bdiabetes\b|\bhipertensao\b/i, label: 'condição crônica' },
  { pattern: /\bmedicacao\b|\bmedicamentos?\b|\bfarmacologic[ao]\b|\breceita controlada\b/i, label: 'medicação' },
];

/**
 * Detects sensitive clinical terms to prevent accidental exposure in QR codes and shared links
 */
export function findSensitiveClinicalTerms(text: string): string[] {
  if (!text) return [];
  const normalized = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  const matches: string[] = [];
  for (const item of SENSITIVE_CLINICAL_PATTERNS) {
    if (item.pattern.test(normalized)) {
      matches.push(item.label);
    }
  }
  return Array.from(new Set(matches));
}

/**
 * Encodes appointment object into a compressed URL parameter string
 */
export function encodeAppointmentData(appointment: Appointment): string {
  try {
    const minObject: Record<string, string | number> = {
      i: sanitizeString(appointment.id, 64),
      n: sanitizeString(appointment.patientName, 80),
      t: sanitizeString(appointment.title, 120),
      d: sanitizeDate(appointment.date),
      h: sanitizeTime(appointment.time),
      l: sanitizeString(appointment.location, 200),
      o: sanitizeString(appointment.notes, 350),
    };
    if (appointment.establishment) {
      minObject.e = sanitizeString(appointment.establishment, 120);
    }
    if (typeof appointment.reminder1Minutes === 'number') {
      minObject.r1 = Math.max(0, Math.min(10080, Math.round(appointment.reminder1Minutes)));
    }
    if (typeof appointment.reminder2Minutes === 'number') {
      minObject.r2 = Math.max(0, Math.min(10080, Math.round(appointment.reminder2Minutes)));
    }

    const jsonStr = JSON.stringify(minObject);
    const utf8Bytes = new TextEncoder().encode(jsonStr);
    let binary = '';
    const len = utf8Bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(utf8Bytes[i]);
    }
    return btoa(binary)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  } catch (e) {
    console.error('Error encoding appointment', e);
    return '';
  }
}

/**
 * Decodes compressed url parameters into Appointment object with strict sanitization and schema verification
 */
export function decodeAppointmentData(encoded: string): Appointment | null {
  try {
    if (!encoded || typeof encoded !== 'string' || encoded.length > 4096) {
      return null;
    }
    if (!/^[A-Za-z0-9_-]+$/.test(encoded)) {
      return null;
    }
    let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const binary = atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const jsonStr = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(jsonStr);

    if (!parsed || typeof parsed !== 'object') {
      return null;
    }

    const patientName = sanitizeString(parsed.n, 80);
    const title = sanitizeString(parsed.t, 120);
    const date = sanitizeDate(parsed.d);
    const time = sanitizeTime(parsed.h);

    if (!patientName || !date || !time) {
      return null;
    }

    const r1 = typeof parsed.r1 === 'number' && Number.isFinite(parsed.r1) ? Math.max(0, Math.min(10080, parsed.r1)) : undefined;
    const r2 = typeof parsed.r2 === 'number' && Number.isFinite(parsed.r2) ? Math.max(0, Math.min(10080, parsed.r2)) : undefined;

    return {
      id: sanitizeString(parsed.i, 64) || String(Date.now()),
      patientName,
      title: title || 'Atendimento na UBS',
      date,
      time,
      location: sanitizeString(parsed.l, 200),
      establishment: sanitizeString(parsed.e, 120) || undefined,
      notes: sanitizeString(parsed.o, 350),
      reminder1Minutes: r1,
      reminder2Minutes: r2,
      createdAt: Date.now(),
    };
  } catch (e) {
    console.warn('Invalid or corrupted appointment payload in URL:', e);
    return null;
  }
}
