/** Normalize value from &lt;input type="time"&gt; to "HH:mm" for the API (handles HH:mm:ss). */
export function convertTo24Hour(timeInputValue) {
  const t = String(timeInputValue ?? "").trim();
  if (!t) return "";
  const m = /^([01]?\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/.exec(t);
  if (!m) return t.length >= 5 ? t.slice(0, 5) : t;
  const h = String(parseInt(m[1], 10)).padStart(2, "0");
  const min = String(parseInt(m[2], 10)).padStart(2, "0");
  return `${h}:${min}`;
}

/**
 * Build canonical timeSlot for API: "HH:mm" or "HH:mm-HH:mm" (24-hour, ASCII hyphen).
 * @param {string} timeStart — from <input type="time"> (usually "HH:mm")
 * @param {string} timeEnd — optional end time
 */
export function buildTimeSlotFromTimeInputs(timeStart, timeEnd) {
  const s = convertTo24Hour(timeStart);
  if (!s) return "";
  const e = convertTo24Hour(timeEnd);
  if (!e) return s;
  if (e === s) return s;
  return `${s}-${e}`;
}

/**
 * @param {string} timeStart
 * @param {string} timeEnd
 * @returns {{ ok: true } | { ok: false, message: string }}
 */
export function validateTimeRangeOrder(timeStart, timeEnd) {
  const start = String(timeStart ?? "").trim();
  const end = String(timeEnd ?? "").trim();
  if (!end) return { ok: true };
  if (!start) return { ok: true };

  const toMinutes = (t) => {
    const [h, m] = t.slice(0, 5).split(":").map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return NaN;
    return h * 60 + m;
  };

  const a = toMinutes(start);
  const b = toMinutes(end);
  if (Number.isNaN(a) || Number.isNaN(b)) {
    return { ok: false, message: "Invalid start or end time." };
  }
  if (b <= a) {
    return { ok: false, message: "End time must be after start time." };
  }
  return { ok: true };
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

/** "19:00" -> "7:00 PM" */
export function convertTo12Hour(hhmm) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(hhmm).trim());
  if (!m) return String(hhmm);
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const ap = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${pad2(min)} ${ap}`;
}

/** Canonical API value -> friendly range for UI (canonical uses ASCII hyphen between times). */
export function formatTimeSlotForDisplay(canonical) {
  if (!canonical) return "—";
  const s = String(canonical).trim();
  const rangeMatch = s.match(/^(.+?)\s*-\s*(.+)$/);
  if (rangeMatch) {
    return `${convertTo12Hour(rangeMatch[1].trim())} – ${convertTo12Hour(
      rangeMatch[2].trim()
    )}`;
  }
  return convertTo12Hour(s);
}
