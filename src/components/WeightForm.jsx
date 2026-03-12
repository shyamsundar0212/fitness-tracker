import { useState } from 'react';

export default function WeightForm({ entry, onSave, onClose }) {
  const [date, setDate] = useState(entry?.date || new Date().toISOString().slice(0, 10));
  const [weight, setWeight] = useState(entry?.weight || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      id: entry?.id || crypto.randomUUID(),
      date,
      weight: Number(weight),
    });
    onClose();
  };

  const inputClass =
    'w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Weight (kg)</label>
        <input
          type="number"
          step="0.1"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          className={inputClass}
          required
          min="20"
          placeholder="e.g. 75.5"
          autoFocus
        />
      </div>
      <button
        type="submit"
        className="w-full py-3 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all"
      >
        {entry ? 'Update Weight' : 'Add Weight'}
      </button>
    </form>
  );
}
