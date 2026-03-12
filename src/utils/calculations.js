export function calculateBMR(weight, height, age, gender) {
  if (gender === 'male') {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  }
  return 10 * weight + 6.25 * height - 5 * age - 161;
}

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
};

export function calculateTDEE(bmr, activityLevel) {
  return bmr * (ACTIVITY_MULTIPLIERS[activityLevel] || 1.2);
}

export function calculateDailyCalorieTarget(profile) {
  if (!profile.weight || !profile.height || !profile.age || !profile.targetWeight || !profile.targetDate) {
    return null;
  }

  const bmr = calculateBMR(profile.weight, profile.height, profile.age, profile.gender);
  const tdee = calculateTDEE(bmr, profile.activityLevel);

  const today = new Date();
  const target = new Date(profile.targetDate);
  const daysRemaining = Math.max(1, Math.ceil((target - today) / (1000 * 60 * 60 * 24)));

  const weightDiff = profile.weight - profile.targetWeight; // positive = lose, negative = gain
  const totalCalorieDiff = weightDiff * 7700; // ~7700 cal per kg
  const dailyAdjustment = totalCalorieDiff / daysRemaining;

  const calorieTarget = Math.round(tdee - dailyAdjustment);
  const clampedTarget = Math.max(1200, Math.min(calorieTarget, 5000));

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    calorieTarget: clampedTarget,
    dailyAdjustment: Math.round(dailyAdjustment),
    daysRemaining,
  };
}

export function calculateProteinTarget(weight) {
  return Math.round(1.8 * weight);
}

export function getDaysRemaining(targetDate) {
  if (!targetDate) return null;
  const today = new Date();
  const target = new Date(targetDate);
  return Math.max(0, Math.ceil((target - today) / (1000 * 60 * 60 * 24)));
}

export function getGoalProgress(currentWeight, startWeight, targetWeight) {
  if (!startWeight || !targetWeight || startWeight === targetWeight) return 0;
  const totalChange = Math.abs(startWeight - targetWeight);
  const currentChange = Math.abs(startWeight - currentWeight);
  return Math.min(100, Math.round((currentChange / totalChange) * 100));
}

export function getWeeklyChange(weightEntries) {
  if (weightEntries.length < 2) return null;
  const sorted = [...weightEntries].sort((a, b) => new Date(a.date) - new Date(b.date));
  const recent = sorted[sorted.length - 1];
  const weekAgo = new Date(recent.date);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const closestToWeekAgo = sorted.reduce((closest, entry) => {
    const entryDate = new Date(entry.date);
    if (entryDate > weekAgo) return closest;
    if (!closest) return entry;
    const closestDiff = Math.abs(new Date(closest.date) - weekAgo);
    const entryDiff = Math.abs(entryDate - weekAgo);
    return entryDiff < closestDiff ? entry : closest;
  }, null);

  if (!closestToWeekAgo) return null;
  return +(recent.weight - closestToWeekAgo.weight).toFixed(1);
}
