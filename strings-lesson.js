/* Занятие 11. Строки — цикл 1.
   Использует существующие CodeMirror, Skulpt, терминал, автопроверку и сохранение сайта. */
(function () {
  'use strict';

  const LESSON_ID = 11;
  const EXPERIMENT_KEY = '11-exp1';
  const EXPERIMENT_CODE =
    "s = 'Python'\n" +
    "print('Длина:', len(s))\n" +
    "print('Первый символ:', s[0])\n" +
    "print('Последний символ:', s[-1])\n" +
    "print('Склеивание:', s + '!')\n" +
    "print('Повторение:', s * 2)\n" +
    "print('Есть ли th?', 'th' in s)\n";

  const lesson11Tasks = [
    {
      id: 1,
      title: 'Задача 1. Найти запятую',
      level: 'base',
      stars: '',
      short: 'Используя индексатор, выведи символ запятой из заданной строки.',
      problem:
        'Используя индексатор, дополни приведённый код так, чтобы он вывел символ запятой.\n\n' +
        's = "In 2010, someone paid 10k Bitcoin for two pizzas."\n\n' +
        'Выведи только запятую. Не используй поиск по строке.',
      examples: 'Ожидаемый результат: ,',
      starter: 's = "In 2010, someone paid 10k Bitcoin for two pizzas."\n',
      hint: 'Первый символ имеет индекс 0. Посчитай, сколько символов находится перед запятой.',
      theory: 'Индексация строки начинается с нуля. Для получения одного символа используй квадратные скобки и индекс.',
      tests: [{ input: [], expected: ',' }]
    },
    {
      id: 2,
      title: 'Задача 2. Найти символ w',
      level: 'base',
      stars: '',
      short: 'Используя индексатор, выведи символ w из заданной строки.',
      problem:
        'Используя индексатор, дополни приведённый код так, чтобы он вывел символ w.\n\n' +
        's = "In 2010, someone paid 10k Bitcoin for two pizzas."\n\n' +
        'Выведи только символ w. Не используй поиск по строке.',
      examples: 'Ожидаемый результат: w',
      starter: 's = "In 2010, someone paid 10k Bitcoin for two pizzas."\n',
      hint: 'Символ w находится в слове two. Посчитай его индекс от начала всей строки.',
      theory: 'Чтобы получить символ, обратись к строке по индексу: s[индекс].',
      unlockAfterKeys: ['11-1'],
      tests: [{ input: [], expected: 'w' }]
    },
    {
      id: 5,
      title: 'Задача 5. ФИО',
      level: 'hard',
      stars: '⭐⭐⭐',
      optional: true,
      short: 'Получи инициалы по трём введённым строкам.',
      problem:
        'На вход программе подаются три строки: имя, фамилия и отчество (именно в таком порядке). ' +
        'Напиши программу, которая выводит инициалы человека.\n\n' +
        'Формат входных данных: три строки, каждая на отдельной строке.\n\n' +
        'Важно: по примерам в тестах инициалы выводятся в порядке «фамилия → имя → отчество», без пробелов.\n\n' +
        'Пример:\nТимур\nГуев\nАсхарбекович\n\n' +
        'Результат:\nГТА',
      examples: 'Тимур / Гуев / Асхарбекович → ГТА',
      starter: '',
      hint: 'Считай три строки через input(). Для получения первой буквы используй индекс [0]. Вспомни порядок вывода из примера.',
      theory: 'input() возвращает строку. Первый символ строки можно получить с помощью индекса [0].',
      unlockAfterKeys: ['11-1', '11-2'],
      tests: [
        { input: ['Тимур', 'Гуев', 'Асхарбекович'], expected: 'ГТА' },
        { input: ['Светлана', 'Гергиева', 'Георгиевна'], expected: 'ГСГ' },
        { input: ['Лариса', 'Гуева', 'Асхарбековна'], expected: 'ГЛА' },
        { input: ['Dfjdgdk', 'Rdsfjsdjkf', 'Odsjkfhsdk'], expected: 'RDO' }
      ]
    }
  ];

  if (!lessons.some(function (item) { return Number(item.id) === LESSON_ID; })) {
    const lesson = {
      id: LESSON_ID,
      title: 'Занятие 11',
      status: 'published',
      accessDefault: false,
      subtitle: 'Строки: работа с текстом и обработка строк',
      tasks: lesson11Tasks,
      theory: [
        ['Строка', 'Строка — текст в одинарных или двойных кавычках. Пустая строка записывается как пустые кавычки. input() возвращает строку.'],
        ['Длина и операции', 'len() определяет длину строки. Оператор + объединяет строки, * повторяет строку, in проверяет наличие подстроки.'],
        ['Индексация', 'Первый символ имеет индекс 0, последний — индекс -1. Для обращения к символу используются квадратные скобки.']
      ]
    };
    lessons.push(lesson);
    lesson11Tasks.forEach(function (task, index) {
      task.lessonId = LESSON_ID;
      task.order = index + 1;
      task.diagnostics = {};
      task.key = LESSON_ID + '-' + task.id;
      allTasks.push(task);
    });
  }
  lessons.sort(function (a, b) { return Number(a.id) - Number(b.id); });
  allTasks.sort(function (a, b) {
    return Number(a.lessonId) - Number(b.lessonId) || Number(a.order || 0) - Number(b.order || 0);
  });

  state.openLessons = state.openLessons || {};
  if (state.openLessons[LESSON_ID] === undefined) {
    state.openLessons[LESSON_ID] = false;
    saveState();
  }

  let cachedProgressKey = '';
  let cachedProgress = {};

  function progressKey() {
    const identity = authSession && authSession.accountId
      ? String(authSession.accountId)
      : (authSession && authSession.role ? String(authSession.role) : 'preview');
    return 'python_strings_lesson11_progress_v1_' + identity;
  }

  function getProgress() {
    const key = progressKey();
    if (key !== cachedProgressKey) {
      cachedProgressKey = key;
      try {
        cachedProgress = JSON.parse(localStorage.getItem(key) || '{}') || {};
      } catch (error) {
        cachedProgress = {};
      }
    }
    return cachedProgress;
  }

  function saveProgress() {
    const key = progressKey();
    if (key !== cachedProgressKey) {
      cachedProgressKey = key;
      try {
        cachedProgress = JSON.parse(localStorage.getItem(key) || '{}') || {};
      } catch (error) {
        cachedProgress = {};
      }
    }
    localStorage.setItem(key, JSON.stringify(cachedProgress));
  }

  function isStudent() {
    return !!(authSession && authSession.role === 'student');
  }

  function canOpenStep(step, p) {
    if (!isStudent()) return true;
    if (step === 1) return true;
    if (step === 2) return !!p.theoryDone;
    if (step === 3) return !!p.experimentDone;
    if (step === 4) return !!p.quizDone;
    return false;
  }

  function stepperHtml(step, p) {
    const labels = [
      ['1', 'Теория'],
      ['2', 'Эксперимент'],
      ['3', 'Повторение'],
      ['4', 'Задачи']
    ];
    return '<div class="strings-stepper">' + labels.map(function (item, index) {
      const number = index + 1;
      const active = number === step ? ' active' : '';
      const done = (number === 1 && p.theoryDone) ||
        (number === 2 && p.experimentDone) ||
        (number === 3 && p.quizDone);
      const disabled = canOpenStep(number, p) ? '' : ' disabled';
      return '<button type="button" class="strings-step' + active + (done ? ' done' : '') +
        '" data-strings-step="' + number + '"' + disabled + '><strong>' + item[0] +
        '</strong><span>' + item[1] + '</span></button>';
    }).join('') + '</div>';
  }

  function theoryStepHtml() {
    const code1 = "name = 'Аня'\ncity = \"Москва\"\nempty = ''\ntext = input()";
    const code2 = "s = 'Python'\nprint(len(s))";
    const code3 = "s = 'Py'\nprint(s + 'thon')\nprint(s * 3)\nprint('Py' in s)";
    const code4 = "s = 'Python'\nprint(s[0])   # P\nprint(s[-1])  # n";
    return '<div class="strings-lesson">' +
      '<p class="strings-lead">Строка — это текст. Сегодня научимся получать отдельные символы и работать с текстом.</p>' +
      '<div class="strings-card-grid">' +
        '<article class="strings-theory-card"><h4>1. Что такое строка?</h4>' +
          '<p>Строку записывают в одинарных или двойных кавычках. Пустая строка — это <code>\'\'</code>.</p>' +
          '<pre class="strings-code">' + escapeHtml(code1) + '</pre>' +
          '<p class="strings-muted">Важно: input() возвращает текст (тип str), даже если пользователь вводит число.</p></article>' +
        '<article class="strings-theory-card"><h4>2. Длина строки</h4>' +
          '<p>Функция <code>len()</code> считает количество символов.</p>' +
          '<pre class="strings-code">' + escapeHtml(code2) + '</pre>' +
          '<p class="strings-muted">Для строки Python результат будет 6. У пустой строки длина равна 0.</p></article>' +
        '<article class="strings-theory-card"><h4>3. Операции со строками</h4>' +
          '<p><code>+</code> — соединяет строки. <code>*</code> — повторяет. <code>in</code> — проверяет, есть ли часть текста внутри строки.</p>' +
          '<pre class="strings-code">' + escapeHtml(code3) + '</pre></article>' +
        '<article class="strings-theory-card"><h4>4. Индексация</h4>' +
          '<p>У каждого символа есть номер — индекс. Счёт начинается с нуля.</p>' +
          '<pre class="strings-code">' + escapeHtml(code4) + '</pre>' +
          '<p class="strings-muted">Первый символ — [0], последний — [-1]. Несуществующий индекс вызывает IndexError.</p></article>' +
      '</div>' +
      '<div class="strings-callout"><strong>Запомни:</strong> строка — это последовательность символов. К каждому символу можно обратиться по его индексу.</div>' +
      '</div>';
  }

  function experimentStepHtml(p) {
    return '<div class="strings-lesson">' +
      '<p class="strings-lead">Теперь не просто смотри на код — меняй его и запускай в настоящем терминале сайта.</p>' +
      '<article class="strings-theory-card"><h4>Исходная программа</h4>' +
        '<pre class="strings-code">' + escapeHtml(EXPERIMENT_CODE) + '</pre>' +
        '<ol class="strings-experiment-list">' +
          '<li>Замени слово <code>Python</code> на своё имя или другое слово из нескольких букв.</li>' +
          '<li>Добавь вывод третьего символа: <code>s[2]</code>.</li>' +
          '<li>Добавь вывод предпоследнего символа: <code>s[-2]</code>.</li>' +
          '<li>Попробуй обратиться к <code>s[20]</code>. Посмотри, какая ошибка появится.</li><li>Удали эту строку и запусти программу ещё раз без ошибки.</li>' +
        '</ol>' +
        '<p class="strings-muted">Код эксперимента сохранится отдельно от решений задач. Редактор и терминал — те же, что используются на остальных занятиях.</p>' +
      '</article>' +
      '<div class="strings-callout">' + (p.experimentDone
        ? 'Эксперимент выполнен. Можно повторить его или перейти к вопросам.'
        : 'Чтобы перейти дальше, измени программу и хотя бы один раз успешно запусти её.') + '</div>' +
      '<div class="strings-actions"><button type="button" class="strings-btn" id="stringsOpenExperiment">⌨️ Открыть редактор и терминал</button></div>' +
      '</div>';
  }

  function quizStepHtml(p) {
    const doneText = p.quizDone
      ? '<div class="strings-callout"><strong>Повторение пройдено:</strong> ' +
        String(p.quizScore || 0) + ' из ' + String(p.quizTotal || 2) + ' правильных ответов.</div>'
      : '<p class="strings-muted">Впиши результат выполнения программы в поле. После проверки увидишь правильный ответ и объяснение.</p>';
    return '<div class="strings-lesson">' +
      '<p class="strings-lead">Проверь, понял ли ты индексацию и операции над строками. Сначала попробуй решить самостоятельно.</p>' +
      '<article class="strings-theory-card"><h4>Вопрос 1</h4>' +
        '<pre class="strings-code">s = \'abcdefg\'\nprint(s[0] + s[2] + s[4] + s[6])</pre>' +
        '<p>Какие символы будут соединены?</p></article>' +
      '<article class="strings-theory-card"><h4>Вопрос 2</h4>' +
        '<pre class="strings-code">s = \'abcdefg\'\nprint(s[0]*3 + s[-1]*3 + s[3]*2 + s[3]*2)</pre>' +
        '<p>Что получится после повторения и объединения символов?</p></article>' +
      doneText +
      '<div class="strings-actions"><button type="button" class="strings-btn" id="stringsStartQuiz">' +
        (p.quizDone ? '↻ Пройти вопросы ещё раз' : '🧠 Начать повторение') + '</button></div>' +
      '</div>';
  }

  function taskCardHtml(key, title, description, extra) {
    const task = allTasks.find(function (item) { return item.key === key; });
    if (!task) return '';
    const solved = taskCompletionConfirmed(task);
    const available = taskIsAvailable(task);
    const statusText = solved ? '✓ Решена' : (available ? 'Можно открыть' : 'Откроется после предыдущих этапов');
    return '<article class="strings-task">' +
      '<div class="strings-task-head"><strong>' + title + '</strong>' +
      '<span class="strings-task-status' + (solved ? ' done' : '') + '">' + statusText + '</span></div>' +
      '<p>' + description + '</p>' +
      '<button type="button" class="strings-btn' + (extra ? ' secondary' : '') +
      '" data-strings-task="' + key + '"' + (available ? '' : ' disabled') + '>' +
      (solved ? 'Открыть решение' : (extra ? 'Дополнительная задача' : 'Решить задачу')) + '</button>' +
      '</article>';
  }

  function tasksStepHtml() {
    const mainDone = ['11-1', '11-2'].filter(function (key) {
      const task = allTasks.find(function (item) { return item.key === key; });
      return task && taskCompletionConfirmed(task);
    }).length;
    const extraTask = allTasks.find(function (item) { return item.key === '11-5'; });
    const extraDone = extraTask && taskCompletionConfirmed(extraTask);
    return '<div class="strings-lesson">' +
      '<p class="strings-lead">Теперь напиши программы самостоятельно. Для запуска и проверки используется обычный редактор Python и терминал сайта.</p>' +
      '<div class="strings-progress-line"><strong>Основные задачи: ' + mainDone + ' / 2</strong></div>' +
      '<h4 class="strings-section-title">Основные задачи — обязательные</h4>' +
      '<div class="strings-task-list">' +
        taskCardHtml('11-1', '№1. Найти запятую', 'Получи запятую из заданной строки с помощью индекса.', false) +
        taskCardHtml('11-2', '№2. Найти символ w', 'Найди индекс символа w и выведи этот символ.', false) +
      '</div>' +
      '<h4 class="strings-section-title strings-extra-title">Дополнительная задача</h4>' +
      '<div class="strings-task-list">' +
        taskCardHtml('11-5', '№5. ФИО', 'Считай имя, фамилию и отчество. Выведи инициалы в порядке фамилия, имя, отчество.', true) +
      '</div>' +
      '<p class="strings-muted">Дополнительная задача не блокирует переход к следующему учебному циклу.</p>' +
      (extraDone ? '<div class="strings-callout">Дополнительная задача тоже решена. Отличная работа!</div>' : '') +
      '</div>';
  }

  function footerHtml(step, p) {
    if (step === 1) {
      return '<div class="strings-footer"><span class="strings-muted">Шаг 1 из 4</span>' +
        '<button type="button" class="strings-btn" id="stringsNextStep">Перейти к эксперименту →</button></div>';
    }
    if (step === 2) {
      return '<div class="strings-footer"><button type="button" class="strings-btn secondary" data-strings-step="1">← Назад</button>' +
        '<button type="button" class="strings-btn" id="stringsNextStep"' + (p.experimentDone ? '' : ' disabled') + '>К вопросам →</button></div>';
    }
    if (step === 3) {
      return '<div class="strings-footer"><button type="button" class="strings-btn secondary" data-strings-step="2">← Назад</button>' +
        '<button type="button" class="strings-btn" id="stringsNextStep"' + (p.quizDone ? '' : ' disabled') + '>К задачам →</button></div>';
    }
    return '<div class="strings-footer"><button type="button" class="strings-btn secondary" data-strings-step="1">Вернуться к теории</button>' +
      '<span class="strings-muted">Основные задачи обязательны, дополнительная — по желанию.</span></div>';
  }

  function openStringsLesson(requestedStep) {
    const p = getProgress();
    let step = Number(requestedStep || p.currentStep || 1);
    if (!Number.isFinite(step) || step < 1 || step > 4) step = 1;
    if (!canOpenStep(step, p)) {
      step = !p.theoryDone ? 1 : (!p.experimentDone ? 2 : 3);
    }
    p.currentStep = step;
    saveProgress();
    if (typeof window.renderNav === 'function') window.renderNav();

    const content = step === 1 ? theoryStepHtml()
      : step === 2 ? experimentStepHtml(p)
      : step === 3 ? quizStepHtml(p)
      : tasksStepHtml();

    modalTitle.textContent = 'Занятие 11 · Строки';
    modalBody.innerHTML =
      '<div class="strings-lesson-shell">' +
        stepperHtml(step, p) +
        content +
        footerHtml(step, p) +
      '</div>';
    if (theoryModal) theoryModal.classList.add('strings-modal');
    openModal(theoryModal);

    modalBody.querySelectorAll('[data-strings-step]').forEach(function (button) {
      button.onclick = function () { openStringsLesson(Number(button.dataset.stringsStep)); };
    });

    const next = document.getElementById('stringsNextStep');
    if (next) {
      next.onclick = function () {
        const current = getProgress();
        if (step === 1) {
          current.theoryDone = true;
          current.currentStep = 2;
        } else if (step === 2 && current.experimentDone) {
          current.currentStep = 3;
        } else if (step === 3 && current.quizDone) {
          current.currentStep = 4;
        } else if (step === 4) {
          current.currentStep = 1;
        }
        saveProgress();
        openStringsLesson(current.currentStep);
      };
    }

    const experimentButton = document.getElementById('stringsOpenExperiment');
    if (experimentButton) experimentButton.onclick = openStringsExperiment;

    const quizButton = document.getElementById('stringsStartQuiz');
    if (quizButton) quizButton.onclick = function () {
      closeModal(theoryModal);
      openQuiz(null, LESSON_ID);
    };

    modalBody.querySelectorAll('[data-strings-task]').forEach(function (button) {
      button.onclick = function () {
        const key = button.dataset.stringsTask;
        closeModal(theoryModal);
        selectTask(key);
      };
    });
  }

  function ensureReturnButton() {
    let button = document.getElementById('stringsReturnButton');
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.id = 'stringsReturnButton';
      button.className = 'strings-return-button';
      button.textContent = '← Вернуться к уроку';
      const card = document.getElementById('editorCard');
      if (card) card.insertBefore(button, card.firstChild);
    }
    button.hidden = false;
    button.onclick = function () {
      const p = getProgress();
      if (!p.experimentRan) {
        showStatus('warning', 'Сначала запусти программу в терминале и посмотри на результат. После этого можно вернуться к уроку.');
        return;
      }
      p.experimentDone = true;
      p.currentStep = 3;
      saveProgress();
      button.hidden = true;
      state.currentKey = '11-1';
      saveState();
      leaveFreeTerminal();
      openStringsLesson(3);
    };
    return button;
  }

  function openStringsExperiment() {
    if (!lessonIsVisibleForCurrentStudent(LESSON_ID)) {
      showStatus('warning', 'Преподаватель пока не открыл это занятие.');
      return;
    }
    const p = getProgress();
    if (!p.experimentDone) {
      p.experimentRan = false;
      saveProgress();
    }
    closeModal(theoryModal);
    openFreeTerminal(LESSON_ID);
    freeTerminalLesson = EXPERIMENT_KEY;
    if (typeof freeTerminalCodes[EXPERIMENT_KEY] !== 'string') {
      freeTerminalCodes[EXPERIMENT_KEY] = EXPERIMENT_CODE;
    }
    state.freeTerminalCodes = freeTerminalCodes;
    saveState();
    editor.setValue(freeTerminalCodes[EXPERIMENT_KEY]);
    lessonBadge.textContent = 'ЗАНЯТИЕ 11 · ЭКСПЕРИМЕНТ';
    taskTitle.textContent = 'Эксперимент: знакомство со строкой';
    taskShort.textContent = 'Измени код, запусти его и проверь, как работают длина, индексы и операции со строками.';
    ensureReturnButton();
    editor.focus();
  }

  window.lesson11QuizQuestions = [
    {
      type: 'text',
      q: 'Что покажет приведённый ниже код?',
      code: "s = 'abcdefg'\nprint(s[0] + s[2] + s[4] + s[6])",
      answer: 'aceg',
      why: 'Берём символы с индексами 0, 2, 4 и 6: a, c, e, g. Оператор + соединяет их в строку aceg.'
    },
    {
      type: 'text',
      q: 'Что покажет приведённый ниже код?',
      code: "s = 'abcdefg'\nprint(s[0]*3 + s[-1]*3 + s[3]*2 + s[3]*2)",
      answer: 'aaagggdddd',
      why: 'Первый символ повторяется три раза: aaa. Последний — три раза: ggg. Символ с индексом 3 — d, он повторяется четыре раза: dddd. Всё объединяется в aaagggdddd.'
    }
  ];

  window.answerQuizText = function (rawAnswer) {
    if (quizState.answered) return;
    const question = activeQuizQuestions[quizState.index];
    if (!question || question.type !== 'text') return;
    const answer = String(rawAnswer == null ? '' : rawAnswer).trim();
    if (!answer) {
      const input = document.getElementById('quizTextAnswer');
      if (input) input.focus();
      return;
    }
    const correct = answer === String(question.answer);
    quizState.answered = true;
    quizState.answers[quizState.index] = answer;
    if (correct) quizState.score++;
    const input = document.getElementById('quizTextAnswer');
    const submit = document.getElementById('quizTextSubmit');
    if (input) input.disabled = true;
    if (submit) submit.disabled = true;
    const feedback = document.getElementById('quizFeedback');
    feedback.hidden = false;
    feedback.className = 'quiz-feedback ' + (correct ? 'correct' : 'wrong');
    feedback.innerHTML = (correct ? '✓ Правильно!' : '✗ Пока неверно.') +
      '<div class="quiz-correct-answer">Правильный ответ: ' + escapeHtml(question.answer) + '</div>' +
      '<div>' + escapeHtml(question.why) + '</div>';
    document.getElementById('quizScoreText').textContent = quizScoreLabel();
    const next = document.getElementById('quizNextButton');
    if (quizState.index < activeQuizQuestions.length - 1) {
      next.disabled = false;
      next.textContent = 'Следующий вопрос →';
    } else {
      next.disabled = false;
      next.textContent = 'Показать итог';
    }
  };

  const baseRenderNav = renderNav;
  window.renderNav = function () {
    lessons.sort(function (a, b) { return Number(a.id) - Number(b.id); });
    allTasks.sort(function (a, b) {
      return Number(a.lessonId) - Number(b.lessonId) || Number(a.order || 0) - Number(b.order || 0);
    });
    if (state.openLessons[LESSON_ID] === undefined) { state.openLessons[LESSON_ID] = true; saveState(); }
    baseRenderNav();
    const nav = document.getElementById('lessonNav');
    if (!nav) return;
    const item = Array.from(nav.querySelectorAll('.lesson')).find(function (node) {
      const title = node.querySelector('.lesson-head-title strong');
      return title && title.textContent.indexOf('Занятие 11') >= 0;
    });
    if (!item) return;
    const body = item.querySelector('.lesson-body');
    if (!body) return;
    const theoryButton = body.querySelector('.lesson-theory-link:not(.free-terminal-link)');
    if (theoryButton) {
      theoryButton.textContent = '🧭 Интерактивный урок: строки';
      theoryButton.onclick = function () { openStringsLesson(); };
    }

    // В боковом меню показываем весь маршрут занятия, даже если задачи пока закрыты.
    // Доступность проверяется отдельно при нажатии и не меняет порядок открытия задач.
    body.querySelectorAll('.free-terminal-link,.quiz-nav-link,.level-title,.task-button,.task-locked-note,.strings-nav-note')
      .forEach(function (node) { node.remove(); });

    const routeNote = document.createElement('div');
    routeNote.className = 'strings-nav-note';
    routeNote.textContent = 'Сначала интерактивный урок: теория → эксперимент → повторение. Затем решай задачи сверху вниз.';
    body.appendChild(routeNote);

    const taskSectionTitle = document.createElement('div');
    taskSectionTitle.className = 'level-title';
    taskSectionTitle.textContent = 'ЗАДАЧИ';
    body.appendChild(taskSectionTitle);

    const visibleTasks = lesson11Tasks.filter(function (task) {
      return !(isStudent() && task.hiddenFromStudent === true);
    });
    const groupLabels = {
      base: 'БАЗОВЫЙ УРОВЕНЬ',
      medium: 'СРЕДНИЙ УРОВЕНЬ',
      hard: 'СУПЕР / ДОПОЛНИТЕЛЬНЫЕ',
      boss: 'BOSS',
      homework: 'ДОМАШНЕЕ ЗАДАНИЕ'
    };
    ['base', 'medium', 'hard', 'boss', 'homework'].forEach(function (level) {
      const tasks = visibleTasks.filter(function (task) { return task.level === level; });
      if (!tasks.length) return;

      const levelTitle = document.createElement('div');
      levelTitle.className = 'level-title';
      levelTitle.textContent = groupLabels[level];
      body.appendChild(levelTitle);

      tasks.forEach(function (task) {
        const available = !isStudent() ||
          (typeof window.taskIsAvailable === 'function' && window.taskIsAvailable(task));
        const locked = isStudent() && !available;
        const solved = taskCompletionConfirmed(task);
        const manuallyOpened = taskManuallyOpened(task);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'task-button' +
          (task.key === state.currentKey ? ' active' : '') +
          (solved ? ' solved' : '') +
          (locked ? ' strings-task-locked' : '');
        button.innerHTML =
          '<span class="task-stars">' + (task.stars || '') + '</span>' +
          '<span>' + escapeHtml(task.title) + '</span>' +
          '<span class="task-manual-open" title="' +
            (manuallyOpened ? 'Открыто преподавателем' : (locked ? 'Пока закрыта' : '')) +
          '">' + (locked ? '🔒' : (manuallyOpened ? '🔓' : '')) + '</span>' +
          '<span class="task-check">' + (solved ? '✓' : '') + '</span>';

        if (locked) {
          const message = !getProgress().quizDone
            ? 'Сначала пройди интерактивный урок: теория, эксперимент и повторение.'
            : 'Сначала реши предыдущую задачу и дождись подтверждения сохранения результата.';
          button.title = message;
          button.setAttribute('aria-disabled', 'true');
          button.onclick = function () { showStatus('warning', message); };
        } else {
          button.onclick = function () { selectTask(task.key); };
        }
        body.appendChild(button);
      });
    });
  };

  const baseTheoryButtonClick = theoryButton.onclick;
  const baseLoadTask = loadTask;
  window.loadTask = function () {
    const result = baseLoadTask.apply(this, arguments);
    try {
      if (Number(currentTask().lessonId) === LESSON_ID) {
        theoryButton.textContent = '← Вернуться к уроку';
        theoryButton.onclick = function () { openStringsLesson(); };
      } else {
        theoryButton.textContent = '📖 Теория занятия';
        if (baseTheoryButtonClick) theoryButton.onclick = baseTheoryButtonClick;
      }
    } catch (error) {}
    return result;
  };

  const baseTaskIsAvailable = taskIsAvailable;
  window.taskIsAvailable = function (task) {
    if (task && Number(task.lessonId) === LESSON_ID && isStudent()) {
      const p = getProgress();
      if (!p.quizDone && !taskManuallyOpened(task)) return false;
    }
    return baseTaskIsAvailable(task);
  };



  const baseRunInteractive = runInteractive;
  const stringsRunInteractive = async function () {
    const experimentKey = freeTerminalLesson;
    await baseRunInteractive.apply(this, arguments);
    if (experimentKey === EXPERIMENT_KEY && status.classList.contains('success')) {
      const p = getProgress();
      p.experimentRan = true;
      saveProgress();
    }
  };
  window.runInteractive = stringsRunInteractive;
  interactiveRunButton.onclick = stringsRunInteractive;

  const baseFinishQuiz = finishQuiz;
  window.finishQuiz = async function () {
    const stringsQuiz = Number(activeQuizLesson) === LESSON_ID;
    await baseFinishQuiz.apply(this, arguments);
    if (stringsQuiz && quizState.finished) {
      const p = getProgress();
      p.quizDone = true;
      p.quizScore = Number(quizState.score) || 0;
      p.quizTotal = activeQuizQuestions.length;
      p.currentStep = 4;
      saveProgress();
    }
  };

  const baseCloseQuiz = closeQuiz;
  window.closeQuiz = function () {
    const quizView = document.getElementById('quizView');
    const wasStringsQuiz = Number(activeQuizLesson) === LESSON_ID &&
      quizView && quizView.style.display === 'block';
    const result = baseCloseQuiz.apply(this, arguments);
    if (wasStringsQuiz) {
      const p = getProgress();
      openStringsLesson(p.quizDone ? 4 : 3);
    }
    return result;
  };

  const baseLeaveFreeTerminal = leaveFreeTerminal;
  window.leaveFreeTerminal = function () {
    const result = baseLeaveFreeTerminal.apply(this, arguments);
    const button = document.getElementById('stringsReturnButton');
    if (button) button.hidden = true;
    return result;
  };

  window.openStringsLesson = openStringsLesson;

  const style = document.createElement('style');
  style.id = 'strings-lesson-styles';
  style.textContent =
    '.strings-modal .modal-content{max-width:900px;width:min(94vw,900px)}' +
    '.strings-lesson-shell{max-width:100%;color:#202938;font-size:14px;line-height:1.55}' +
    '.strings-stepper{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin:0 0 16px}' +
    '.strings-step{display:flex;align-items:center;justify-content:center;gap:6px;border:1px solid #dfe5ec;border-radius:11px;background:#f7f8fa;color:#344054;padding:9px 5px;font-size:12px;cursor:pointer}' +
    '.strings-step span{white-space:nowrap}' +
    '.strings-step.active{background:#eaf3ff;border-color:#84b8ed;color:#174b7a}' +
    '.strings-step.done{border-color:#9bd4b2}' +
    '.strings-step:disabled{opacity:.42;cursor:not-allowed}' +
    '.strings-lead{font-size:15px;font-weight:600;margin:0 0 14px}' +
    '.strings-card-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}' +
    '.strings-theory-card{border:1px solid #e2e7ee;border-radius:13px;background:#fff;padding:13px;margin:0 0 10px}' +
    '.strings-theory-card h4{font-size:14px;margin:0 0 7px}' +
    '.strings-theory-card p{margin:6px 0}' +
    '.strings-code{display:block;white-space:pre;overflow:auto;background:#f1f3f6;border-radius:9px;padding:11px;font:12px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;color:#202938;margin:8px 0}' +
    '.strings-muted{font-size:12px;color:#667085}' +
    '.strings-callout{margin-top:12px;padding:11px 13px;border:1px solid #e7d9a8;border-radius:11px;background:#fff9e9}' +
    '.strings-experiment-list{padding-left:22px;margin:12px 0}' +
    '.strings-experiment-list li{margin:6px 0}' +
    '.strings-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}' +
    '.strings-btn{border:0;border-radius:10px;padding:10px 14px;background:#216eae;color:#fff;font-weight:600;cursor:pointer}' +
    '.strings-btn.secondary{background:#eef1f5;color:#253044}' +
    '.strings-btn:disabled{opacity:.42;cursor:not-allowed}' +
    '.strings-footer{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:16px;padding-top:13px;border-top:1px solid #e7ebf0}' +
    '.strings-section-title{font-size:14px;margin:14px 0 8px}' +
    '.strings-extra-title{margin-top:20px}' +
    '.strings-task-list{display:grid;gap:9px}' +
    '.strings-task{border:1px solid #e2e7ee;border-radius:12px;background:#fff;padding:12px}' +
    '.strings-task-head{display:flex;align-items:center;justify-content:space-between;gap:10px}' +
    '.strings-task p{margin:7px 0;color:#475467;font-size:13px}' +
    '.strings-task-status{font-size:11px;color:#667085;white-space:nowrap}' +
    '.strings-task-status.done{color:#16834f;font-weight:700}' +
    '.strings-progress-line{padding:9px 11px;background:#f2f5f8;border-radius:9px;margin:0 0 12px}' +
    '.strings-nav-note{font-size:11px;color:#667085;line-height:1.4;padding:7px 10px}' +
    '.quiz-text-answer{display:flex;gap:9px;align-items:center;margin:12px 0}' +
    '.quiz-text-answer input{flex:1;min-width:0;padding:12px 13px;border:1px solid #d2d8e0;border-radius:9px;font-size:14px;background:#fff;color:#202938}' +
    '.quiz-text-answer button{padding:11px 15px;border:0;border-radius:9px;background:#216eae;color:#fff;font-weight:600;cursor:pointer}' +
    '.quiz-text-answer button:disabled{opacity:.5;cursor:not-allowed}' +
    '.strings-return-button{display:block;margin:0 0 12px;padding:9px 13px;border:1px solid #d8e0e9;border-radius:9px;background:#f4f6f8;color:#253044;font-weight:600;cursor:pointer}' +
    '.task-button.strings-task-locked{color:#9aa3b3;opacity:.78;cursor:not-allowed}' +
    '.task-button.strings-task-locked:hover{background:transparent}' +
    '.task-button.strings-task-locked .task-stars{opacity:.55}' +
    '@media(max-width:650px){.strings-card-grid{grid-template-columns:1fr}.strings-step{flex-direction:column;gap:2px}.strings-footer{align-items:stretch;flex-wrap:wrap}.strings-footer .strings-btn{flex:1}.strings-task-head{align-items:flex-start;flex-direction:column}}';
  if (!document.getElementById(style.id)) document.head.appendChild(style);

  renderNav();
})();