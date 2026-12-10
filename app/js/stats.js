import { todayKey } from './storage.js';
import { isQuestionStep } from './player.js';

export function computeStreak(dailyActivity = {}, now = new Date()) {
  const days = new Set(
    Object.entries(dailyActivity)
      .filter(([, count]) => Number(count) > 0)
      .map(([day]) => day)
  );
  if (days.size === 0) return 0;

  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!days.has(todayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(todayKey(cursor))) return 0;
  }

  let streak = 0;
  while (days.has(todayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getLast7DaysActivity(dailyActivity = {}, now = new Date()) {
  const result = [];
  const formatter = new Intl.DateTimeFormat('de-DE', { weekday: 'short' });
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = todayKey(d);
    result.push({
      key,
      label: formatter.format(d).replace('.', ''),
      count: Number(dailyActivity[key] || 0),
    });
  }
  return result;
}

export function computeTopicProgress(topic, state) {
  const lessons = topic?.lessons || [];
  const totalLessons = lessons.length;
  let completedLessons = 0;
  let totalQuestions = 0;
  let solvedQuestions = 0;

  for (const lesson of lessons) {
    if (state?.completedLessons?.[lesson.id]) {
      completedLessons += 1;
    }
    for (const step of lesson.steps || []) {
      if (isQuestionStep(step)) {
        totalQuestions += 1;
        if (state?.answeredSteps?.[step.id]?.correct) {
          solvedQuestions += 1;
        }
      }
    }
  }

  const percent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  return {
    totalLessons,
    completedLessons,
    totalQuestions,
    solvedQuestions,
    percent,
    status:
      completedLessons === 0 && solvedQuestions === 0
        ? 'new'
        : completedLessons === totalLessons && totalLessons > 0
          ? 'mastered'
          : 'in_progress',
  };
}

export function computeGlobalStats(topics, state, now = new Date()) {
  let totalLessons = 0;
  let completedLessons = 0;
  let totalQuestions = 0;
  let solvedQuestions = 0;
  let totalFacts = 0;

  for (const topic of topics || []) {
    const prog = computeTopicProgress(topic, state);
    totalLessons += prog.totalLessons;
    completedLessons += prog.completedLessons;
    totalQuestions += prog.totalQuestions;
    solvedQuestions += prog.solvedQuestions;
    for (const lesson of topic.lessons || []) {
      for (const step of lesson.steps || []) {
        if (step.type === 'fact') totalFacts += 1;
      }
    }
  }

  return {
    xp: Number(state?.xp || 0),
    streak: computeStreak(state?.dailyActivity, now),
    todayCount: Number(state?.dailyActivity?.[todayKey(now)] || 0),
    totalLessons,
    completedLessons,
    totalQuestions,
    solvedQuestions,
    totalFacts,
    wrongCount: (state?.wrongStepIds || []).length,
    favoriteCount: (state?.favoriteStepIds || []).length,
    last7Days: getLast7DaysActivity(state?.dailyActivity, now),
  };
}
