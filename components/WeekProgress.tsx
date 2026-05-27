export default function WeekProgress({
  hours,
  target,
}: {
  hours: number;
  target: number;
}) {
  const pct = Math.min(100, Math.round((hours / target) * 100));
  return (
    <div className="w-full sm:w-56">
      <div className="flex items-baseline justify-between mb-1">
        <span className="text-sm font-medium">
          {hours}/{target} hrs
        </span>
        <span className="text-xs text-gray-500">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={hours}
        aria-valuemin={0}
        aria-valuemax={target}
        className="h-1.5 rounded-full bg-gray-100 overflow-hidden"
      >
        <div className="h-full bg-orange-400 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
