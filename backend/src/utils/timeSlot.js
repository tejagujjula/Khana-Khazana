/**
 * Canonical time slot storage: 24-hour "HH:mm" or range "HH:mm-HH:mm" (ASCII hyphen).
 * Accepts common legacy inputs (12-hour, en dash) and normalizes for queries + writes.
 */

function pad2(n) {
  return String(n).padStart(2, "0");
}

/**
 * Normalize one time segment to "HH:mm" (24-hour).
 * @param {string} raw
 * @returns {{ ok: true, value: string } | { ok: false, message: string }}
 */
export function normalizeSingleTimeTo24Hour(raw) {
  const s = String(raw).trim().replace(/\s+/g, " ");
  if (!s) {
    return { ok: false, message: "Time slot segment cannot be empty." };
  }

  // 24-hour HH:mm or HH:mm:ss
  let m = /^([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/.exec(s);
  if (m) {
    const h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    return { ok: true, value: `${pad2(h)}:${pad2(min)}` };
  }

  // 12-hour: 7PM, 7:30pm, 12:00 AM (compact: no spaces)
  const compact = s.replace(/\s+/g, "");
  m = /^(\d{1,2})(?::([0-5]\d))?(am|pm)$/i.exec(compact);
  if (m) {
    let h = parseInt(m[1], 10);
    const min = m[2] ? parseInt(m[2], 10) : 0;
    const ap = m[3].toLowerCase();
    if (h < 1 || h > 12) {
      return { ok: false, message: `Invalid 12-hour time: ${raw}` };
    }
    if (min < 0 || min > 59) {
      return { ok: false, message: `Invalid minutes in: ${raw}` };
    }
    if (ap === "pm" && h !== 12) h += 12;
    if (ap === "am" && h === 12) h = 0;
    return { ok: true, value: `${pad2(h)}:${pad2(min)}` };
  }

  return {
    ok: false,
    message:
      'Use 24-hour times like "19:00" or 12-hour like "7:00 PM", optionally as a range.',
  };
}

/**
 * Normalize full timeSlot string (single time or range) to 24-hour canonical form.
 * @param {string} input
 * @returns {{ ok: true, value: string } | { ok: false, message: string }}
 */
export function normalizeTimeSlotTo24Hour(input) {
  const trimmed = String(input ?? "").trim();
  if (!trimmed) {
    return { ok: false, message: "Please choose a time slot." };
  }

  /** Split "HH:mm-HH:mm" or "7PM-9PM" into at most two segments (middle separator only). */
  const rangeMatch = trimmed.match(
    /^(.+?)\s*[-–—]\s*(.+)$/
  );
  const parts = rangeMatch
    ? [rangeMatch[1].trim(), rangeMatch[2].trim()]
    : [trimmed];

  if (!parts[0]) {
    return { ok: false, message: "Please choose a time slot." };
  }
  if (parts.length === 2 && (!parts[0] || !parts[1])) {
    return {
      ok: false,
      message: 'Use one time (e.g. "19:00") or a range (e.g. "19:00-21:00").',
    };
  }

  const a = normalizeSingleTimeTo24Hour(parts[0]);
  if (!a.ok) return a;
  if (parts.length === 1) {
    return { ok: true, value: a.value };
  }

  const b = normalizeSingleTimeTo24Hour(parts[1]);
  if (!b.ok) return b;
  return { ok: true, value: `${a.value}-${b.value}` };
}

/**
 * Flexible input -> "HH:mm" or null (single time only).
 * @param {string} timeInput
 */
export function convertTo24Hour(timeInput) {
  const r = normalizeSingleTimeTo24Hour(timeInput);
  return r.ok ? r.value : null;
}

/**
 * Display helper: "19:00" -> "7:00 PM" (en-US style).
 * @param {string} hhmm — normalized "HH:mm"
 */
export function convertTo12Hour(hhmm) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(hhmm).trim());
  if (!m) return String(hhmm);
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const ap = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const minStr = pad2(min);
  return `${h12}:${minStr} ${ap}`;
}

/** Minutes in one day (exclusive upper bound for clipping). */
const MINUTES_PER_DAY = 24 * 60;

/**
 * When timeSlot is a single "HH:mm", treat reservation as this many minutes long
 * (half-open [start, end) in minutes-from-midnight).
 */
export const SINGLE_SLOT_DURATION_MINUTES = 60;

/**
 * "HH:mm" → minutes from midnight (0–1439), or null if invalid.
 * @param {string} hhmm
 * @returns {number | null}
 */
export function convertTimeToMinutes(hhmm) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(hhmm).trim());
  if (!m) return null;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}

/**
 * Parse canonical slot (output of normalizeTimeSlotTo24Hour):
 * - "HH:mm" → [start, start + SINGLE_SLOT_DURATION_MINUTES), clipped to end of day.
 * - "HH:mm-HH:mm" → [start, end) with end exclusive; end must be after start same day.
 *
 * @param {string} canonical
 * @returns {{ ok: true, startMinutes: number, endMinutes: number } | { ok: false, message: string }}
 */
export function parseTimeSlot(canonical) {
  const s = String(canonical ?? "").trim();
  if (!s) {
    return { ok: false, message: "Time slot is empty." };
  }

  const rangeMatch = s.match(
    /^([01]\d|2[0-3]):([0-5]\d)-([01]\d|2[0-3]):([0-5]\d)$/
  );
  if (rangeMatch) {
    const startMinutes =
      parseInt(rangeMatch[1], 10) * 60 + parseInt(rangeMatch[2], 10);
    const endMinutes =
      parseInt(rangeMatch[3], 10) * 60 + parseInt(rangeMatch[4], 10);
    if (endMinutes <= startMinutes) {
      return {
        ok: false,
        message: "End time must be after start time for the same day.",
      };
    }
    return { ok: true, startMinutes, endMinutes };
  }

  const sm = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(s);
  if (!sm) {
    return { ok: false, message: "Invalid canonical time slot format." };
  }
  const startMinutes = parseInt(sm[1], 10) * 60 + parseInt(sm[2], 10);
  const endMinutes = Math.min(
    startMinutes + SINGLE_SLOT_DURATION_MINUTES,
    MINUTES_PER_DAY
  );
  return { ok: true, startMinutes, endMinutes };
}

/**
 * Half-open intervals [startA, endA) and [startB, endB) overlap iff:
 * startA < endB && endA > startB
 * (Same as: NOT (endA <= startB || startA >= endB).)
 */
export function intervalsOverlap(startA, endA, startB, endB) {
  return startA < endB && endA > startB;
}

/**
 * Normalize + parse a stored booking timeSlot (handles legacy strings).
 * @returns {{ startMinutes: number, endMinutes: number } | null}
 */
export function intervalFromStoredTimeSlot(stored) {
  const canon = normalizeTimeSlotTo24Hour(stored);
  if (!canon.ok) return null;
  const iv = parseTimeSlot(canon.value);
  return iv.ok ? iv : null;
}
