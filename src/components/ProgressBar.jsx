export default function ProgressBar({ value, max, label, unit, color = 'primary' }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const isOver = value > max;

  const colorMap = {
    primary: 'bg-primary-500',
    success: 'bg-success-500',
    accent: 'bg-accent-500',
    danger: 'bg-danger-500',
  };

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm">
        <span className="font-medium text-gray-700 dark:text-gray-300">{label}</span>
        <span className={`font-semibold ${isOver ? 'text-danger-500' : 'text-gray-900 dark:text-white'}`}>
          {value} / {max} {unit}
        </span>
      </div>
      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${isOver ? 'bg-danger-500' : colorMap[color]}`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
    </div>
  );
}
