import test from 'node:test';
import assert from 'node:assert/strict';
import { ProgressStore, normalizeState } from '../app/js/storage.js';
import { computeStreak, computeTopicProgress, computeGlobalStats } from '../app/js/stats.js';
import { buildTrivialPursuitMatch } from '../app/js/catalog.js';

function makeMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  };
}

const sampleTopic = {
  slug: 'demo',
  lessons: [
    {
      id: 'l1',
      steps: [
        { id: 's1', type: 'fact' },
        { id: 's2', type: 'mc' },
        { id: 's3', type: 'tf' },
      ],
    },
    {
      id: 'l2',
      steps: [{ id: 's4', type: 'cloze' }],
    },
  ],
};

test('Storage: Fehler-Queue, Favoriten, Lektions-Abschluss und Reset', () => {
  const storage = makeMemoryStorage();
  const store = new ProgressStore(storage);
  const now = new Date('2026-12-10T10:00:00Z');

  store.recordStepAnswer({ stepId: 's2', topicSlug: 'demo', lessonId: 'l1', correct: false, date: now });
  assert.deepEqual(store.state.wrongStepIds, ['s2']);

  store.recordStepAnswer({ stepId: 's2', topicSlug: 'demo', lessonId: 'l1', correct: true, date: now });
  assert.deepEqual(store.state.wrongStepIds, []);

  store.recordStepAnswer({ stepId: 's3', topicSlug: 'demo', lessonId: 'l1', correct: true, date: now });
  store.recordLessonComplete({ topicSlug: 'demo', lessonId: 'l1', correctCount: 2, totalQuestions: 2, bonusXp: 35, date: now });

  assert.equal(store.toggleFavorite('s2'), true);
  assert.equal(store.isFavorite('s2'), true);

  const prog = computeTopicProgress(sampleTopic, store.state);
  assert.equal(prog.completedLessons, 1);
  assert.equal(prog.totalLessons, 2);
  assert.equal(prog.solvedQuestions, 2);
  assert.equal(prog.percent, 50);
  assert.equal(prog.status, 'in_progress');

  // Persistenz-Reload prüfen
  const reloaded = new ProgressStore(storage);
  assert.equal(reloaded.state.xp, 2 + 10 + 10 + 35);
  assert.equal(reloaded.isFavorite('s2'), true);

  // Export & Import
  const exported = reloaded.exportJson();
  reloaded.resetAll();
  assert.equal(reloaded.state.xp, 0);
  reloaded.importJson(exported);
  assert.equal(reloaded.state.xp, 57);

  // Topic-Reset
  reloaded.resetTopicProgress(sampleTopic);
  assert.equal(computeTopicProgress(sampleTopic, reloaded.state).completedLessons, 0);
});

test('Stats: Streak und 7-Tage-Aktivität werden korrekt berechnet', () => {
  const now = new Date(2026, 11, 10, 14, 0, 0);
  const daily = {
    '2026-12-10': 5,
    '2026-12-09': 3,
    '2026-12-08': 2,
    '2026-12-06': 4,
  };
  assert.equal(computeStreak(daily, now), 3);

  const gStats = computeGlobalStats([sampleTopic], { xp: 40, dailyActivity: daily, wrongStepIds: ['s4'], favoriteStepIds: [] }, now);
  assert.equal(gStats.streak, 3);
  assert.equal(gStats.todayCount, 5);
  assert.equal(gStats.last7Days.length, 7);
});

test('Migration: Alter Weltkriege-Lernstand bleibt beim Split auf 3 Themen erhalten', () => {
  const legacy = normalizeState({
    xp: 120,
    lastTopicSlug: 'weltkriege',
    lastLessonId: 'wk-3',
    completedLessons: {
      'wk-1': { topicSlug: 'weltkriege', bestAccuracy: 100, completions: 1 },
      'wk-3': { topicSlug: 'weltkriege', bestAccuracy: 80, completions: 1 },
      'wk-4': { topicSlug: 'weltkriege', bestAccuracy: 90, completions: 1 },
    },
    answeredSteps: {
      'wk-1-s2': { topicSlug: 'weltkriege', lessonId: 'wk-1', correct: true, attempts: 1, correctCount: 1 },
      'wk-4-s2': { topicSlug: 'weltkriege', lessonId: 'wk-4', correct: true, attempts: 1, correctCount: 1 },
    },
  });

  assert.equal(legacy.xp, 120);
  assert.equal(legacy.lastTopicSlug, 'zwischenkriegszeit');
  assert.equal(legacy.completedLessons['wk-1'].topicSlug, 'erster-weltkrieg');
  assert.equal(legacy.completedLessons['wk-3'].topicSlug, 'zwischenkriegszeit');
  assert.equal(legacy.completedLessons['wk-4'].topicSlug, 'zweiter-weltkrieg');
  assert.equal(legacy.answeredSteps['wk-1-s2'].topicSlug, 'erster-weltkrieg');
  assert.equal(legacy.answeredSteps['wk-4-s2'].topicSlug, 'zweiter-weltkrieg');
});

test('Trivial Pursuit Match: zieht 1 Frage je Wissensecke plus Masterfrage', () => {
  const tpCats = [
    { id: 'erdkunde', label: 'Erdkunde', color: '#38bdf8', icon: '🩵' },
    { id: 'geschichte', label: 'Geschichte', color: '#facc15', icon: '💛' },
  ];
  const topics = [
    {
      slug: 't1',
      title: 'Geo',
      tpCategory: 'erdkunde',
      lessons: [{ id: 'l1', title: 'L1', steps: [{ id: 'q1', type: 'mc' }, { id: 'q2', type: 'tf' }] }],
    },
    {
      slug: 't2',
      title: 'Hist',
      tpCategory: 'geschichte',
      lessons: [{ id: 'l2', title: 'L2', steps: [{ id: 'q3', type: 'mc' }, { id: 'q4', type: 'cloze' }] }],
    },
  ];
  const match = buildTrivialPursuitMatch(topics, tpCats);
  assert.equal(match.length, 3);
  assert.equal(match[0]._tpMeta.id, 'erdkunde');
  assert.equal(match[1]._tpMeta.id, 'geschichte');
  assert.equal(match[2]._tpMeta.id, 'master');
});
