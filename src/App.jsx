import { useState, useMemo } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  calculateDailyCalorieTarget,
  calculateProteinTarget,
  getDaysRemaining,
  getGoalProgress,
  getWeeklyChange,
} from './utils/calculations';
import { exportWeightCSV } from './utils/csv';
import ThemeToggle from './components/ThemeToggle';
import Modal from './components/Modal';
import ProfileForm from './components/ProfileForm';
import WeightForm from './components/WeightForm';
import FoodForm from './components/FoodForm';
import WeightChart from './components/WeightChart';
import ProgressBar from './components/ProgressBar';

function Card({ children, className = '' }) {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 ${className}`}>
      {children}
    </div>
  );
}

function StatCard({ label, value, sub, icon, color = 'primary' }) {
  const bgMap = {
    primary: 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400',
    success: 'bg-green-50 dark:bg-green-900/30 text-success-600 dark:text-success-400',
    accent: 'bg-purple-50 dark:bg-purple-900/30 text-accent-600 dark:text-accent-400',
    warning: 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400',
    danger: 'bg-red-50 dark:bg-red-900/30 text-danger-600 dark:text-danger-400',
  };

  return (
    <Card>
      <div className="flex items-start gap-3">
        <div className={`p-2.5 rounded-xl ${bgMap[color]}`}>{icon}</div>
        <div className="min-w-0">
          <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white truncate">{value}</p>
          {sub && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

export default function App() {
  const [profile, setProfile] = useLocalStorage('fitness_profile', null);
  const [weightEntries, setWeightEntries] = useLocalStorage('fitness_weight_entries', []);
  const [foodEntries, setFoodEntries] = useLocalStorage('fitness_food_entries', []);

  const [showProfile, setShowProfile] = useState(false);
  const [showWeight, setShowWeight] = useState(false);
  const [showFood, setShowFood] = useState(false);
  const [editingWeight, setEditingWeight] = useState(null);
  const [editingFood, setEditingFood] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  const today = new Date().toISOString().slice(0, 10);

  const sortedWeights = useMemo(
    () => [...weightEntries].sort((a, b) => new Date(b.date) - new Date(a.date)),
    [weightEntries]
  );

  const latestWeight = sortedWeights.length > 0 ? sortedWeights[0].weight : profile?.weight || 0;

  const calorieData = useMemo(() => {
    if (!profile) return null;
    return calculateDailyCalorieTarget({ ...profile, weight: latestWeight });
  }, [profile, latestWeight]);

  const proteinTarget = useMemo(() => {
    return profile ? calculateProteinTarget(latestWeight) : 0;
  }, [profile, latestWeight]);

  const todayFoods = useMemo(
    () => foodEntries.filter((f) => f.date === today),
    [foodEntries, today]
  );

  const todayCalories = todayFoods.reduce((sum, f) => sum + f.calories, 0);
  const todayProtein = todayFoods.reduce((sum, f) => sum + f.protein, 0);
  const weeklyChange = getWeeklyChange(weightEntries);
  const daysRemaining = profile ? getDaysRemaining(profile.targetDate) : null;

  const firstWeight = sortedWeights.length > 0 ? sortedWeights[sortedWeights.length - 1].weight : profile?.weight;
  const goalProgress = profile ? getGoalProgress(latestWeight, firstWeight, profile.targetWeight) : 0;

  // Streak: consecutive days with food entries ending today
  const streak = useMemo(() => {
    const dateSet = new Set(foodEntries.map((f) => f.date));
    let count = 0;
    const d = new Date();
    while (dateSet.has(d.toISOString().slice(0, 10))) {
      count++;
      d.setDate(d.getDate() - 1);
    }
    return count;
  }, [foodEntries]);

  const handleSaveWeight = (entry) => {
    setWeightEntries((prev) => {
      const idx = prev.findIndex((e) => e.id === entry.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = entry;
        return updated;
      }
      return [...prev, entry];
    });
    setEditingWeight(null);
  };

  const handleDeleteWeight = (id) => {
    setWeightEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const handleSaveFood = (entry) => {
    setFoodEntries((prev) => {
      const idx = prev.findIndex((e) => e.id === entry.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = entry;
        return updated;
      }
      return [...prev, entry];
    });
    setEditingFood(null);
  };

  const handleDeleteFood = (id) => {
    setFoodEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: dashboardIcon },
    { id: 'weight', label: 'Weight', icon: weightIcon },
    { id: 'food', label: 'Food', icon: foodIcon },
    { id: 'profile', label: 'Profile', icon: profileIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <span className="text-primary-500">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M13.49 5.48c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm-3.6 13.9l1-4.4 2.1 2v6h2v-7.5l-2.1-2 .6-3A7.6 7.6 0 0017.49 13v-2a5.6 5.6 0 01-3.4-1.4l-1-1a2.28 2.28 0 00-3.2.2l-2.4 2.8 1.5 1.3 2.4-2.8.6 3-2.5 2.5v5.2h2z" />
              </svg>
            </span>
            FitTrack
          </h1>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 pb-24 pt-6">
        {!profile && activeTab === 'dashboard' && (
          <Card className="mb-6 text-center py-8">
            <div className="text-4xl mb-3">
              <svg className="w-12 h-12 mx-auto text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Welcome to FitTrack!</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-5">Set up your profile to get personalized calorie and protein targets.</p>
            <button
              onClick={() => setShowProfile(true)}
              className="px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all"
            >
              Set Up Profile
            </button>
          </Card>
        )}

        {activeTab === 'dashboard' && <DashboardView />}
        {activeTab === 'weight' && <WeightView />}
        {activeTab === 'food' && <FoodView />}
        {activeTab === 'profile' && <ProfileView />}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/90 dark:bg-gray-800/90 backdrop-blur-lg border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-5xl mx-auto flex">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex-1 flex flex-col items-center py-2.5 text-xs font-medium transition-colors ${
                activeTab === item.id
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              {item.icon}
              <span className="mt-1">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Modals */}
      <Modal isOpen={showProfile} onClose={() => setShowProfile(false)} title="Profile Settings">
        <ProfileForm profile={profile} onSave={setProfile} onClose={() => setShowProfile(false)} />
      </Modal>

      <Modal
        isOpen={showWeight || editingWeight !== null}
        onClose={() => { setShowWeight(false); setEditingWeight(null); }}
        title={editingWeight ? 'Edit Weight' : 'Log Weight'}
      >
        <WeightForm
          entry={editingWeight}
          onSave={handleSaveWeight}
          onClose={() => { setShowWeight(false); setEditingWeight(null); }}
        />
      </Modal>

      <Modal
        isOpen={showFood || editingFood !== null}
        onClose={() => { setShowFood(false); setEditingFood(null); }}
        title={editingFood ? 'Edit Food' : 'Log Food'}
      >
        <FoodForm
          entry={editingFood}
          onSave={handleSaveFood}
          onClose={() => { setShowFood(false); setEditingFood(null); }}
        />
      </Modal>
    </div>
  );

  function DashboardView() {
    return (
      <div className="space-y-5">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            label="Current Weight"
            value={`${latestWeight} kg`}
            sub={weeklyChange !== null ? `${weeklyChange > 0 ? '+' : ''}${weeklyChange} kg/week` : undefined}
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" /></svg>}
            color={weeklyChange !== null && profile?.targetWeight < profile?.weight ? (weeklyChange <= 0 ? 'success' : 'danger') : 'primary'}
          />
          <StatCard
            label="Target"
            value={profile ? `${profile.targetWeight} kg` : '—'}
            sub={daysRemaining !== null ? `${daysRemaining} days left` : undefined}
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
            color="success"
          />
          <StatCard
            label="Daily Calories"
            value={calorieData ? `${calorieData.calorieTarget}` : '—'}
            sub="kcal target"
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" /></svg>}
            color="warning"
          />
          <StatCard
            label="Streak"
            value={`${streak} day${streak !== 1 ? 's' : ''}`}
            sub="logging streak"
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>}
            color="accent"
          />
        </div>

        {/* Goal Progress */}
        {profile && (
          <Card>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 dark:text-white">Goal Progress</h3>
              <span className="text-sm font-bold text-primary-600 dark:text-primary-400">{goalProgress}%</span>
            </div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-700"
                style={{ width: `${goalProgress}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {latestWeight} kg → {profile.targetWeight} kg
            </p>
          </Card>
        )}

        {/* Weight Chart */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Weight Progress</h3>
            <button
              onClick={() => setShowWeight(true)}
              className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
            >
              + Log Weight
            </button>
          </div>
          <WeightChart entries={weightEntries} targetWeight={profile?.targetWeight} />
        </Card>

        {/* Nutrition Progress */}
        {calorieData && (
          <Card>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Today&apos;s Nutrition</h3>
            <div className="space-y-4">
              <ProgressBar value={todayCalories} max={calorieData.calorieTarget} label="Calories" unit="kcal" color="primary" />
              <ProgressBar value={todayProtein} max={proteinTarget} label="Protein" unit="g" color="accent" />
            </div>
          </Card>
        )}

        {/* Today's Food Log */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Today&apos;s Food Log</h3>
            <button
              onClick={() => setShowFood(true)}
              className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
            >
              + Add Food
            </button>
          </div>
          {todayFoods.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">No food logged today.</p>
          ) : (
            <div className="space-y-2">
              {todayFoods.map((food) => (
                <div
                  key={food.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50"
                >
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white text-sm">{food.foodName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{food.calories} kcal · {food.protein}g protein</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setEditingFood(food); }} className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-400 transition-colors">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                    </button>
                    <button onClick={() => handleDeleteFood(food.id)} className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-400 hover:text-danger-500 transition-colors">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setShowWeight(true)}
            className="flex items-center justify-center gap-2 p-4 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-2xl shadow-md hover:shadow-lg transition-all"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            Log Weight
          </button>
          <button
            onClick={() => setShowFood(true)}
            className="flex items-center justify-center gap-2 p-4 bg-accent-500 hover:bg-accent-600 text-white font-semibold rounded-2xl shadow-md hover:shadow-lg transition-all"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            Log Food
          </button>
        </div>
      </div>
    );
  }

  function WeightView() {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Weight Tracker</h2>
          <div className="flex gap-2">
            {weightEntries.length > 0 && (
              <button
                onClick={() => exportWeightCSV(weightEntries)}
                className="px-3 py-2 text-sm font-medium rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                Export CSV
              </button>
            )}
            <button
              onClick={() => setShowWeight(true)}
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-primary-500 hover:bg-primary-600 text-white shadow-md transition-all"
            >
              + Add Entry
            </button>
          </div>
        </div>

        <Card>
          <WeightChart entries={weightEntries} targetWeight={profile?.targetWeight} />
        </Card>

        {sortedWeights.length > 0 && (
          <Card>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">All Entries</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {sortedWeights.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white text-sm">
                      {new Date(entry.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                    <p className="text-lg font-bold text-primary-600 dark:text-primary-400">{entry.weight} kg</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => setEditingWeight(entry)} className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-400 transition-colors">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                    </button>
                    <button onClick={() => handleDeleteWeight(entry.id)} className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-400 hover:text-danger-500 transition-colors">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    );
  }

  function FoodView() {
    const dates = [...new Set(foodEntries.map((f) => f.date))].sort((a, b) => new Date(b) - new Date(a));

    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Food Tracker</h2>
          <button
            onClick={() => setShowFood(true)}
            className="px-4 py-2 text-sm font-semibold rounded-xl bg-primary-500 hover:bg-primary-600 text-white shadow-md transition-all"
          >
            + Add Food
          </button>
        </div>

        {calorieData && (
          <Card>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Today&apos;s Progress</h3>
            <div className="space-y-4">
              <ProgressBar value={todayCalories} max={calorieData.calorieTarget} label="Calories" unit="kcal" color="primary" />
              <ProgressBar value={todayProtein} max={proteinTarget} label="Protein" unit="g" color="accent" />
            </div>
          </Card>
        )}

        {dates.length === 0 ? (
          <Card className="text-center py-8">
            <p className="text-gray-400 dark:text-gray-500">No food entries yet. Start logging your meals!</p>
          </Card>
        ) : (
          dates.map((date) => {
            const dayFoods = foodEntries.filter((f) => f.date === date);
            const dayCal = dayFoods.reduce((s, f) => s + f.calories, 0);
            const dayPro = dayFoods.reduce((s, f) => s + f.protein, 0);

            return (
              <Card key={date}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {date === today ? 'Today' : new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </h3>
                  <div className="flex gap-3 text-xs text-gray-500 dark:text-gray-400">
                    <span>{dayCal} kcal</span>
                    <span>{dayPro}g protein</span>
                  </div>
                </div>
                <div className="space-y-2">
                  {dayFoods.map((food) => (
                    <div key={food.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white text-sm">{food.foodName}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{food.calories} kcal · {food.protein}g protein</p>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => setEditingFood(food)} className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-400 transition-colors">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                        </button>
                        <button onClick={() => handleDeleteFood(food.id)} className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-400 hover:text-danger-500 transition-colors">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })
        )}
      </div>
    );
  }

  function ProfileView() {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Profile</h2>
          <button
            onClick={() => setShowProfile(true)}
            className="px-4 py-2 text-sm font-semibold rounded-xl bg-primary-500 hover:bg-primary-600 text-white shadow-md transition-all"
          >
            {profile ? 'Edit Profile' : 'Set Up Profile'}
          </button>
        </div>

        {profile ? (
          <>
            <Card>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Personal Info</h3>
              <div className="grid grid-cols-2 gap-4">
                <InfoItem label="Age" value={`${profile.age} years`} />
                <InfoItem label="Height" value={`${profile.height} cm`} />
                <InfoItem label="Gender" value={profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1)} />
                <InfoItem label="Activity" value={profile.activityLevel.charAt(0).toUpperCase() + profile.activityLevel.slice(1)} />
                <InfoItem label="Current Weight" value={`${latestWeight} kg`} />
                <InfoItem label="Target Weight" value={`${profile.targetWeight} kg`} />
              </div>
            </Card>

            {calorieData && (
              <Card>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Your Targets</h3>
                <div className="grid grid-cols-2 gap-4">
                  <InfoItem label="BMR" value={`${calorieData.bmr} kcal`} />
                  <InfoItem label="TDEE" value={`${calorieData.tdee} kcal`} />
                  <InfoItem label="Daily Calories" value={`${calorieData.calorieTarget} kcal`} highlight />
                  <InfoItem label="Daily Protein" value={`${proteinTarget} g`} highlight />
                  <InfoItem label="Daily Adjustment" value={`${calorieData.dailyAdjustment > 0 ? '-' : '+'}${Math.abs(calorieData.dailyAdjustment)} kcal`} />
                  <InfoItem label="Days Remaining" value={`${calorieData.daysRemaining}`} />
                </div>
              </Card>
            )}
          </>
        ) : (
          <Card className="text-center py-8">
            <p className="text-gray-400 dark:text-gray-500">No profile set up yet. Click the button above to get started.</p>
          </Card>
        )}
      </div>
    );
  }
}

function InfoItem({ label, value, highlight = false }) {
  return (
    <div>
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className={`font-semibold ${highlight ? 'text-primary-600 dark:text-primary-400 text-lg' : 'text-gray-900 dark:text-white'}`}>
        {value}
      </p>
    </div>
  );
}

const dashboardIcon = (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
);

const weightIcon = (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
  </svg>
);

const foodIcon = (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
  </svg>
);

const profileIcon = (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);
