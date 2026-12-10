import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateStepAnswer,
  prepareOrderOptions,
  calculateLessonXp,
  isQuestionStep,
} from '../app/js/player.js';

test('Player: isQuestionStep unterscheidet Fact-Karten von Frage-Typen', () => {
  assert.equal(isQuestionStep({ type: 'fact' }), false);
  assert.equal(isQuestionStep({ type: 'mc' }), true);
  assert.equal(isQuestionStep({ type: 'tf' }), true);
  assert.equal(isQuestionStep({ type: 'order' }), true);
  assert.equal(isQuestionStep({ type: 'cloze' }), true);
});

test('Player: evaluateStepAnswer prüft MC, TF, Order und Cloze exakt', () => {
  const mc = { type: 'mc', options: ['A', 'B', 'C'], answer: 1 };
  assert.equal(evaluateStepAnswer(mc, 1).correct, true);
  assert.equal(evaluateStepAnswer(mc, 0).correct, false);

  const tf = { type: 'tf', answer: false };
  assert.equal(evaluateStepAnswer(tf, false).correct, true);
  assert.equal(evaluateStepAnswer(tf, true).correct, false);

  const order = { type: 'order', items: ['1914', '1918', '1939'] };
  assert.equal(evaluateStepAnswer(order, ['1914', '1918', '1939']).correct, true);
  assert.equal(evaluateStepAnswer(order, ['1918', '1914', '1939']).correct, false);

  const cloze = { type: 'cloze', answer: 'Cusco' };
  assert.equal(evaluateStepAnswer(cloze, ' cusco ').correct, true);
  assert.equal(evaluateStepAnswer(cloze, 'Lima').correct, false);
});

test('Player: prepareOrderOptions mischt Items ohne Elemente zu verlieren', () => {
  const items = ['Erstens', 'Zweitens', 'Drittens', 'Viertens'];
  const shuffled = prepareOrderOptions(items);
  assert.equal(shuffled.length, items.length);
  assert.deepEqual([...shuffled].sort(), [...items].sort());
});

test('Player: calculateLessonXp vergibt Perfekt- und Streak-Bonus', () => {
  const xpPerfect = calculateLessonXp({ correctCount: 4, totalQuestions: 4, streakDays: 3 });
  const xpPartial = calculateLessonXp({ correctCount: 2, totalQuestions: 4, streakDays: 1 });
  assert.ok(xpPerfect > xpPartial);
  assert.equal(xpPerfect, 15 + 40 + 20 + 6);
});
