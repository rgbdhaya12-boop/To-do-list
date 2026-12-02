export function toLocalDateStr(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return toLocalDateStr(new Date());
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseLocalDate(dateStr) {
  if (!dateStr) return new Date();
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(dateStr, days) {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + days);
  return toLocalDateStr(d);
}

export function diffDays(startStr, endStr) {
  const a = parseLocalDate(startStr);
  const b = parseLocalDate(endStr);
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export function isToday(dateStr) {
  return dateStr === toLocalDateStr(new Date());
}

export function isOverdue(task) {
  if (!task || task.status === 'completed' || !task.dueDate) return false;
  const today = toLocalDateStr(new Date());
  return task.dueDate < today;
}

export function formatReadableDate(dateStr) {
  if (!dateStr) return 'No date';
  const today = toLocalDateStr(new Date());
  if (dateStr === today) return 'Today';
  if (dateStr === addDays(today, 1)) return 'Tomorrow';
  if (dateStr === addDays(today, -1)) return 'Yesterday';
  const d = parseLocalDate(dateStr);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', weekday: 'short' });
}

export function formatTime12h(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return '';
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${suffix}`;
}

export function getWeekDays(anchorDateStr = toLocalDateStr()) {
  const anchor = parseLocalDate(anchorDateStr);
  const dayOfWeek = anchor.getDay(); // 0=Sun
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(anchor);
  monday.setDate(anchor.getDate() + mondayOffset);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return toLocalDateStr(d);
  });
}

export function getMonthGrid(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Monday start
  const startDate = new Date(year, monthIndex, 1 - startOffset);
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    return {
      dateStr: toLocalDateStr(d),
      dayNumber: d.getDate(),
      inCurrentMonth: d.getMonth() === monthIndex,
    };
  });
}

export function getNextRecurringDate(dateStr, recurring) {
  const base = dateStr || toLocalDateStr();
  if (recurring === 'daily') return addDays(base, 1);
  if (recurring === 'weekdays') {
    let next = addDays(base, 1);
    let dow = parseLocalDate(next).getDay();
    while (dow === 0 || dow === 6) {
      next = addDays(next, 1);
      dow = parseLocalDate(next).getDay();
    }
    return next;
  }
  if (recurring === 'weekly') return addDays(base, 7);
  if (recurring === 'monthly') {
    const d = parseLocalDate(base);
    d.setMonth(d.getMonth() + 1);
    return toLocalDateStr(d);
  }
  return base;
}

export function getTimeOfDayBucket(isoString) {
  if (!isoString) return 'Morning';
  const h = new Date(isoString).getHours();
  if (h >= 5 && h < 12) return 'Morning';
  if (h >= 12 && h < 17) return 'Afternoon';
  if (h >= 17 && h < 21) return 'Evening';
  return 'Night';
}

