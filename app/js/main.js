import {
  loadCatalog,
  loadAllTopics,
  filterTopics,
  collectQuestions,
  buildTrivialPursuitMatch,
} from './catalog.js';
import {
  isQuestionStep,
  prepareOrderOptions,
  shuffleArray,
  evaluateStepAnswer,
  calculateLessonXp,
} from './player.js';
import { ProgressStore } from './storage.js';
import { computeTopicProgress, computeGlobalStats } from './stats.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

const store = new ProgressStore();

const appState = {
  catalog: null,
  topics: [],
  topicsBySlug: {},
  categoriesById: {},
  activeView: 'discover',
  activeCategory: 'all',
  searchQuery: '',
  statusFilter: 'all',
  currentTopicSlug: null,
  player: null,
};

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatRichText(text) {
  let html = escapeHtml(text);
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  html = html.replace(/\n/g, '<br>');
  return html;
}

function showToast(msg, isError = false) {
  const el = $('#toast');
  el.textContent = msg;
  el.style.borderColor = isError ? 'var(--danger)' : 'var(--primary)';
  el.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add('hidden'), 3000);
}

function openConfirmDialog({ title, message, okLabel = 'Bestätigen', danger = false }) {
  return new Promise((resolve) => {
    const modal = $('#ui-dialog');
    const titleEl = $('#ui-dialog-title');
    const msgEl = $('#ui-dialog-message');
    const okBtn = $('#ui-dialog-ok');
    const cancelBtn = $('#ui-dialog-cancel');

    titleEl.textContent = title;
    msgEl.textContent = message;
    okBtn.textContent = okLabel;
    okBtn.className = danger ? 'btn btn-danger' : 'btn btn-primary';
    modal.classList.remove('hidden');

    const cleanup = (result) => {
      modal.classList.add('hidden');
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      document.removeEventListener('keydown', onKey);
      resolve(result);
    };

    const onOk = () => cleanup(true);
    const onCancel = () => cleanup(false);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cleanup(false);
      }
    };

    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
    document.addEventListener('keydown', onKey);
  });
}

function applyTheme(theme) {
  const safe = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', safe);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', safe === 'light' ? '#f5f7fb' : '#0d111a');
}

function switchView(viewName) {
  appState.activeView = viewName;
  $$('.view').forEach((v) => v.classList.remove('active'));
  $(`#view-${viewName}`)?.classList.add('active');

  $$('.nav-pill').forEach((pill) => {
    pill.classList.toggle('active', pill.dataset.view === viewName);
  });

  window.scrollTo({ top: 0, behavior: 'instant' });
}

function refreshHeaderMetrics() {
  const stats = computeGlobalStats(appState.topics, store.state);
  $('#hdr-streak').textContent = String(stats.streak);
  $('#hdr-xp').textContent = `${stats.xp} XP`;
  return stats;
}

function renderDiscover() {
  const stats = refreshHeaderMetrics();
  const progressMap = {};
  for (const topic of appState.topics) {
    progressMap[topic.slug] = computeTopicProgress(topic, store.state);
  }

  $('#hero-topic-count').textContent = String(appState.topics.length);
  $('#hero-lessons-done').textContent = `${stats.completedLessons} / ${stats.totalLessons}`;
  $('#hero-questions-done').textContent = `${stats.solvedQuestions} / ${stats.totalQuestions}`;
  $('#hero-today-count').textContent = `${stats.todayCount} Schritte`;

  const lastTopic = store.state.lastTopicSlug ? appState.topicsBySlug[store.state.lastTopicSlug] : null;
  const continueBtn = $('#btn-hero-continue');
  if (lastTopic) {
    continueBtn.classList.remove('hidden');
    continueBtn.textContent = `▶ Weiter: ${lastTopic.title}`;
  } else {
    continueBtn.classList.add('hidden');
  }

  const wrongBtn = $('#btn-hero-wrong');
  $('#hero-wrong-count').textContent = String(stats.wrongCount);
  wrongBtn.classList.toggle('hidden', stats.wrongCount === 0);

  const favBtn = $('#btn-hero-fav');
  $('#hero-fav-count').textContent = String(stats.favoriteCount);
  favBtn.classList.toggle('hidden', stats.favoriteCount === 0);

  // Category pills
  const pillsEl = $('#category-pills');
  pillsEl.innerHTML = (appState.catalog?.categories || [])
    .map((cat) => {
      const active = cat.id === appState.activeCategory ? 'active' : '';
      return `<button class="cat-pill ${active}" data-cat="${escapeHtml(cat.id)}">${escapeHtml(cat.icon)} ${escapeHtml(cat.label)}</button>`;
    })
    .join('');

  pillsEl.querySelectorAll('.cat-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.activeCategory = btn.dataset.cat;
      renderDiscover();
    });
  });

  // Filtered Topics
  const filtered = filterTopics(appState.topics, {
    category: appState.activeCategory,
    query: appState.searchQuery,
    statusFilter: appState.statusFilter,
    progressMap,
  });

  const gridEl = $('#topics-grid');
  if (filtered.length === 0) {
    gridEl.innerHTML = `
      <div class="panel" style="grid-column: 1 / -1; text-align: center; padding: 36px;">
        <p class="muted">Keine passenden Themen gefunden. Passe deine Suche oder den Filter an.</p>
      </div>
    `;
    return;
  }

  gridEl.innerHTML = filtered
    .map((topic) => {
      const prog = progressMap[topic.slug];
      const cat = appState.categoriesById[topic.category];
      const catLabel = cat ? `${cat.icon} ${cat.label}` : topic.category;
      const statusText =
        prog.status === 'mastered'
          ? '✓ Gemeistert'
          : prog.status === 'in_progress'
            ? `${prog.percent} %`
            : 'Neu';

      return `
        <button class="topic-card" data-slug="${escapeHtml(topic.slug)}" style="--topic-accent: ${escapeHtml(topic.accent || '#6366f1')};">
          <div class="topic-card-media">
            <img src="${escapeHtml(topic.image)}" alt="${escapeHtml(topic.title)}" loading="lazy" />
            <span class="topic-cat-tag">${escapeHtml(catLabel)}</span>
            <span class="topic-status-pill ${escapeHtml(prog.status)}">${escapeHtml(statusText)}</span>
          </div>
          <div class="topic-card-body">
            <h3 class="topic-card-title">${escapeHtml(topic.title)}</h3>
            <p class="topic-card-sub">${escapeHtml(topic.subtitle)}</p>
            <div class="topic-card-footer">
              <div class="topic-meta-row">
                <span>${prog.completedLessons}/${prog.totalLessons} Lektionen</span>
                <span>~${topic.estimatedMinutes || 15} Min. · ${prog.totalQuestions} Fragen</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width: ${prog.percent}%"></div>
              </div>
            </div>
          </div>
        </button>
      `;
    })
    .join('');

  gridEl.querySelectorAll('.topic-card').forEach((card) => {
    card.addEventListener('click', () => openTopicDetail(card.dataset.slug));
  });
}

function openTopicDetail(slug) {
  const topic = appState.topicsBySlug[slug];
  if (!topic) return;
  appState.currentTopicSlug = slug;
  renderTopicDetail(topic);
  switchView('topic');
}

function renderTopicDetail(topic) {
  refreshHeaderMetrics();
  const prog = computeTopicProgress(topic, store.state);
  const cat = appState.categoriesById[topic.category];

  $('#topic-hero-img').src = topic.image;
  $('#topic-hero-img').alt = topic.title;
  $('#topic-hero-cat').textContent = cat ? `${cat.icon} ${cat.label}` : topic.category;
  $('#topic-hero-title').textContent = topic.title;
  $('#topic-hero-intro').textContent = topic.intro || topic.subtitle;
  $('#topic-progress-pct').textContent = `${prog.percent} % abgeschlossen`;
  $('#topic-progress-detail').textContent = `${prog.completedLessons} / ${prog.totalLessons} Lektionen · ${prog.solvedQuestions} / ${prog.totalQuestions} Fragen gelöst`;
  $('#topic-progress-fill').style.width = `${prog.percent}%`;
  $('#topic-hero').style.setProperty('--topic-accent', topic.accent || '#6366f1');

  const nextLesson =
    (topic.lessons || []).find((l) => !store.state.completedLessons[l.id]) || topic.lessons?.[0];
  const startBtn = $('#btn-topic-start');
  if (nextLesson) {
    startBtn.textContent = store.state.completedLessons[nextLesson.id]
      ? `↻ ${nextLesson.title}`
      : `▶ ${nextLesson.title}`;
    startBtn.onclick = () => startLesson(topic.slug, nextLesson.id);
  }

  $('#btn-topic-quiz').onclick = () => startQuizSession({
    title: `${topic.title} — Themen-Quiz`,
    topicSlug: topic.slug,
    questions: collectQuestions([topic], { topicSlug: topic.slug, limit: 15 }),
  });

  $('#topic-lessons-meta').textContent = `${topic.lessons.length} Lektionen · ~${topic.estimatedMinutes || 15} Min.`;

  const listEl = $('#lessons-list');
  listEl.innerHTML = (topic.lessons || [])
    .map((lesson, idx) => {
      const doneInfo = store.state.completedLessons[lesson.id];
      const qCount = (lesson.steps || []).filter(isQuestionStep).length;
      const fCount = (lesson.steps || []).length - qCount;
      const doneChip = doneInfo
        ? `<span class="lesson-chip done">✓ Erledigt (${doneInfo.bestAccuracy}%)</span>`
        : '<span class="lesson-chip">Neu</span>';

      return `
        <div class="lesson-row">
          <div class="lesson-row-left">
            <div class="lesson-num ${doneInfo ? 'done' : ''}">${doneInfo ? '✓' : idx + 1}</div>
            <div class="lesson-row-info">
              <h3>${escapeHtml(lesson.title)}</h3>
              <p>${escapeHtml(lesson.subtitle)}</p>
              <div class="lesson-tags">
                ${doneChip}
                <span class="lesson-chip">⏱ ~${lesson.durationMinutes || 4} Min.</span>
                <span class="lesson-chip">💡 ${fCount} ${fCount === 1 ? 'Wissens-Karte' : 'Wissens-Karten'} · ❓ ${qCount} ${qCount === 1 ? 'Frage' : 'Fragen'}</span>
              </div>
            </div>
          </div>
          <button class="btn ${doneInfo ? 'btn-secondary' : 'btn-primary'}" data-lesson-id="${escapeHtml(lesson.id)}">
            ${doneInfo ? 'Wiederholen' : 'Starten →'}
          </button>
        </div>
      `;
    })
    .join('');

  listEl.querySelectorAll('button[data-lesson-id]').forEach((btn) => {
    btn.addEventListener('click', () => startLesson(topic.slug, btn.dataset.lessonId));
  });
}

function startLesson(topicSlug, lessonId) {
  const topic = appState.topicsBySlug[topicSlug];
  const lesson = topic?.lessons?.find((l) => l.id === lessonId);
  if (!topic || !lesson) return;

  appState.currentTopicSlug = topicSlug;
  appState.player = {
    mode: 'lesson',
    title: lesson.title,
    topic,
    lesson,
    steps: lesson.steps || [],
    index: 0,
    correctCount: 0,
    totalQuestions: (lesson.steps || []).filter(isQuestionStep).length,
    answered: false,
    stepState: null,
  };

  $('#player-summary').classList.add('hidden');
  $('#player-stage').classList.remove('hidden');
  switchView('player');
  renderPlayerStep();
}

function startQuizSession({ title, topicSlug = null, questions = [], isTpMatch = false }) {
  if (!questions.length) {
    showToast('Für diese Auswahl sind aktuell keine Fragen vorhanden.', true);
    return;
  }

  appState.player = {
    mode: isTpMatch ? 'tp-match' : 'quiz',
    title,
    topic: topicSlug ? appState.topicsBySlug[topicSlug] : null,
    lesson: null,
    steps: questions,
    index: 0,
    correctCount: 0,
    totalQuestions: questions.length,
    answered: false,
    stepState: null,
    tpResults: [],
  };

  $('#player-summary').classList.add('hidden');
  $('#player-stage').classList.remove('hidden');
  switchView('player');
  renderPlayerStep();
}

function buildStepState(step) {
  if (step.type === 'mc') {
    const indexed = (step.options || []).map((text, origIdx) => ({ text, origIdx }));
    return { options: shuffleArray(indexed), selectedOrigIdx: null };
  }
  if (step.type === 'order') {
    return {
      pool: prepareOrderOptions(step.items || []),
      placed: [],
    };
  }
  if (step.type === 'cloze') {
    return {
      choices: shuffleArray(step.choices || []),
      selectedChoice: null,
    };
  }
  return {};
}

function updateFavoriteButton(stepId) {
  const favBtn = $('#btn-player-fav');
  const active = store.isFavorite(stepId);
  favBtn.classList.toggle('active', active);
  favBtn.textContent = active ? '★' : '☆';
}

function renderPlayerStep() {
  const p = appState.player;
  if (!p) return;

  if (p.index >= p.steps.length) {
    renderPlayerSummary();
    return;
  }

  const step = p.steps[p.index];
  p.answered = false;
  p.stepState = buildStepState(step);

  const pct = Math.round(((p.index + 1) / p.steps.length) * 100);
  $('#player-title').textContent = p.title;
  $('#player-step-counter').textContent = `${p.index + 1} / ${p.steps.length}`;
  $('#player-progress-fill').style.width = `${pct}%`;

  const favBtn = $('#btn-player-fav');
  favBtn.classList.toggle('hidden', !isQuestionStep(step));
  if (isQuestionStep(step)) {
    updateFavoriteButton(step.id);
    favBtn.onclick = () => {
      const nowFav = store.toggleFavorite(step.id);
      updateFavoriteButton(step.id);
      showToast(nowFav ? 'Zu Favoriten hinzugefügt' : 'Aus Favoriten entfernt');
    };
  }

  const stage = $('#player-stage');

  if (step.type === 'fact') {
    stage.innerHTML = `
      <article class="nibble-card">
        <span class="step-eyebrow">💡 ${escapeHtml(step.eyebrow || 'Wissens-Häppchen')}</span>
        <h2 class="step-title">${escapeHtml(step.title)}</h2>
        <p class="step-body">${formatRichText(step.body)}</p>
        ${step.callout ? `<div class="callout-box"><strong>Wusstest du?</strong> ${formatRichText(step.callout)}</div>` : ''}
        <div class="card-actions-row">
          <button id="btn-step-next" class="btn btn-primary btn-lg">Verstanden · Weiter →</button>
        </div>
      </article>
    `;
    $('#btn-step-next').addEventListener('click', advancePlayer);
    return;
  }

  const tpBadge = step._tpMeta
    ? ` · ${escapeHtml(step._tpMeta.icon)} ${escapeHtml(step._tpMeta.label)}`
    : '';
  const contextTag = tpBadge || (step._topicTitle ? ` · ${escapeHtml(step._topicTitle)}` : '');

  if (step.type === 'mc') {
    const optsHtml = p.stepState.options
      .map(
        (opt, i) => `
        <button class="option-btn" data-orig-idx="${opt.origIdx}" data-disp-idx="${i}">
          <span class="option-key">${i + 1}</span>
          <span>${formatRichText(opt.text)}</span>
        </button>
      `
      )
      .join('');

    stage.innerHTML = `
      <article class="nibble-card">
        <span class="step-eyebrow">❓ Multiple Choice${contextTag}</span>
        <h2 class="step-title">${formatRichText(step.question)}</h2>
        <div class="options-stack">${optsHtml}</div>
        <div id="step-feedback" class="hidden"></div>
        <div class="card-actions-row">
          <button id="btn-step-next" class="btn btn-primary btn-lg hidden">Weiter →</button>
        </div>
      </article>
    `;

    stage.querySelectorAll('.option-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleMcSelect(Number(btn.dataset.origIdx)));
    });
    return;
  }

  if (step.type === 'tf') {
    stage.innerHTML = `
      <article class="nibble-card">
        <span class="step-eyebrow">⚖️ Wahr oder Falsch?${contextTag}</span>
        <h2 class="step-title">${formatRichText(step.statement)}</h2>
        <div class="tf-grid">
          <button class="option-btn tf-btn" data-tf="true">✓ Wahr</button>
          <button class="option-btn tf-btn" data-tf="false">✕ Falsch</button>
        </div>
        <div id="step-feedback" class="hidden"></div>
        <div class="card-actions-row">
          <button id="btn-step-next" class="btn btn-primary btn-lg hidden">Weiter →</button>
        </div>
      </article>
    `;

    stage.querySelectorAll('.tf-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleTfSelect(btn.dataset.tf === 'true'));
    });
    return;
  }

  if (step.type === 'cloze') {
    const parts = String(step.prompt || '').split(/\{\{.+?\}\}/);
    const promptHtml =
      parts.length >= 2
        ? `${formatRichText(parts[0])}<span id="cloze-slot" class="cloze-slot">? ? ?</span>${formatRichText(parts.slice(1).join(''))}`
        : formatRichText(step.prompt);

    const chipsHtml = p.stepState.choices
      .map(
        (choice) => `<button class="choice-chip" data-choice="${escapeHtml(choice)}">${escapeHtml(choice)}</button>`
      )
      .join('');

    stage.innerHTML = `
      <article class="nibble-card">
        <span class="step-eyebrow">🧩 Lückentext${contextTag}</span>
        <div class="cloze-prompt">${promptHtml}</div>
        <div class="chips-wrap">${chipsHtml}</div>
        <div id="step-feedback" class="hidden"></div>
        <div class="card-actions-row">
          <button id="btn-step-next" class="btn btn-primary btn-lg hidden">Weiter →</button>
        </div>
      </article>
    `;

    stage.querySelectorAll('.choice-chip').forEach((chip) => {
      chip.addEventListener('click', () => handleClozeSelect(chip.dataset.choice));
    });
    return;
  }

  if (step.type === 'order') {
    stage.innerHTML = `
      <article class="nibble-card">
        <span class="step-eyebrow">⏳ Reihenfolge / Zeitstrahl${contextTag}</span>
        <h2 class="step-title">${formatRichText(step.question)}</h2>
        <p class="muted small">Tippe die Karten nacheinander in der richtigen Reihenfolge an (1 zuerst). Tippe auf einen belegten Platz, um ihn wieder zu entfernen.</p>
        <div id="order-slots" class="order-slots"></div>
        <div id="order-pool" class="order-pool"></div>
        <div id="step-feedback" class="hidden"></div>
        <div class="card-actions-row">
          <button id="btn-order-check" class="btn btn-primary btn-lg" disabled>Reihenfolge prüfen</button>
          <button id="btn-step-next" class="btn btn-primary btn-lg hidden">Weiter →</button>
        </div>
      </article>
    `;
    renderOrderUi();
  }
}

function finalizeQuestionStep(step, result) {
  const p = appState.player;
  p.answered = true;
  if (result.correct) p.correctCount += 1;
  if (p.mode === 'tp-match' && step._tpMeta) {
    p.tpResults.push({ meta: step._tpMeta, correct: result.correct });
  }

  store.recordStepAnswer({
    stepId: step.id,
    topicSlug: step._topicSlug || p.topic?.slug || null,
    lessonId: step._lessonId || p.lesson?.id || null,
    correct: result.correct,
  });
  refreshHeaderMetrics();

  const fb = $('#step-feedback');
  fb.className = `feedback-banner ${result.correct ? 'ok' : 'bad'}`;
  fb.innerHTML = `
    <strong>${result.correct ? '✓ Richtig!' : `✕ Nicht ganz — richtig wäre: ${escapeHtml(result.expectedText)}`}</strong>
    ${step.explanation ? `<span class="small">${formatRichText(step.explanation)}</span>` : ''}
  `;
  fb.classList.remove('hidden');

  const nextBtn = $('#btn-step-next');
  nextBtn.classList.remove('hidden');
  nextBtn.onclick = advancePlayer;
}

function handleMcSelect(origIdx) {
  const p = appState.player;
  if (!p || p.answered) return;
  const step = p.steps[p.index];
  const result = evaluateStepAnswer(step, origIdx);

  $$('#player-stage .option-btn').forEach((btn) => {
    btn.disabled = true;
    const idx = Number(btn.dataset.origIdx);
    if (idx === step.answer) btn.classList.add('correct');
    else if (idx === origIdx && !result.correct) btn.classList.add('wrong');
  });

  finalizeQuestionStep(step, result);
}

function handleTfSelect(val) {
  const p = appState.player;
  if (!p || p.answered) return;
  const step = p.steps[p.index];
  const result = evaluateStepAnswer(step, val);

  $$('#player-stage .tf-btn').forEach((btn) => {
    btn.disabled = true;
    const bVal = btn.dataset.tf === 'true';
    if (bVal === Boolean(step.answer)) btn.classList.add('correct');
    else if (bVal === val && !result.correct) btn.classList.add('wrong');
  });

  finalizeQuestionStep(step, result);
}

function handleClozeSelect(choice) {
  const p = appState.player;
  if (!p || p.answered) return;
  const step = p.steps[p.index];
  const result = evaluateStepAnswer(step, choice);

  const slot = $('#cloze-slot');
  if (slot) {
    slot.textContent = choice;
    slot.classList.add(result.correct ? 'correct' : 'wrong');
  }

  $$('#player-stage .choice-chip').forEach((chip) => {
    chip.disabled = true;
    if (chip.dataset.choice === step.answer) {
      chip.style.borderColor = 'var(--accent)';
    }
  });

  finalizeQuestionStep(step, result);
}

function renderOrderUi() {
  const p = appState.player;
  const step = p.steps[p.index];
  const { pool, placed } = p.stepState;
  const total = (step.items || []).length;

  const slotsEl = $('#order-slots');
  const poolEl = $('#order-pool');
  const checkBtn = $('#btn-order-check');

  slotsEl.innerHTML = Array.from({ length: total }, (_, idx) => {
    const item = placed[idx];
    if (!item) {
      return `<div class="order-slot"><span class="order-num">${idx + 1}</span><span class="muted small">Noch frei...</span></div>`;
    }
    let stateClass = 'filled';
    if (p.answered) {
      stateClass += item === step.items[idx] ? ' correct' : ' wrong';
    }
    return `
      <button type="button" class="order-slot ${stateClass}" data-remove-idx="${idx}" ${p.answered ? 'disabled' : ''}>
        <span class="order-num">${idx + 1}</span>
        <span>${escapeHtml(item)}</span>
      </button>
    `;
  }).join('');

  poolEl.innerHTML = pool
    .filter((item) => !placed.includes(item))
    .map(
      (item) => `<button type="button" class="option-btn order-pick" data-item="${escapeHtml(item)}">+ ${escapeHtml(item)}</button>`
    )
    .join('');

  checkBtn.disabled = p.answered || placed.length !== total;

  if (!p.answered) {
    slotsEl.querySelectorAll('[data-remove-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        p.stepState.placed.splice(Number(btn.dataset.removeIdx), 1);
        renderOrderUi();
      });
    });

    poolEl.querySelectorAll('.order-pick').forEach((btn) => {
      btn.addEventListener('click', () => {
        p.stepState.placed.push(btn.dataset.item);
        renderOrderUi();
      });
    });

    checkBtn.onclick = () => {
      const result = evaluateStepAnswer(step, p.stepState.placed);
      checkBtn.classList.add('hidden');
      finalizeQuestionStep(step, result);
      renderOrderUi();
    };
  }
}

function advancePlayer() {
  const p = appState.player;
  if (!p) return;
  p.index += 1;
  renderPlayerStep();
}

function renderPlayerSummary() {
  const p = appState.player;
  const stage = $('#player-stage');
  const summary = $('#player-summary');
  stage.classList.add('hidden');
  summary.classList.remove('hidden');
  $('#btn-player-fav').classList.add('hidden');

  const accuracy =
    p.totalQuestions > 0 ? Math.round((p.correctCount / p.totalQuestions) * 100) : 100;
  const statsBefore = computeGlobalStats(appState.topics, store.state);
  const bonusXp = calculateLessonXp({
    correctCount: p.correctCount,
    totalQuestions: p.totalQuestions,
    streakDays: Math.max(1, statsBefore.streak),
  });

  if (p.mode === 'lesson' && p.lesson) {
    store.recordLessonComplete({
      topicSlug: p.topic.slug,
      lessonId: p.lesson.id,
      correctCount: p.correctCount,
      totalQuestions: p.totalQuestions,
      bonusXp,
    });
  }
  const statsAfter = refreshHeaderMetrics();

  let nextLesson = null;
  if (p.mode === 'lesson' && p.topic) {
    const idx = p.topic.lessons.findIndex((l) => l.id === p.lesson.id);
    if (idx >= 0 && idx + 1 < p.topic.lessons.length) {
      nextLesson = p.topic.lessons[idx + 1];
    }
  }

  const takeawaysHtml =
    p.lesson?.takeaways?.length
      ? `
        <div class="summary-takeaways">
          <h3>Das Wichtigste auf einen Blick</h3>
          <ul>
            ${p.lesson.takeaways.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
          </ul>
        </div>
      `
      : '';

  const tpSummaryHtml =
    p.mode === 'tp-match' && p.tpResults?.length
      ? `
        <div class="summary-takeaways">
          <h3>Deine gewonnenen Wissensecken</h3>
          <div class="tp-wedge-row">
            ${p.tpResults
              .map(
                (r) => `
              <span class="tp-wedge-pill ${r.correct ? 'won' : 'lost'}" style="--tp-color: ${escapeHtml(r.meta.color)};">
                ${escapeHtml(r.meta.icon)} ${escapeHtml(r.meta.label)} ${r.correct ? '✓' : '✕'}
              </span>
            `
              )
              .join('')}
          </div>
        </div>
      `
      : '';

  summary.innerHTML = `
    <div style="font-size: 2.4rem;">${accuracy >= 70 ? '🎉' : '💪'}</div>
    <h2 style="margin:0;">${p.mode === 'lesson' ? 'Lektion abgeschlossen!' : p.mode === 'tp-match' ? 'Trivial-Pursuit-Match beendet!' : 'Quiz beendet!'}</h2>
    <p class="muted" style="margin:0;">${escapeHtml(p.title)}</p>
    <div class="summary-metrics">
      <div class="mini-stat">
        <span class="muted small">Trefferquote</span>
        <strong>${accuracy} %</strong>
      </div>
      <div class="mini-stat">
        <span class="muted small">Gelöst</span>
        <strong>${p.correctCount} / ${p.totalQuestions}</strong>
      </div>
      <div class="mini-stat">
        <span class="muted small">Streak / Bonus</span>
        <strong>🔥 ${statsAfter.streak} · +${p.mode === 'lesson' ? bonusXp : 0} XP</strong>
      </div>
    </div>
    ${tpSummaryHtml}
    ${takeawaysHtml}
    <div class="summary-actions">
      ${p.mode === 'tp-match' ? `<button id="sum-tp-again" class="btn btn-primary btn-lg">🎲 Neues Match starten</button>` : ''}
      ${nextLesson ? `<button id="sum-next-lesson" class="btn btn-primary btn-lg">Nächste Lektion: ${escapeHtml(nextLesson.title)} →</button>` : ''}
      ${p.topic ? `<button id="sum-back-topic" class="btn btn-secondary">Zur Themen-Übersicht</button>` : ''}
      <button id="sum-back-discover" class="btn btn-ghost">Alle Themen</button>
    </div>
  `;

  if (p.mode === 'tp-match') {
    $('#sum-tp-again').addEventListener('click', () =>
      startTrivialPursuitMatch(p.title.includes('DACH'))
    );
  }

  if (nextLesson) {
    $('#sum-next-lesson').addEventListener('click', () => startLesson(p.topic.slug, nextLesson.id));
  }
  if (p.topic) {
    $('#sum-back-topic').addEventListener('click', () => openTopicDetail(p.topic.slug));
  }
  $('#sum-back-discover').addEventListener('click', () => {
    renderDiscover();
    switchView('discover');
  });
}

function startTrivialPursuitMatch(dachOnly = false) {
  const pool = dachOnly
    ? appState.topics.filter((t) => t.slug.startsWith('dach-'))
    : appState.topics;
  const questions = buildTrivialPursuitMatch(pool, appState.catalog?.tpCategories || []);
  startQuizSession({
    title: dachOnly
      ? 'Trivial Pursuit DACH — 6 Wissensecken + Masterfrage'
      : 'Trivial Pursuit — 6 Wissensecken + Masterfrage',
    questions,
    isTpMatch: true,
  });
}

function renderTrivialPursuitView() {
  refreshHeaderMetrics();
  const tpCats = appState.catalog?.tpCategories || [];
  const grid = $('#tp-categories-grid');

  grid.innerHTML = tpCats
    .map((cat) => {
      const allQ = collectQuestions(appState.topics, { tpCategory: cat.id, limit: 0 });
      const solved = allQ.filter((q) => store.state.answeredSteps[q.id]?.correct).length;
      const pct = allQ.length > 0 ? Math.round((solved / allQ.length) * 100) : 0;
      const relatedTopics = appState.topics
        .filter((t) => t.tpCategory === cat.id)
        .map((t) => t.title)
        .slice(0, 4)
        .join(' · ');

      return `
        <div class="tp-card" style="--tp-color: ${escapeHtml(cat.color)}; --topic-accent: ${escapeHtml(cat.color)};">
          <div class="tp-card-head">
            <h3>${escapeHtml(cat.icon)} ${escapeHtml(cat.label)}</h3>
            <span class="muted small">${solved} / ${allQ.length} gelöst</span>
          </div>
          <p class="muted small" style="margin:0; flex:1;">${escapeHtml(relatedTopics)}</p>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${pct}%"></div>
          </div>
          <button class="btn btn-secondary btn-sm tp-train-btn" data-tp-cat="${escapeHtml(cat.id)}">
            ${escapeHtml(cat.icon)} 10 Fragen trainieren →
          </button>
        </div>
      `;
    })
    .join('');

  grid.querySelectorAll('.tp-train-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = tpCats.find((c) => c.id === btn.dataset.tpCat);
      if (!cat) return;
      startQuizSession({
        title: `Trivial Pursuit: ${cat.icon} ${cat.label}`,
        questions: collectQuestions(appState.topics, { tpCategory: cat.id, limit: 10 }),
      });
    });
  });
}

function renderStatsView() {
  const stats = refreshHeaderMetrics();
  $('#st-xp').textContent = String(stats.xp);
  $('#st-streak').textContent = `${stats.streak} ${stats.streak === 1 ? 'Tag' : 'Tage'}`;
  $('#st-lessons').textContent = `${stats.completedLessons} / ${stats.totalLessons}`;
  $('#st-questions').textContent = `${stats.solvedQuestions} / ${stats.totalQuestions}`;
  $('#st-today').textContent = `Heute: ${stats.todayCount} Schritte`;
  $('#st-wrong-sub').textContent = `${stats.wrongCount} offene Fragen gezielt festigen`;
  $('#st-fav-sub').textContent = `${stats.favoriteCount} gemerkte Fragen üben`;

  const chartEl = $('#activity-chart');
  const maxCount = Math.max(1, ...stats.last7Days.map((d) => d.count));
  chartEl.innerHTML = stats.last7Days
    .map((day) => {
      const h = Math.max(6, Math.round((day.count / maxCount) * 110));
      return `
        <div class="chart-col">
          <span class="chart-count">${day.count}</span>
          <div class="chart-bar" style="height: ${h}px;" title="${day.key}: ${day.count} Schritte"></div>
          <span class="chart-day">${escapeHtml(day.label)}</span>
        </div>
      `;
    })
    .join('');
}

function bindEvents() {
  $('#brand-home').addEventListener('click', () => {
    renderDiscover();
    switchView('discover');
  });

  $$('.nav-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const view = pill.dataset.view;
      if (view === 'discover') renderDiscover();
      if (view === 'tp') renderTrivialPursuitView();
      if (view === 'stats') renderStatsView();
      switchView(view);
    });
  });

  $('#btn-theme').addEventListener('click', () => {
    const next = store.state.theme === 'dark' ? 'light' : 'dark';
    store.setTheme(next);
    applyTheme(next);
  });

  $('#search-input').addEventListener('input', (e) => {
    appState.searchQuery = e.target.value;
    renderDiscover();
  });

  $('#status-filter').addEventListener('change', (e) => {
    appState.statusFilter = e.target.value;
    renderDiscover();
  });

  $('#btn-hero-primary').addEventListener('click', () => {
    startQuizSession({
      title: 'Täglicher Wissens-Mix',
      questions: collectQuestions(appState.topics, { limit: 8 }),
    });
  });

  $('#btn-hero-tp').addEventListener('click', () => {
    renderTrivialPursuitView();
    switchView('tp');
  });

  $('#btn-tp-match').addEventListener('click', () => startTrivialPursuitMatch(false));
  $('#btn-tp-dach').addEventListener('click', () => startTrivialPursuitMatch(true));

  $('#btn-tp-endless').addEventListener('click', () => {
    startQuizSession({
      title: 'Trivial Pursuit — Großes 18-Fragen-Turnier',
      questions: collectQuestions(appState.topics, { limit: 18 }),
    });
  });

  $('#btn-hero-continue').addEventListener('click', () => {
    if (store.state.lastTopicSlug) openTopicDetail(store.state.lastTopicSlug);
  });

  $('#btn-hero-wrong').addEventListener('click', () => {
    startQuizSession({
      title: 'Fehler gezielt wiederholen',
      questions: collectQuestions(appState.topics, { stepIds: store.state.wrongStepIds, limit: 15 }),
    });
  });

  $('#btn-hero-fav').addEventListener('click', () => {
    startQuizSession({
      title: 'Favoriten-Quiz',
      questions: collectQuestions(appState.topics, { stepIds: store.state.favoriteStepIds, limit: 20 }),
    });
  });

  $('#btn-back-discover').addEventListener('click', () => {
    renderDiscover();
    switchView('discover');
  });

  $('#btn-topic-reset').addEventListener('click', async () => {
    const topic = appState.topicsBySlug[appState.currentTopicSlug];
    if (!topic) return;
    const ok = await openConfirmDialog({
      title: 'Themen-Fortschritt zurücksetzen?',
      message: `Möchtest du wirklich alle Lektionen und Fragen in „${topic.title}“ zurücksetzen?`,
      okLabel: 'Zurücksetzen',
      danger: true,
    });
    if (!ok) return;
    store.resetTopicProgress(topic);
    renderTopicDetail(topic);
    showToast('Fortschritt im Thema zurückgesetzt');
  });

  $('#btn-player-close').addEventListener('click', () => {
    if (appState.player?.topic) {
      openTopicDetail(appState.player.topic.slug);
    } else {
      renderDiscover();
      switchView('discover');
    }
  });

  $('#st-btn-daily').addEventListener('click', () => {
    startQuizSession({
      title: 'Gemischter Wissenstest (10 Fragen)',
      questions: collectQuestions(appState.topics, { limit: 10 }),
    });
  });

  $('#st-btn-wrong').addEventListener('click', () => {
    startQuizSession({
      title: 'Fehler wiederholen',
      questions: collectQuestions(appState.topics, { stepIds: store.state.wrongStepIds, limit: 15 }),
    });
  });

  $('#st-btn-fav').addEventListener('click', () => {
    startQuizSession({
      title: 'Favoriten-Quiz',
      questions: collectQuestions(appState.topics, { stepIds: store.state.favoriteStepIds, limit: 20 }),
    });
  });

  $('#btn-export-progress').addEventListener('click', () => {
    const blob = new Blob([store.exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `knowledge-lernstand-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Lernstand exportiert');
  });

  $('#input-import-progress').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      store.importJson(text);
      applyTheme(store.state.theme);
      renderStatsView();
      showToast('Lernstand erfolgreich importiert');
    } catch {
      showToast('Ungültige JSON-Datei beim Import.', true);
    } finally {
      e.target.value = '';
    }
  });

  $('#btn-reset-all').addEventListener('click', async () => {
    const ok = await openConfirmDialog({
      title: 'Gesamten Lernstand löschen?',
      message: 'Alle erledigten Lektionen, XP, Streak und Favoriten auf diesem Gerät werden unwiderruflich zurückgesetzt.',
      okLabel: 'Alles löschen',
      danger: true,
    });
    if (!ok) return;
    store.resetAll();
    renderStatsView();
    showToast('Gesamter Lernstand zurückgesetzt');
  });

  // Tastaturkürzel im Player
  document.addEventListener('keydown', (e) => {
    if (appState.activeView !== 'player' || !appState.player) return;
    const p = appState.player;
    if (p.index >= p.steps.length) return;
    const step = p.steps[p.index];

    if (e.key === ' ' || e.key === 'Enter') {
      if (step.type === 'fact' || p.answered) {
        e.preventDefault();
        advancePlayer();
      }
      return;
    }

    if (!p.answered && step.type === 'mc' && ['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      const opt = p.stepState?.options?.[idx];
      if (opt) {
        e.preventDefault();
        handleMcSelect(opt.origIdx);
      }
    }
  });
}

async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('./sw.js');
    } catch {
      // SW optional
    }
  }
}

async function init() {
  applyTheme(store.state.theme);
  bindEvents();

  try {
    const catalog = await loadCatalog();
    const topics = await loadAllTopics(catalog);
    appState.catalog = catalog;
    appState.topics = topics;
    appState.topicsBySlug = Object.fromEntries(topics.map((t) => [t.slug, t]));
    appState.categoriesById = Object.fromEntries((catalog.categories || []).map((c) => [c.id, c]));
    renderDiscover();
  } catch (err) {
    $('#topics-grid').innerHTML = `
      <div class="panel" style="grid-column:1/-1;">
        <h3>Fehler beim Laden des Wissens-Katalogs</h3>
        <p class="muted">${escapeHtml(err.message)}</p>
      </div>
    `;
  }

  registerServiceWorker();
}

init();
