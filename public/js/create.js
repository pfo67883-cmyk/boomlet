import {
  $, $$, esc, wireSound, toast, sound, newGameId, getMyGame, saveMyGame,
  themeClass, COVER_THEMES, SHAPES, t
} from './common.js';
import { icon, paintIcons, ICONS } from './icons.js';

wireSound();

const params = new URLSearchParams(window.location.search);
let currentId = params.get('id');
let game = null;
let dirty = false;

/* ----------------------------- state helpers ----------------------------- */
const validTime = (time) => [10, 20, 30, 45].includes(Number(time));
const clampCorrect = (value, length) => Math.min(Math.max(0, Number(value) || 0), Math.max(0, length - 1));

function blankQuestion() {
  return { text: '', media: '', options: ['', '', '', ''], correct: 0, time: 20, explanation: '' };
}

function normalizeQuestion(raw) {
  const options = (Array.isArray(raw?.options) ? raw.options : [])
    .slice(0, 4)
    .map((option) => (typeof option === 'string' ? option : ''));
  while (options.length < 2) options.push('');
  return {
    text: typeof raw?.text === 'string' ? raw.text : '',
    media: typeof raw?.media === 'string' ? raw.media : '',
    options,
    correct: clampCorrect(raw?.correct, options.length),
    time: validTime(raw?.time) ? Number(raw.time) : 20,
    explanation: typeof raw?.explanation === 'string' ? raw.explanation : ''
  };
}

function blankGame() {
  return {
    id: newGameId(),
    title: '',
    emoji: 'dynamite',
    theme: 'galaxy',
    description: '',
    questions: [blankQuestion()],
    createdAt: Date.now(),
    plays: 0
  };
}

/* ----------------------------- elements ----------------------------- */
const titleInput = $('#gameTitle');
const descInput = $('#gameDesc');
const emojiInput = $('#gameEmoji');
const emojiPreview = $('#emojiPreview');
const emojiQuick = $('#emojiQuick');
const themePicker = $('#themePicker');
const questionList = $('#questionList');
const questionCount = $('#questionCount');
const saveState = $('#saveState');
const previewCover = $('#previewCover');
const previewEmoji = $('#previewEmoji');
const previewTitle = $('#previewTitle');
const previewMeta = $('#previewMeta');
const previewDesc = $('#previewDesc');
const previewBadge = $('#previewBadge');

const EMOJI_CHOICES = ['dynamite', 'rocket', 'pizza', 'brain', 'gamepad', 'users', 'film', 'boom', 'trophy', 'globe', 'palette', 'music'];

function setSaveState(kind, label) {
  if (!saveState) return;
  saveState.className = `save-state is-${kind}`;
  saveState.innerHTML = '<span class="save-dot"></span>';
  saveState.append(document.createTextNode(` ${label}`));
  if (previewBadge) {
    previewBadge.textContent = kind === 'saved' ? t('create.saved', 'Saved') : kind === 'dirty' ? t('create.saving', 'Unsaved') : t('create.notSavedState', 'New');
    previewBadge.className = `badge ${kind === 'saved' ? 'badge-green' : kind === 'dirty' ? 'badge-orange' : ''}`;
  }
}

function markDirty() {
  dirty = true;
  setSaveState('dirty', t('create.unsavedChanges', 'Unsaved changes'));
}

/* ----------------------------- details UI ----------------------------- */
function coverIconId(value) {
  return ICONS[value] ? value : 'dynamite';
}
function paintEmoji() {
  const id = coverIconId(game.emoji || 'dynamite');
  if (emojiPreview) emojiPreview.innerHTML = icon(id);
  if (previewEmoji) previewEmoji.innerHTML = icon(id);
}

function paintThemePicker() {
  if (!themePicker) return;
  themePicker.innerHTML = COVER_THEMES.map((theme) => `
    <button type="button" class="theme-choice ${themeClass(theme)}${game.theme === theme ? ' is-selected' : ''}"
      data-theme="${theme}" title="${theme[0].toUpperCase() + theme.slice(1)} cover" aria-label="${theme} cover theme" aria-pressed="${game.theme === theme}"></button>
  `).join('');
}

function updatePreview() {
  if (!previewCover) return;
  const count = game.questions.length;
  const avg = count
    ? Math.round(game.questions.reduce((sum, q) => sum + (validTime(q.time) ? q.time : 20), 0) / count)
    : 20;
  previewCover.className = `preview-cover ${themeClass(game.theme)}`;
  previewTitle.textContent = game.title.trim() || t('create.untitled', 'Untitled game');
  previewDesc.textContent = game.description.trim() || t('create.coverStory', 'Your cover story appears here.');
  previewMeta.textContent = `${count} ${count === 1 ? t('common.question', 'question') : t('common.questions', 'questions')} · ${avg}s avg`;
  paintEmoji();
  if (questionCount) questionCount.textContent = String(count);
}

function fillDetails() {
  titleInput.value = game.title;
  descInput.value = game.description;
  emojiInput.value = game.emoji;
  paintThemePicker();
  updatePreview();
}

/* ----------------------------- questions UI ----------------------------- */
function questionCard(question, index) {
  const answerRows = question.options.map((option, i) => `
    <div class="answer-row">
      <button type="button" class="answer-mark ${i < 4 ? `ans-${i}` : 'ans-3'}${question.correct === i ? ' is-correct' : ''}"
        data-mark="${i}" title="Mark answer ${i + 1} as correct" aria-label="Mark answer ${i + 1} as correct" aria-pressed="${question.correct === i}">
        ${SHAPES[Math.min(3, i)]}
      </button>
      <input class="field answer-input${question.correct === i ? ' is-correct-input' : ''}"
        data-answer="${i}" value="${esc(option)}" maxlength="70" autocomplete="off"
        placeholder="Answer ${i + 1}" aria-label="Answer ${i + 1}">
      ${question.options.length > 2 ? `<button type="button" class="answer-remove" data-remove="${i}" title="Remove answer ${i + 1}" aria-label="Remove answer ${i + 1}">${icon('close')}</button>` : ''}
    </div>
  `).join('');

  return `
    <article class="question-card" data-index="${index}">
      <div class="q-top">
        <span class="q-number"><b>${index + 1}</b> ${t('create.questionWord', 'Question')}</span>
        <div class="q-tools">
          <button type="button" class="q-tool" data-act="up" title="Move up" aria-label="Move question up" ${index === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="q-tool" data-act="down" title="Move down" aria-label="Move question down" ${index === game.questions.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" class="q-tool" data-act="dup" title="Duplicate question" aria-label="Duplicate question">⧉</button>
          <button type="button" class="q-tool danger" data-act="del" title="Delete question" aria-label="Delete question">${icon('trash')}</button>
        </div>
      </div>

      <div class="form-group">
        <label class="field-label" for="q-text-${index}">Question</label>
        <textarea id="q-text-${index}" class="field q-prompt" data-field="text" maxlength="200" rows="2"
          placeholder="What is the powerhouse of the cell?">${esc(question.text)}</textarea>
      </div>

      <div class="q-subgrid">
        <div class="form-group">
          <label class="field-label" for="q-media-${index}">Emoji or image URL <small>optional</small></label>
          <input id="q-media-${index}" class="field" data-field="media" maxlength="320" autocomplete="off"
            placeholder="flask or https://…" value="${esc(question.media)}">
        </div>
        <div class="form-group">
          <label class="field-label" for="q-time-${index}">Timer</label>
          <select id="q-time-${index}" class="field" data-field="time">
            ${[10, 20, 30, 45].map((t) => `<option value="${t}"${question.time === t ? ' selected' : ''}>${t} seconds</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="answers-label">
        ${t('create.answersLabel', 'Answers')}
        <span>${t('create.tapShape', 'tap a shape to mark the correct one')}</span>
      </div>
      <div class="answer-list">${answerRows}</div>
      ${question.options.length < 4 ? `<button type="button" class="add-answer-btn" data-add-answer>+ ${t('create.addAnswer', 'Add answer')}</button>` : ''}

      <details class="q-more"${question.explanation ? ' open' : ''}>
        <summary>Fun fact shown after the reveal <span>optional</span></summary>
        <textarea class="field" data-field="explanation" maxlength="220" rows="2"
          placeholder="Add a little context for the big reveal…">${esc(question.explanation)}</textarea>
      </details>
    </article>
  `;
}

function renderQuestions({ focusIndex = null } = {}) {
  if (!questionList) return;
  questionList.innerHTML = game.questions.map(questionCard).join('');
  updatePreview();
  setSaveState(dirty ? 'dirty' : currentId ? 'saved' : 'new', dirty ? t('create.unsavedChanges', 'Unsaved changes') : currentId ? t('create.saved', 'Saved') : t('create.notSaved', 'Not saved yet'));

  if (focusIndex != null) {
    window.requestAnimationFrame(() => {
      const card = questionList.querySelector(`.question-card[data-index="${focusIndex}"]`);
      if (!card) return;
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const prompt = card.querySelector('.q-prompt');
      window.setTimeout(() => prompt?.focus({ preventScroll: true }), 350);
    });
  }
}

function refreshCorrectStyles(card, question) {
  $$('.answer-mark', card).forEach((button, i) => {
    const isCorrect = i === question.correct;
    button.classList.toggle('is-correct', isCorrect);
    button.setAttribute('aria-pressed', String(isCorrect));
  });
  $$('.answer-input', card).forEach((input, i) => {
    input.classList.toggle('is-correct-input', i === question.correct);
  });
}

/* ----------------------------- interactions ----------------------------- */
function syncFieldsFromDom() {
  game.title = titleInput.value;
  game.description = descInput.value;
  updatePreview();
  markDirty();
}

titleInput?.addEventListener('input', syncFieldsFromDom);
descInput?.addEventListener('input', syncFieldsFromDom);

emojiInput?.addEventListener('input', () => {
  const cleaned = emojiInput.value.trim().slice(0, 24);
  if (emojiInput.value !== cleaned) emojiInput.value = cleaned;
  game.emoji = cleaned || 'dynamite';
  paintEmoji();
  updatePreview();
  markDirty();
});

if (emojiQuick) {
  emojiQuick.innerHTML = EMOJI_CHOICES.map(
    (id) => `<button type="button" data-emoji="${id}" title="Use ${id}" aria-label="Use ${id}">${icon(id)}</button>`
  ).join('');
  emojiQuick.addEventListener('click', (event) => {
    const button = event.target.closest('[data-emoji]');
    if (!button) return;
    game.emoji = button.dataset.emoji;
    emojiInput.value = game.emoji;
    paintEmoji();
    updatePreview();
    markDirty();
    sound.pop();
  });
}

themePicker?.addEventListener('click', (event) => {
  const button = event.target.closest('[data-theme]');
  if (!button) return;
  game.theme = button.dataset.theme;
  paintThemePicker();
  updatePreview();
  markDirty();
  sound.click();
});

if (questionList) {
  questionList.addEventListener('click', (event) => {
    const target = event.target;
    const card = target.closest('.question-card');
    if (!card) return;
    const index = Number(card.dataset.index);
    const question = game.questions[index];
    if (!question) return;

    const tool = target.closest('[data-act]');
    if (tool) {
      const action = tool.dataset.act;
      if (action === 'up' && index > 0) {
        [game.questions[index - 1], game.questions[index]] = [game.questions[index], game.questions[index - 1]];
        renderQuestions();
        markDirty();
        sound.click();
      } else if (action === 'down' && index < game.questions.length - 1) {
        [game.questions[index + 1], game.questions[index]] = [game.questions[index], game.questions[index + 1]];
        renderQuestions();
        markDirty();
        sound.click();
      } else if (action === 'dup') {
        if (game.questions.length >= 30) {
          toast(t('create.maxQ', '30 questions is the maximum. Save some chaos for next time!'), { icon: 'warning' });
          return;
        }
        const copy = {
          ...question,
          options: [...question.options],
          explanation: question.explanation
        };
        game.questions.splice(index + 1, 0, copy);
        renderQuestions();
        markDirty();
        sound.pop();
      } else if (action === 'del') {
        if (game.questions.length === 1) {
          toast(t('create.needOneQ', 'A game needs at least one question.'), { icon: 'warning', tone: 'bad' });
          return;
        }
        game.questions.splice(index, 1);
        renderQuestions();
        markDirty();
        sound.click();
      }
      return;
    }

    const mark = target.closest('[data-mark]');
    if (mark) {
      question.correct = Number(mark.dataset.mark);
      refreshCorrectStyles(card, question);
      markDirty();
      sound.pop();
      return;
    }

    const remove = target.closest('[data-remove]');
    if (remove) {
      if (question.options.length <= 2) return;
      const removeIndex = Number(remove.dataset.remove);
      question.options.splice(removeIndex, 1);
      if (question.correct === removeIndex) question.correct = 0;
      else if (question.correct > removeIndex) question.correct -= 1;
      renderQuestions();
      markDirty();
      sound.click();
      return;
    }

    if (target.closest('[data-add-answer]')) {
      if (question.options.length >= 4) return;
      question.options.push('');
      renderQuestions();
      markDirty();
      sound.pop();
    }
  });

  const onEdit = (event) => {
    const target = event.target;
    const card = target.closest('.question-card');
    if (!card) return;
    const index = Number(card.dataset.index);
    const question = game.questions[index];
    if (!question) return;
    if (target.matches('[data-field]')) {
      const field = target.dataset.field;
      if (field === 'time') question.time = Number(target.value) || 20;
      else if (field === 'explanation') question.explanation = target.value;
      else if (field === 'text') question.text = target.value;
      else if (field === 'media') question.media = target.value;
      else return;
    } else if (target.matches('[data-answer]')) {
      question.options[Number(target.dataset.answer)] = target.value;
    } else {
      return;
    }
    markDirty();
    updatePreview();
  };

  questionList.addEventListener('input', onEdit);
  questionList.addEventListener('change', onEdit);
}

/* ----------------------------- add questions ----------------------------- */
function addQuestion() {
  if (game.questions.length >= 30) {
    toast(t('create.maxQ2', '30 questions is the maximum for one game.'), { icon: 'warning' });
    return;
  }
  game.questions.push(blankQuestion());
  renderQuestions({ focusIndex: game.questions.length - 1 });
  markDirty();
  sound.pop();
}

$('#addQuestion')?.addEventListener('click', addQuestion);
$('#addQuestionBottom')?.addEventListener('click', addQuestion);

/* ----------------------------- validation & save ----------------------------- */
function collectIssues() {
  const issues = [];
  if (!game.title.trim()) {
    issues.push({ message: t('create.needTitle', 'Give your game a title first.'), element: titleInput });
  }
  game.questions.forEach((question, index) => {
    const card = questionList?.querySelector(`.question-card[data-index="${index}"]`);
    if (!question.text.trim()) {
      issues.push({ message: t('create.needPrompt', `Question ${index + 1} needs a prompt.`).replace('{n}', index + 1), element: card?.querySelector('.q-prompt') });
    }
    const filled = question.options.map((option, i) => ({ text: option.trim(), index: i })).filter((entry) => entry.text);
    if (filled.length < 2) {
      issues.push({ message: t('create.needAnswers', `Question ${index + 1} needs at least two answers.`).replace('{n}', index + 1), element: card });
    } else if (!question.options[question.correct]?.trim()) {
      issues.push({ message: t('create.needCorrect', `Question ${index + 1}: mark a filled answer as the correct one.`).replace('{n}', index + 1), element: card });
    } else {
      const values = filled.map((entry) => entry.text.toLowerCase());
      if (new Set(values).size !== values.length) {
        issues.push({ message: t('create.dupAnswers', `Question ${index + 1} has duplicate answers.`).replace('{n}', index + 1), element: card });
      }
    }
  });
  return issues;
}

function highlightIssue(element) {
  if (!element) return;
  element.classList.add(element.classList.contains('question-card') ? 'has-error' : 'field-error');
  element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (typeof element.focus === 'function' && ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName)) {
    element.focus({ preventScroll: true });
  }
  window.setTimeout(() => {
    element.classList.remove('has-error', 'field-error');
  }, 2400);
}

function compactQuestions() {
  game.title = game.title.trim();
  game.description = game.description.trim();
  game.emoji = coverIconId(game.emoji || 'dynamite');
  game.questions = game.questions.map((question) => {
    const entries = question.options.map((option, index) => ({
      text: option.trim(),
      correct: index === question.correct
    })).filter((entry) => entry.text);
    const correct = Math.max(0, entries.findIndex((entry) => entry.correct));
    return {
      text: question.text.trim(),
      media: question.media.trim(),
      options: entries.map((entry) => entry.text),
      correct,
      time: validTime(question.time) ? Number(question.time) : 20,
      explanation: question.explanation.trim()
    };
  });
}

function saveGame({ quiet = false, goHost = false } = {}) {
  const issues = collectIssues();
  if (issues.length) {
    highlightIssue(issues[0].element);
    toast(issues[0].message, { icon: 'warning', tone: 'bad' });
    sound.wrong();
    return false;
  }
  compactQuestions();
  const record = saveMyGame({ ...game });
  currentId = record.id;
  window.history.replaceState(null, '', `/create?id=${encodeURIComponent(currentId)}`);
  titleInput.value = game.title;
  descInput.value = game.description;
  emojiInput.value = game.emoji;
  dirty = false;
  renderQuestions();
  fillDetails();
  setSaveState('saved', 'Saved just now');
  if (!quiet) toast(t('create.savedBoom', 'Game saved. Ready to blow up!'), { icon: 'save', tone: 'good' });
  if (goHost) {
    window.location.href = `/host?id=${encodeURIComponent(currentId)}`;
  }
  return true;
}

$('#saveTop')?.addEventListener('click', () => saveGame());
$('#saveMobile')?.addEventListener('click', () => saveGame());
$('#hostPreview')?.addEventListener('click', () => saveGame({ quiet: true, goHost: true }));
$('#saveHostTop')?.addEventListener('click', () => saveGame({ goHost: true }));
$('#saveHostMobile')?.addEventListener('click', () => saveGame({ quiet: true, goHost: true }));

document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
    event.preventDefault();
    saveGame();
  }
});

window.addEventListener('beforeunload', (event) => {
  if (!dirty) return;
  event.preventDefault();
  event.returnValue = '';
});

window.addEventListener('boomlet:lang', () => {
  renderQuestions();
  updatePreview();
  setSaveState(dirty ? 'dirty' : currentId ? 'saved' : 'new', dirty ? t('create.unsavedChanges', 'Unsaved changes') : currentId ? t('create.saved', 'Saved') : t('create.notSaved', 'Not saved yet'));
});

/* ----------------------------- boot ----------------------------- */
function boot() {
  if (currentId) {
    const existing = getMyGame(currentId);
    if (existing) {
      game = {
        ...existing,
        title: typeof existing.title === 'string' ? existing.title : '',
        description: typeof existing.description === 'string' ? existing.description : '',
        emoji: coverIconId(typeof existing.emoji === 'string' ? existing.emoji : 'dynamite'),
        theme: COVER_THEMES.includes(existing.theme) ? existing.theme : 'galaxy',
        questions: (Array.isArray(existing.questions) && existing.questions.length ? existing.questions : [blankQuestion()]).map(normalizeQuestion)
      };
      fillDetails();
      dirty = false;
      renderQuestions();
      setSaveState('saved', 'Saved');
      return;
    }
    toast(t('create.notFound', 'That game was not found on this device. Starting a new one.'), { icon: 'search', tone: 'bad' });
    currentId = null;
  }
  game = blankGame();
  fillDetails();
  dirty = false;
  renderQuestions();
  setSaveState('new', 'Not saved yet');
}

boot();
