export const QUESTION_TYPES = new Set(['mc', 'tf', 'order', 'cloze']);
export const ALL_STEP_TYPES = new Set(['fact', ...QUESTION_TYPES]);

export function isQuestionStep(step) {
  return Boolean(step && QUESTION_TYPES.has(step.type));
}

export function shuffleArray(items, rng = Math.random) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function prepareOrderOptions(items, rng = Math.random) {
  if (!Array.isArray(items) || items.length < 2) return [...(items || [])];
  let shuffled = shuffleArray(items, rng);
  let attempts = 0;
  while (shuffled.every((item, idx) => item === items[idx]) && attempts < 6) {
    shuffled = shuffleArray(items, rng);
    attempts += 1;
  }
  return shuffled;
}

export function evaluateStepAnswer(step, userAnswer) {
  if (!step || !isQuestionStep(step)) {
    return { isQuestion: false, correct: true };
  }

  switch (step.type) {
    case 'mc': {
      const selected = Number(userAnswer);
      const correct = Number.isInteger(selected) && selected === step.answer;
      return {
        isQuestion: true,
        correct,
        expectedText: step.options?.[step.answer] ?? '',
      };
    }

    case 'tf': {
      const correct = Boolean(userAnswer) === Boolean(step.answer);
      return {
        isQuestion: true,
        correct,
        expectedText: step.answer ? 'Wahr' : 'Falsch',
      };
    }

    case 'order': {
      const expected = Array.isArray(step.items) ? step.items : [];
      const submitted = Array.isArray(userAnswer) ? userAnswer : [];
      const correct =
        submitted.length === expected.length &&
        expected.every((item, idx) => submitted[idx] === item);
      return {
        isQuestion: true,
        correct,
        expectedText: expected.join(' → '),
      };
    }

    case 'cloze': {
      const expected = String(step.answer || '').trim();
      const submitted = String(userAnswer || '').trim();
      const correct = expected.toLowerCase() === submitted.toLowerCase();
      return {
        isQuestion: true,
        correct,
        expectedText: expected,
      };
    }

    default:
      return { isQuestion: false, correct: true };
  }
}

export function calculateLessonXp({ correctCount, totalQuestions, streakDays = 1 }) {
  const base = 15;
  const perCorrect = Number(correctCount || 0) * 10;
  const perfectBonus = totalQuestions > 0 && correctCount === totalQuestions ? 20 : 0;
  const streakBonus = Math.min(25, Math.max(0, Number(streakDays || 1) - 1) * 3);
  return base + perCorrect + perfectBonus + streakBonus;
}
