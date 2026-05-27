const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SHORT_MONTH = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function parse(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m: m - 1, d };
}

export function formatWeekRange(startISO: string, endISO: string): string {
  const s = parse(startISO);
  const e = parse(endISO);
  if (s.y !== e.y) {
    return `${s.d} ${MONTH_NAMES[s.m]}, ${s.y} - ${e.d} ${MONTH_NAMES[e.m]}, ${e.y}`;
  }
  if (s.m !== e.m) {
    return `${s.d} ${MONTH_NAMES[s.m]} - ${e.d} ${MONTH_NAMES[e.m]}, ${e.y}`;
  }
  return `${s.d} - ${e.d} ${MONTH_NAMES[s.m]}, ${s.y}`;
}

export function formatDayLabel(iso: string): string {
  const { m, d } = parse(iso);
  return `${SHORT_MONTH[m]} ${d}`;
}
