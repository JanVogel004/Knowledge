import { isQuestionStep, shuffleArray } from './player.js';

export async function loadCatalog(fetchImpl = globalThis.fetch.bind(globalThis)) {
  const res = await fetchImpl('./data/catalog.json', { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`Katalog konnte nicht geladen werden (${res.status})`);
  }
  return res.json();
}

export async function loadTopic(slug, fetchImpl = globalThis.fetch.bind(globalThis)) {
  const safeSlug = String(slug || '').replace(/[^a-z0-9-]/gi, '');
  const res = await fetchImpl(`./data/topics/${safeSlug}.json`, { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`Thema "${safeSlug}" konnte nicht geladen werden (${res.status})`);
  }
  return res.json();
}

export async function loadAllTopics(catalog, fetchImpl = globalThis.fetch.bind(globalThis)) {
  const topics = await Promise.all(
    (catalog?.topics || []).map((meta) => loadTopic(meta.slug, fetchImpl))
  );
  return topics;
}

export function filterTopics(topics, { category = 'all', query = '', statusFilter = 'all', progressMap = {} } = {}) {
  const q = String(query || '').trim().toLowerCase();
  return (topics || []).filter((topic) => {
    if (category && category !== 'all' && topic.category !== category) {
      return false;
    }
    if (statusFilter && statusFilter !== 'all') {
      const st = progressMap[topic.slug]?.status || 'new';
      if (st !== statusFilter) return false;
    }
    if (!q) return true;

    const hay = [
      topic.title,
      topic.subtitle,
      topic.intro,
      ...(topic.lessons || []).flatMap((l) => [l.title, l.subtitle, ...(l.takeaways || [])]),
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

export function collectQuestions(topics, { topicSlug = null, stepIds = null, limit = 12, rng = Math.random } = {}) {
  const idFilter = stepIds ? new Set(stepIds) : null;
  const pool = [];

  for (const topic of topics || []) {
    if (topicSlug && topic.slug !== topicSlug) continue;
    for (const lesson of topic.lessons || []) {
      for (const step of lesson.steps || []) {
        if (!isQuestionStep(step)) continue;
        if (idFilter && !idFilter.has(step.id)) continue;
        pool.push({
          ...step,
          _topicSlug: topic.slug,
          _topicTitle: topic.title,
          _lessonId: lesson.id,
          _lessonTitle: lesson.title,
        });
      }
    }
  }

  const shuffled = shuffleArray(pool, rng);
  return limit > 0 ? shuffled.slice(0, limit) : shuffled;
}
