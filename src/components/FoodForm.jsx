import { useState } from 'react';

export default function FoodForm({ entry, onSave, onClose }) {
  const [foodName, setFoodName] = useState(entry?.foodName || '');
  const [calories, setCalories] = useState(entry?.calories || '');
  const [protein, setProtein] = useState(entry?.protein || '');
  const [date, setDate] = useState(entry?.date || new Date().toISOString().slice(0, 10));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      id: entry?.id || crypto.randomUUID(),
      date,
      foodName,
      calories: Number(calories),
      protein: Number(protein),
    });
    onClose();
  };

  const inputClass =
    'w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Food Name</label>
        <input
          type="text"
          value={foodName}
          onChange={(e) => setFoodName(e.target.value)}
          className={inputClass}
          required
          placeholder="e.g. Grilled chicken breast"
          autoFocus
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Calories</label>
          <input
            type="number"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            className={inputClass}
            required
            min="0"
            placeholder="kcal"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Protein (g)</label>
          <input
            type="number"
            step="0.1"
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
            className={inputClass}
            required
            min="0"
            placeholder="grams"
          />
        </div>
      </div>
      <button
        type="submit"
        className="w-full py-3 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all"
      >
        {entry ? 'Update Food' : 'Add Food'}
      </button>
    </form>
  );
}
