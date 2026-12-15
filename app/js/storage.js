const STORAGE_KEY = 'knowledge:state:v1';

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultState() {
  return {
    version: 1,
    xp: 0,
    completedLessons: {},
    answeredSteps: {},
    wrongStepIds: [],
    favoriteStepIds: [],
    dailyActivity: {},
    lastTopicSlug: null,
    lastLessonId: null,
    theme: 'dark',
  };
}

function remapLegacyTopicSlug(topicSlug, lessonId) {
  if (topicSlug !== 'weltkriege') return topicSlug || null;
  if (lessonId === 'wk-3') return 'zwischenkriegszeit';
  if (lessonId === 'wk-4') return 'zweiter-weltkrieg';
  return 'erster-weltkrieg';
}

export function normalizeState(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;

  const completedLessons = {};
  if (raw.completedLessons && typeof raw.completedLessons === 'object' && !Array.isArray(raw.completedLessons)) {
    for (const [lid, entry] of Object.entries(raw.completedLessons)) {
      if (entry && typeof entry === 'object') {
        completedLessons[lid] = {
          ...entry,
          topicSlug: remapLegacyTopicSlug(entry.topicSlug, lid),
        };
      }
    }
  }

  const answeredSteps = {};
  if (raw.answeredSteps && typeof raw.answeredSteps === 'object' && !Array.isArray(raw.answeredSteps)) {
    for (const [sid, entry] of Object.entries(raw.answeredSteps)) {
      if (entry && typeof entry === 'object') {
        answeredSteps[sid] = {
          ...entry,
          topicSlug: remapLegacyTopicSlug(entry.topicSlug, entry.lessonId),
        };
      }
    }
  }

  const lastLessonId = raw.lastLessonId ? String(raw.lastLessonId) : null;
  const lastTopicSlug = raw.lastTopicSlug
    ? remapLegacyTopicSlug(String(raw.lastTopicSlug), lastLessonId)
    : null;

  return {
    version: 1,
    xp: Math.max(0, Number(raw.xp || 0)),
    completedLessons,
    answeredSteps,
    wrongStepIds: Array.isArray(raw.wrongStepIds) ? [...new Set(raw.wrongStepIds.map(String))] : [],
    favoriteStepIds: Array.isArray(raw.favoriteStepIds) ? [...new Set(raw.favoriteStepIds.map(String))] : [],
    dailyActivity:
      raw.dailyActivity && typeof raw.dailyActivity === 'object' && !Array.isArray(raw.dailyActivity)
        ? { ...raw.dailyActivity }
        : {},
    lastTopicSlug,
    lastLessonId,
    theme: raw.theme === 'light' ? 'light' : 'dark',
  };
}

export class ProgressStore {
  constructor(storage = globalThis.localStorage, key = STORAGE_KEY) {
    this.storage = storage || null;
    this.key = key;
    this.state = this.load();
  }

  load() {
    if (this.storage) {
      try {
        const raw = this.storage.getItem(this.key);
        if (raw) {
          return normalizeState(JSON.parse(raw));
        }
      } catch {
        // Fallback auf Default
      }
    }
    return createDefaultState();
  }

  save() {
    if (this.storage) {
      try {
        this.storage.setItem(this.key, JSON.stringify(this.state));
      } catch {
        // Speicher voll oder blockiert ignorieren
      }
    }
    return this.state;
  }

  setTheme(theme) {
    this.state.theme = theme === 'light' ? 'light' : 'dark';
    return this.save();
  }

  recordStepAnswer({ stepId, topicSlug, lessonId, correct, date = new Date() }) {
    const id = String(stepId);
    const prev = this.state.answeredSteps[id] || { attempts: 0, correctCount: 0 };
    this.state.answeredSteps[id] = {
      topicSlug,
      lessonId,
      correct: Boolean(correct),
      attempts: prev.attempts + 1,
      correctCount: prev.correctCount + (correct ? 1 : 0),
      updatedAt: date.toISOString(),
    };

    const wrongSet = new Set(this.state.wrongStepIds);
    if (correct) {
      wrongSet.delete(id);
      this.state.xp += 10;
    } else {
      wrongSet.add(id);
      this.state.xp += 2;
    }
    this.state.wrongStepIds = [...wrongSet];

    const day = todayKey(date);
    this.state.dailyActivity[day] = (this.state.dailyActivity[day] || 0) + 1;
    this.state.lastTopicSlug = topicSlug || this.state.lastTopicSlug;
    this.state.lastLessonId = lessonId || this.state.lastLessonId;
    return this.save();
  }

  recordLessonComplete({ topicSlug, lessonId, correctCount, totalQuestions, bonusXp = 0, date = new Date() }) {
    const prev = this.state.completedLessons[lessonId];
    const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 100;
    this.state.completedLessons[lessonId] = {
      topicSlug,
      completedAt: date.toISOString(),
      bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
      completions: (prev?.completions ?? 0) + 1,
    };
    this.state.xp += Math.max(0, Number(bonusXp || 0));
    const day = todayKey(date);
    this.state.dailyActivity[day] = (this.state.dailyActivity[day] || 0) + 1;
    this.state.lastTopicSlug = topicSlug || this.state.lastTopicSlug;
    this.state.lastLessonId = lessonId;
    return this.save();
  }

  toggleFavorite(stepId) {
    const id = String(stepId);
    const fav = new Set(this.state.favoriteStepIds);
    if (fav.has(id)) {
      fav.delete(id);
    } else {
      fav.add(id);
    }
    this.state.favoriteStepIds = [...fav];
    this.save();
    return fav.has(id);
  }

  isFavorite(stepId) {
    return this.state.favoriteStepIds.includes(String(stepId));
  }

  resetTopicProgress(topic) {
    if (!topic) return this.state;
    const lessonIds = new Set((topic.lessons || []).map((l) => l.id));
    const stepIds = new Set(
      (topic.lessons || []).flatMap((l) => (l.steps || []).map((s) => s.id))
    );

    for (const lid of lessonIds) {
      delete this.state.completedLessons[lid];
    }
    for (const sid of stepIds) {
      delete this.state.answeredSteps[sid];
    }
    this.state.wrongStepIds = this.state.wrongStepIds.filter((id) => !stepIds.has(id));
    return this.save();
  }

  resetAll() {
    const theme = this.state.theme;
    this.state = createDefaultState();
    this.state.theme = theme;
    return this.save();
  }

  exportJson() {
    return JSON.stringify(this.state, null, 2);
  }

  importJson(rawText) {
    const parsed = JSON.parse(rawText);
    this.state = normalizeState(parsed);
    return this.save();
  }
}
