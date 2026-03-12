import { useState } from 'react';

const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: 'Sedentary (little/no exercise)' },
  { value: 'light', label: 'Light (1-3 days/week)' },
  { value: 'moderate', label: 'Moderate (3-5 days/week)' },
  { value: 'active', label: 'Active (6-7 days/week)' },
];

const defaultProfile = {
  age: '',
  height: '',
  gender: 'male',
  activityLevel: 'moderate',
  weight: '',
  targetWeight: '',
  targetDate: '',
};

export default function ProfileForm({ profile, onSave, onClose }) {
  const [form, setForm] = useState({ ...defaultProfile, ...profile });

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      age: Number(form.age),
      height: Number(form.height),
      weight: Number(form.weight),
      targetWeight: Number(form.targetWeight),
    });
    onClose();
  };

  const inputClass =
    'w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Age</label>
          <input
            type="number"
            value={form.age}
            onChange={(e) => update('age', e.target.value)}
            className={inputClass}
            required
            min="10"
            max="120"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Height (cm)</label>
          <input
            type="number"
            value={form.height}
            onChange={(e) => update('height', e.target.value)}
            className={inputClass}
            required
            min="100"
            max="250"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gender</label>
        <div className="flex gap-3">
          {['male', 'female'].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => update('gender', g)}
              className={`flex-1 py-2.5 rounded-xl font-medium text-sm transition-all ${
                form.gender === g
                  ? 'bg-primary-500 text-white shadow-md'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {g.charAt(0).toUpperCase() + g.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Activity Level</label>
        <select
          value={form.activityLevel}
          onChange={(e) => update('activityLevel', e.target.value)}
          className={inputClass}
        >
          {ACTIVITY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Current Weight (kg)</label>
          <input
            type="number"
            step="0.1"
            value={form.weight}
            onChange={(e) => update('weight', e.target.value)}
            className={inputClass}
            required
            min="20"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Weight (kg)</label>
          <input
            type="number"
            step="0.1"
            value={form.targetWeight}
            onChange={(e) => update('targetWeight', e.target.value)}
            className={inputClass}
            required
            min="20"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Date</label>
        <input
          type="date"
          value={form.targetDate}
          onChange={(e) => update('targetDate', e.target.value)}
          className={inputClass}
          required
          min={new Date().toISOString().slice(0, 10)}
        />
      </div>

      <button
        type="submit"
        className="w-full py-3 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all"
      >
        Save Profile
      </button>
    </form>
  );
}
