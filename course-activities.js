// Shared views for lessons with chapters, a guided free terminal and a review.
// All tasks, editor state, session and delivery queues belong to the main app.
function activityButton(label, action, className='activity-button') {
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.className=className;
  button.onclick=action;
  return button;
}

function showChapters(lesson) {
  theoryModal.classList.remove('lesson2-theory-open');
  modalTitle.textContent=lesson.title+' · '+lesson.subtitle;
  const book=document.createElement('div');
  book.className='course-book';
  book.innerHTML='<header><b>Списки в Python</b><p>Как взять элемент по индексу, заполнить список в цикле и сравнить соседей. Раскрой нужный раздел, чтобы увидеть пример.</p></header>';
  lesson.chapters.forEach(([title,blocks],i)=>{
    const section=document.createElement('details');
    section.open=i===0;
    section.innerHTML='<summary><span>'+String(i+1).padStart(2,'0')+'</span>'+escapeHtml(title)+'</summary>';
    const page=document.createElement('div');
    for(const block of blocks) {
      if(typeof block==='string')page.insertAdjacentHTML('beforeend','<p>'+escapeHtml(block)+'</p>');
      else if(block.note)page.insertAdjacentHTML('beforeend','<aside>'+escapeHtml(block.note)+'</aside>');
      else if(block.cells){
        const cells=block.cells.map((v,k)=>'<div class="'+(block.mark.includes(k)?'picked':'')+'"><small>'+k+'</small><b>'+v+'</b>'+(block.negative?'<small>'+(k-block.cells.length)+'</small>':'')+'</div>');
        page.insertAdjacentHTML('beforeend','<figure><figcaption>Индекс от начала</figcaption><div class="list-cells">'+cells.join('')+'</div>'+(block.negative?'<figcaption>Индекс от конца</figcaption>':'')+'</figure>');
      }else{
        page.insertAdjacentHTML('beforeend','<pre>'+escapeHtml(block.code)+'</pre>'+(block.out?'<div class="example-output"><small>Результат</small><pre>'+escapeHtml(block.out)+'</pre></div>':''));
      }
    }
    section.append(page);
    book.append(section);
  });
  book.append(activityButton('Перейти к эксперименту →',()=>{closeModal(theoryModal);openFreeTerminal(lesson.id);}));
  modalBody.replaceChildren(book);
  openModal(theoryModal);
  theoryModal.querySelector('.modal-card').scrollTop=0;
}

function showExperiment(lesson){
  const block=document.createElement('div');
  block.id='practiceSteps';
  block.className='course-book';
  block.innerHTML='<strong>Попробуй в редакторе</strong><p>Дописывай программу по шагам и нажимай «Запустить код». Нажми на шаг, если нужна подсказка. Этот черновик сохраняется отдельно.</p>';
  lesson.experiment.forEach(([step,hint],i)=>{
    block.insertAdjacentHTML('beforeend','<details><summary><span>'+(i+1)+'</span>'+escapeHtml(step)+'</summary><div>'+escapeHtml(hint)+'</div></details>');
  });
  block.append(activityButton('Повторение изученного →',()=>openQuiz(null,lesson.id)));
  document.getElementById('editorCard').before(block);
  taskTitle.textContent='Эксперимент со списком';
  taskShort.textContent='Девять шагов в свободном терминале. Проверки и оценки здесь нет.';
  document.querySelector('#editorCard h3').textContent='Напиши программу для эксперимента';
}

async function deferListTask(task,button){
  const session=authSession,lesson=getLesson(task.lessonId);
  if(session?.role!=='student'||!task.optional||nextRouteTask(lesson)!==task||state.unsentResults?.[task.key])return;
  button.disabled=true;
  const label=button.textContent;
  button.textContent='Сохраняем…';
  try{
    const result=await authRequest({action:'deferListTask',token:session.token,lessonId:lesson.id,taskId:task.id});
    if(session!==authSession)return;
    if(!result.success||!result.deferredListTasks?.includes(task.id))throw Error(result.error||'Сервер не подтвердил перенос.');
    state.deferredListTasks=result.deferredListTasks;
    saveState();
    renderNav();
    if(!lessonIsVisibleForCurrentStudent(lesson.id))return;
    const next=nextRouteTask(lesson);
    if(next&&taskIsAvailable(next))selectTask(next.key);
    else if(!next)showLessonSummary(lesson);
  }catch(error){
    if(session!==authSession)return;
    button.disabled=false;
    button.textContent=label;
    showAccessNotice('Не удалось отложить задачу. '+error.message);
  }
}

const lessonSummaries={
  1:'Ты учился читать данные через input(), сохранять их в переменных и выводить результат через print(). Вспомни, как напечатать приветствие с именем. Дальше разберёмся, почему Python по-разному складывает числа и текст.',
  2:'Теперь ты можешь превратить текст в число и выделить нужную цифру. Например, у числа 47 выражение 47 // 10 даёт 4, а 47 % 10 даёт 7. Дальше научим программу выбирать действие по условию.',
  3:'С помощью if и else программа выбирает одну из двух веток. Проверяя, какое число больше, вспомни и о равных числах. Дальше будем соединять несколько проверок в одном условии.',
  4:'Ты учился переводить правила из условия задачи в сравнения. Чтобы проверить границу диапазона, попробуй значение на самой границе и по одному с каждой стороны. Дальше разберём несколько вариантов ответа с elif.',
  5:'В цепочке if, elif и else срабатывает первая подходящая ветка. Вложенное условие позволяет уточнить выбор внутри неё. Дальше будем повторять действия, пока условие остаётся верным.',
  6:'В цикле while важны начальное значение, условие и то, что меняется на каждом шаге. Вспомни, как остановить обратный отсчёт на нуле. Дальше используем цикл, чтобы разбирать число по цифрам.',
  7:'На каждом шаге можно взять последнюю цифру через % 10 и отбросить её через // 10. Счётчик хранит количество подходящих цифр, накопитель может хранить их сумму. Дальше применим циклы в игре.',
  8:'В игре «Угадай число» программа сравнивает ответ с загаданным числом и даёт подсказку. Вспомни, когда заканчивается раунд и как меняется число попыток. Дальше познакомимся с циклом for.',
  9:'Цикл for перебирает значения по очереди. У range() можно задать начало, конец и шаг. Правая граница в последовательность не входит. Дальше используем цикл, чтобы провести несколько раундов турнира.',
  10:'Ты учился определять исход раунда и вести счёт турнира. Вспомни, почему счётчики побед и поражений создаются до цикла. Дальше будем работать со строками и перебирать символы.',
  11:'У строки есть длина, а у каждого символа есть индекс. Первый символ имеет индекс 0, последний можно получить по индексу −1. Вспомни, как найти цифры в тексте. Дальше познакомимся со списками, в которых элементы можно заменять.'
};

function openCourseTask(task){
  if(task.moduleSection&&typeof window.openLesson10Section==='function'){
    window.openLesson10Section(task.moduleSection,task.key);
  }else{
    window.closeTournament?.();
    selectTask(task.key);
  }
}

function lessonProgress(lesson){
  const tasks=lesson.tasks.filter(t=>!t.hiddenFromStudent);
  const required=tasks.filter(t=>!t.optional);
  const completed=required.filter(taskCompletionConfirmed);
  const extras=tasks.filter(t=>t.optional);
  return {tasks,required,completed,extras};
}

function lessonSummaryButton(lesson){
  const button=activityButton('Итоги занятия',()=>showLessonSummary(lesson),'lesson-theory-link lesson-summary');
  const {completed,required}=lessonProgress(lesson);
  button.dataset.progress=completed.length+' / '+required.length;
  button.title='Решено обязательных задач · '+completed.length+' из '+required.length;
  button.setAttribute('aria-label','Итоги занятия. '+button.title);
  return button;
}

function showLessonSummary(lesson){
  if(!lessonIsVisibleForCurrentStudent(lesson.id))return;
  theoryModal.dataset.lesson=lesson.id;
  const {tasks,required,completed,extras}=lessonProgress(lesson);
  const pending=tasks.filter(t=>state.unsentResults?.[t.key]&&!taskCompletionConfirmed(t));
  const isStudent=authSession?.role==='student';
  theoryModal.classList.remove('lesson2-theory-open');
  modalTitle.textContent=lesson.title+' · Итоги занятия';
  const block=document.createElement('div');
  block.className='course-book';
  const heading=document.createElement('header');
  const count=document.createElement('b');
  count.textContent='Основа · '+completed.length+' из '+required.length;
  heading.append(count);
  if(extras.length){
    const note=document.createElement('p');
    note.textContent='Дополнительно решено · '+extras.filter(taskCompletionConfirmed).length+' из '+extras.length+'. Они не влияют на завершение занятия.';
    heading.append(note);
  }
  block.append(heading);
  const text=document.createElement('p');
  text.textContent=lesson.summary||lessonSummaries[lesson.id];
  block.append(text);
  if(isStudent){
    const next=tasks.find(t=>!taskCompletionConfirmed(t)&&!taskIsDeferred(t)&&taskIsAvailable(t));
    const action=(label,fn)=>block.append(activityButton(label,()=>{closeModal(theoryModal);fn();}));
    if(pending.length)block.append('Сервер пока не подтвердил сохранение. В очереди — '+pending.length+'. ');
    if(completed.length===required.length)block.append('Все обязательные задачи решены. ');
    if(next){
      const label=state.unsentResults?.[next.key]?'К отправке решения':next.optional?'К дополнительной задаче':'Продолжить работу';
      action(label,()=>openCourseTask(next));
    }else if(!reviewComplete(lesson)||lesson.needsReview?.()){
      action('Пройти повторение',()=>openQuiz(null,lesson.id));
    }else{
      const later=tasks.find(t=>taskIsDeferred(t)&&taskIsAvailable(t));
      if(later)action('К отложенной задаче',()=>openCourseTask(later));
    }
  }
  modalBody.replaceChildren(block);
  openModal(theoryModal);
  theoryModal.querySelector('.modal-card').scrollTop=0;
}

function reviewComplete(lesson){
  return !lesson.requiredReview || !!state.completedReviews?.includes(lesson.reviewId);
}

function shuffledReview(lesson){
  const questions=lesson.questions.slice();
  const draft=state.reviewDrafts?.[lesson.reviewId];
  if(draft&&draft.order.length===questions.length&&draft.order.every(id=>questions.some(q=>q.id===id)))
    return draft.order.map(id=>questions.find(q=>q.id===id));
  for(let i=questions.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [questions[i],questions[j]]=[questions[j],questions[i]];
  }
  return questions;
}

function reviewLabel(q,value){
  if(q.type==='number')return String(value);
  return [].concat(value).map(index=>'ABCDEFG'[index]).join('');
}
function reviewKey(q){return q.type==='number'?q.answer:reviewLabel(q,q.correct);}
function correctReviewAnswer(q,value){
  return q.type==='number'?Number(value)===Number(q.answer):reviewLabel(q,value)===reviewKey(q);
}
function resumeReview(lesson){
  const draft=state.reviewDrafts?.[lesson.reviewId];
  if(!draft || !draft.answers.length)return;
  quizState.answers=draft.answers.slice();
  quizState.index=quizState.answers.length-1;
  quizState.score=quizState.answers.slice(0,-1).filter((a,i)=>correctReviewAnswer(activeQuizQuestions[i],a)).length;
}

function renderReviewAnswer(area,q){
  const multi=Array.isArray(q.correct);
  const choices=area.querySelectorAll('.quiz-option');
  const input=area.querySelector('#quizTextAnswer');
  let submit=area.querySelector('#quizTextSubmit');
  if(multi){
    submit=activityButton('Проверить выбранные варианты',()=>{});
    area.querySelector('.quiz-options').after(submit);
  }
  const selected=new Set();
  const accept=value=>{
    if(quizState.answered)return;
    const correct=correctReviewAnswer(q,value);
    quizState.answers[quizState.index]=value;
    quizState.answered=true;
    if(correct)quizState.score++;
    const reviewId=getLesson(activeQuizLesson).reviewId;
    state.reviewDrafts ||= {};
    state.reviewDrafts[reviewId]={order:activeQuizQuestions.map(q=>q.id),answers:quizState.answers.slice()};
    saveState();
    if(input){input.value=value;input.disabled=true;}
    if(submit)submit.disabled=true;
    choices.forEach((btn,i)=>{
      btn.disabled=true;
      const chosen=[].concat(value).includes(i);
      if([].concat(q.correct).includes(i))btn.classList.add('correct');
      else if(chosen)btn.classList.add('wrong');
      if(multi)btn.setAttribute('aria-pressed',String(chosen));
    });
    const feedback=area.querySelector('#quizFeedback');
    feedback.hidden=false;
    feedback.className='quiz-feedback '+(correct?'correct':'wrong');
    const why=input?q.why:multi?q.comments.map((s,i)=>'ABCDEFG'[i]+'. '+s).join('\n'):
      q.comments[value]+(correct?'':'\n'+q.comments[q.correct]);
    const key=multi?reviewKey(q).split('').join(', '):reviewKey(q);
    feedback.textContent=(correct?'Верно!':'Правильный ответ — '+key)+'\n'+why.replace(/^Верно! /,'');
    document.getElementById('quizScoreText').textContent=quizScoreLabel();
    const next=document.getElementById('quizNextButton');
    next.disabled=false;
    next.textContent=quizState.index+1<activeQuizQuestions.length?'Следующий вопрос →':'Завершить повторение';
  };
  if(input){
    input.placeholder='Введи число';
    input.inputMode='decimal';
    submit.onclick=()=>{
      const v=input.value.trim().replace(',','.');
      if(!/^[+-]?\d+(?:\.\d+)?$/.test(v)){input.setCustomValidity('Введи число.');input.reportValidity();return;}
      accept(v);
    };
    input.oninput=()=>input.setCustomValidity('');
    input.onkeydown=e=>{if(e.key==='Enter')submit.click();};
  }else{
    choices.forEach((btn,i)=>{
      if(multi)btn.setAttribute('aria-pressed','false');
      btn.onclick=()=>{
        if(!multi)return accept(i);
        if(selected.has(i))selected.delete(i);else selected.add(i);
        btn.setAttribute('aria-pressed',String(selected.has(i)));
        submit.disabled=!selected.size;
      };
    });
    if(multi){submit.disabled=true;submit.onclick=()=>accept([...selected].sort((a,b)=>a-b));}
  }
  const previous=quizState.answers[quizState.index];
  if(previous!==undefined)accept(previous);
}

function showReviewNext(lesson){
  const box=document.getElementById('quizResult');
  if(!quizState.finished||activeQuizLesson!==lesson.id||!reviewComplete(lesson)||box.querySelector('.activity-button'))return;
  const next=lesson.tasks.find(t=>taskIsAvailable(t)&&!taskCompletionConfirmed(t)&&!taskIsDeferred(t));
  box.append(activityButton(next?'Перейти к задачам →':'Итоги занятия',()=>{
    if(next)selectTask(next.key);else showLessonSummary(lesson);
  }));
}

const ratingRequests=new Set();
async function sendRatings(session){
  if(session?.role!=='student'||session!==authSession||ratingRequests.has(session))return;
  ratingRequests.add(session);
  try{
    while(session===authSession){
      const key=Object.keys(state.pendingRatings||{}).find(k=>state.confirmedSolved[k]&&lessonIsVisibleForCurrentStudent(Number(k.split('-')[0])));
      if(!key)break;
      const [lesson,taskId]=key.split('-'),rating=state.pendingRatings[key];
      const r=await authRequest({action:'rateTask',token:session.token,lesson:'Занятие '+lesson,taskId,rating});
      if(session!==authSession)return;
      if(!r.success)throw Error(r.error||'Нет подтверждения.');
      if(state.pendingRatings[key]===rating)delete state.pendingRatings[key];
      saveState();
    }
  }catch(error){
    if(session===authSession)showStatus('warning','Оценка сохранена на устройстве. '+error.message);
  }finally{ratingRequests.delete(session);}
}
