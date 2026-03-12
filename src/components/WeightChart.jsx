import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3 shadow-lg">
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-lg font-bold text-primary-600 dark:text-primary-400">{payload[0].value} kg</p>
    </div>
  );
}

export default function WeightChart({ entries, targetWeight }) {
  const sorted = [...entries]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((e) => ({
      date: new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      weight: e.weight,
      target: targetWeight || undefined,
    }));

  if (sorted.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400 dark:text-gray-500 text-sm">
        No weight entries yet. Add your first entry to see the chart.
      </div>
    );
  }

  const weights = sorted.map((e) => e.weight);
  const minW = Math.floor(Math.min(...weights, targetWeight || Infinity) - 2);
  const maxW = Math.ceil(Math.max(...weights, targetWeight || -Infinity) + 2);

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={sorted} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#9ca3af" />
        <YAxis domain={[minW, maxW]} tick={{ fontSize: 12 }} stroke="#9ca3af" />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="weight"
          stroke="#3b82f6"
          strokeWidth={2.5}
          dot={{ fill: '#3b82f6', r: 4 }}
          activeDot={{ r: 6, fill: '#2563eb' }}
          connectNulls
        />
        {targetWeight && (
          <Line
            type="monotone"
            dataKey="target"
            stroke="#22c55e"
            strokeWidth={1.5}
            strokeDasharray="6 4"
            dot={false}
            connectNulls
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  );
}
