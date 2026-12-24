import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_STEP_TYPES } from '../app/js/player.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_DIR = path.resolve(__dirname, '..', 'app');
const MOJIBAKE_RE = /Ã[\x80-\xbf]|â€|Â[\x80-\xbf]/;

test('Katalog und alle Themen-JSONs samt Bildern sind vollständig und valide', async () => {
  const catalogRaw = await fs.readFile(path.join(APP_DIR, 'data', 'catalog.json'), 'utf8');
  const catalog = JSON.parse(catalogRaw);

  assert.ok(Array.isArray(catalog.categories) && catalog.categories.length >= 2);
  assert.ok(Array.isArray(catalog.tpCategories) && catalog.tpCategories.length === 6);
  assert.ok(Array.isArray(catalog.topics) && catalog.topics.length >= 24);

  const categoryIds = new Set(catalog.categories.map((c) => c.id));
  const tpCategoryIds = new Set(catalog.tpCategories.map((c) => c.id));
  const tpCounts = Object.fromEntries(catalog.tpCategories.map((c) => [c.id, 0]));
  const seenSlugs = new Set();
  const seenLessonIds = new Set();
  const seenStepIds = new Set();
  let totalSteps = 0;

  for (const meta of catalog.topics) {
    assert.ok(meta.slug, 'Thema benötigt slug');
    assert.ok(!seenSlugs.has(meta.slug), `Doppelter slug: ${meta.slug}`);
    seenSlugs.add(meta.slug);
    assert.ok(categoryIds.has(meta.category), `Unbekannte Kategorie ${meta.category} in ${meta.slug}`);
    assert.ok(tpCategoryIds.has(meta.tpCategory), `Unbekannte tpCategory ${meta.tpCategory} in ${meta.slug}`);
    tpCounts[meta.tpCategory] += 1;

    const imgRel = String(meta.image || '').replace(/^\.\//, '');
    const imgPath = path.join(APP_DIR, imgRel);
    const imgStat = await fs.stat(imgPath);
    assert.ok(imgStat.size > 200, `Bilddatei zu klein oder leer: ${imgPath}`);

    const topicRaw = await fs.readFile(path.join(APP_DIR, 'data', 'topics', `${meta.slug}.json`), 'utf8');
    assert.ok(!MOJIBAKE_RE.test(topicRaw), `UTF-8 Mojibake gefunden in ${meta.slug}.json`);
    const topic = JSON.parse(topicRaw);

    assert.equal(topic.slug, meta.slug);
    assert.equal(topic.title, meta.title);
    assert.equal(topic.image, meta.image);
    assert.ok(Array.isArray(topic.lessons) && topic.lessons.length >= 3, `${meta.slug} braucht >= 3 Lektionen`);

    for (const lesson of topic.lessons) {
      assert.ok(lesson.id, `Lektion ohne ID in ${meta.slug}`);
      assert.ok(!seenLessonIds.has(lesson.id), `Doppelte lesson.id: ${lesson.id}`);
      seenLessonIds.add(lesson.id);
      assert.ok(Array.isArray(lesson.takeaways) && lesson.takeaways.length >= 2, `${lesson.id} braucht Takeaways`);
      assert.ok(Array.isArray(lesson.steps) && lesson.steps.length >= 3, `${lesson.id} braucht Steps`);

      for (const step of lesson.steps) {
        totalSteps += 1;
        assert.ok(step.id, `Step ohne ID in ${lesson.id}`);
        assert.ok(!seenStepIds.has(step.id), `Doppelte step.id: ${step.id}`);
        seenStepIds.add(step.id);
        assert.ok(ALL_STEP_TYPES.has(step.type), `Ungültiger Typ ${step.type} in ${step.id}`);

        if (step.type === 'fact') {
          assert.ok(step.title && step.body, `Fact-Step unvollständig: ${step.id}`);
        } else if (step.type === 'mc') {
          assert.ok(step.question, `MC ohne Frage: ${step.id}`);
          assert.ok(Array.isArray(step.options) && step.options.length >= 2, `MC ohne Optionen: ${step.id}`);
          assert.ok(
            Number.isInteger(step.answer) && step.answer >= 0 && step.answer < step.options.length,
            `MC answer ungültig: ${step.id}`
          );
          assert.ok(step.explanation, `MC ohne Erklärung: ${step.id}`);
        } else if (step.type === 'tf') {
          assert.ok(step.statement, `TF ohne Aussage: ${step.id}`);
          assert.equal(typeof step.answer, 'boolean', `TF answer muss boolean sein: ${step.id}`);
          assert.ok(step.explanation, `TF ohne Erklärung: ${step.id}`);
        } else if (step.type === 'order') {
          assert.ok(step.question, `Order ohne Frage: ${step.id}`);
          assert.ok(Array.isArray(step.items) && step.items.length >= 3, `Order braucht >= 3 Items: ${step.id}`);
        } else if (step.type === 'cloze') {
          assert.ok(/\{\{.+?\}\}/.test(step.prompt), `Cloze braucht {{...}} Platzhalter: ${step.id}`);
          assert.ok(Array.isArray(step.choices) && step.choices.includes(step.answer), `Cloze choices müssen answer enthalten: ${step.id}`);
        }
      }
    }
  }

  for (const [tpId, count] of Object.entries(tpCounts)) {
    assert.ok(count >= 2, `Trivial-Pursuit-Kategorie ${tpId} braucht >= 2 Themen, gefunden: ${count}`);
  }
  assert.ok(totalSteps >= 380, `Erwarte tiefen Katalog (>= 380 Steps), gefunden: ${totalSteps}`);
});
