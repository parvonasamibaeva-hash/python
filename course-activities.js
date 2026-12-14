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

function showLessonSummary(lesson){
  theoryModal.dataset.lesson=lesson.id;
  if(!lessonIsVisibleForCurrentStudent(lesson.id))return;
  const required=lesson.tasks.filter(t=>!t.optional);
  const completed=required.filter(taskCompletionConfirmed);
  const extras=lesson.tasks.filter(t=>t.optional&&taskCompletionConfirmed(t));
  theoryModal.classList.remove('lesson2-theory-open');
  modalTitle.textContent=lesson.title+' · Итоги занятия';
  const block=document.createElement('div');
  block.className='course-book';
  block.innerHTML='<header><b>Основа · '+completed.length+' из '+required.length+'</b><p>Дополнительных задач решено — '+extras.length+'. Они не влияют на завершение занятия.</p></header>'+
    '<p>'+escapeHtml(lesson.summary)+'</p>';
  const next=lesson.tasks.find(t=>!taskCompletionConfirmed(t)&&!taskIsDeferred(t)&&taskIsAvailable(t));
  if(next)block.append(activityButton('Продолжить работу',()=>{closeModal(theoryModal);selectTask(next.key);}));
  else if(authSession?.role==='student'&&!reviewComplete(lesson))block.append(activityButton('Пройти повторение',()=>{closeModal(theoryModal);openQuiz(null,lesson.id);}));
  else if(completed.length===required.length)block.append('Все обязательные задачи решены.');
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
