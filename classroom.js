// Shared classroom controls. Reuse the authenticated session, catalogue and route.
window.Classroom=(()=>{
  'use strict';
  const byId=id=>document.getElementById(id);
  const panel=byId('classroomPanel'),dialog=byId('helpDialog'),ask=byId('askTeacher');
  const form=byId('requestForm'),kind=byId('requestKind'),message=byId('requestText');
  const resumeButton=byId('resumeCourse'),roomLesson=byId('roomLesson'),group=byId('roomGroup');
  const roomState=byId('roomState'),helpStatus=byId('helpStatus');
  const labels={quiz:'Повторение',practice:'Эксперимент',theory:'Теория',summary:'Итоги',tournament:'Турнир',task:'Задачи'};
  let session=null,supported=false,watching=false,requests=[],snapshot=null,loading=false;
  let target=null,busy=false,pending=null,pulse='',lastPulse=0,revision=0;
  const node=(tag,text,className)=>{
    const el=document.createElement(tag);
    if(text!=null)el.textContent=text;
    if(className)el.className=className;
    return el;
  };
  function button(text,handler){
    const el=node('button',text);
    el.type='button';el.onclick=handler;
    return el;
  }
  function active(role){return session&&session===authSession&&session.role===role}
  function point(){
    if(!active('student')||document.hidden||document.body.classList.contains('student-dashboard-mode'))return;
    const modal=byId('theoryModal');
    let section='task',lesson,task=0,failed=0;
    if(modal.classList.contains('show')){
      lesson=Number(modal.dataset.lesson);
      section=modal.dataset.section||'theory';
    }else if(document.body.classList.contains('lesson10-mode')){
      lesson=10;section='tournament';
      const id=byId('lesson10Frame')?.contentDocument?.querySelector('.panel.selected')?.id;
      task=getLesson(10).tasks.find(t=>t.moduleSection===id)?.id||0;
      if(task)failed=Number(state.attempts['10-'+task]||0);
      if(id==='warmup')section='quiz';
      if(id==='theory')section='theory';
    }else if(document.body.classList.contains('quiz-mode')){
      section='quiz';lesson=Number(activeQuizLesson);
    }else if(freeTerminalLesson!==null){
      section='practice';lesson=freeTerminalLesson==='11-exp1'?11:Number(freeTerminalLesson);
    }else{
      const t=currentTask();
      if(!t||!taskIsAvailable(t)||byId('taskView').style.display==='none')return;
      lesson=t.lessonId;task=t.id;failed=Number(state.attempts[t.key]||0);
    }
    if(!lesson||!lessonIsVisibleForCurrentStudent(lesson))return;
    return {lesson,task,section,failed};
  }
  function describe(location){
    const t=getLesson(location.lesson)?.tasks.find(x=>x.id===location.task);
    const showTitle=t&&(!active('student')||taskIsAvailable(t));
    return 'Занятие '+location.lesson+' · '+(showTitle?t.title:labels[location.section]||'Задачи');
  }
  function resumeLesson(){
    const visible=l=>l&&l.tasks?.length&&lessonIsVisibleForCurrentStudent(l.id);
    for(const id of [state.lastLesson,currentTask()?.lessonId]){
      const lesson=getLesson(id);
      if(visible(lesson))return lesson;
    }
    return lessons.find(visible);
  }
  function remember(id){
    if(!active('student')||state.lastLesson===id||!lessonIsVisibleForCurrentStudent(id))return;
    state.lastLesson=id;saveState();refreshResume();
  }
  function refreshResume(){
    const l=active('student')&&resumeLesson();
    updateAsk();resumeButton.hidden=!l;
    if(l)resumeButton.textContent='Продолжить занятие №'+l.id;
  }
  function resume(l){
    if(!active('student')||!l||!lessonIsVisibleForCurrentStudent(l.id))return;
    closeMobileMenu();closeAllModals();closeStudentDashboard();
    const available=l.tasks.filter(t=>!t.hiddenFromStudent&&taskIsAvailable(t)&&!taskCompletionConfirmed(t));
    const next=available.find(t=>state.unsentResults?.[t.key])||
      available.find(t=>state.manualReviewStatus?.[t.key]?.status==='Нужно исправить')||
      available.find(t=>t.key===state.currentKey&&!taskIsDeferred(t))||
      available.find(t=>!taskIsDeferred(t))||available[0];
    if(next){openCourseTask(next);return}
    if(!reviewComplete(l)||l.needsReview?.()){openQuiz(null,l.id);return}
    showLessonSummary(l);
  }
  resumeButton.onclick=()=>resume(resumeLesson());

  function updateAsk(){
    const enabled=active('student')&&supported;
    ask.hidden=!enabled||(!point()&&!requests.length&&!pending);
    byId('askInTheory').hidden=!enabled;
    ask.textContent=pending?'Повторить отправку обращения':requests.length?'Мои обращения · '+requests.length:'Позвать преподавателя';
  }
  function apply(info,version){
    if(version!==undefined&&version!==revision)return;
    if(!info||info.error)return;
    supported=true;watching=info.watching;
    if(!busy&&Array.isArray(info.requests)){
      requests=info.requests;
      if(pending&&requests.some(r=>r.id===pending.requestId))clearPending();
      if(dialog.open)renderMine();
    }
    updateAsk();
  }
  function clearPending(){
    pending=null;delete state.pendingHelp;saveState();
  }
  function setPrompt(){
    const bug=kind.value==='bug';
    message.required=bug;
    byId('requestPrompt').textContent=bug?'Что произошло и чего ты ожидал?':'На каком шаге нужна помощь? Можно оставить пустым.';
    byId('submitRequest').textContent=bug?'Отправить сообщение':'Позвать преподавателя';
  }
  function renderMine(){
    const list=byId('myRequests');
    list.replaceChildren();
    for(const r of requests){
      const card=node('div',null,'request-card');
      card.append(node('b',r.kind==='help'?'Ты в очереди за помощью':'Ошибка отправлена преподавателю'),node('p',describe(r)));
      if(r.message)card.append(node('p',r.message));
      card.append(button('Отменить обращение',()=>send({action:'cancelHelp',requestId:r.id})));
      list.append(card);
    }
    if(pending&&!busy){
      const card=node('div',null,'request-card');
      card.append(node('b','Сервер пока не подтвердил обращение'),node('p',describe(pending)),
        node('p',pending.message),button('Повторить отправку',()=>send(pending)),
        button('Убрать из очереди отправки',()=>{clearPending();renderMine();updateAsk()}));
      list.append(card);
    }
    form.hidden=!target||!!pending;
    const helpOpen=requests.some(r=>r.kind==='help');
    const bugOpen=target&&requests.some(r=>r.kind==='bug'&&r.lesson===target.lesson&&r.section===target.section&&r.task===target.task);
    kind.options[0].disabled=helpOpen;kind.options[1].disabled=!!bugOpen;
    if(helpOpen&&bugOpen)form.hidden=true;
    if(kind.selectedOptions[0]?.disabled)kind.value=helpOpen?'bug':'help';
    setPrompt();
    if(target)byId('requestPoint').textContent=describe(target);
    dialog.querySelectorAll('button:not(#closeHelp)').forEach(b=>b.disabled=busy);
  }
  function openHelp(){
    if(!active('student')||!supported)return;
    target=point();message.value='';kind.value='help';helpStatus.textContent='';
    renderMine();dialog.showModal();
  }
  async function send(data){
    if(busy||!active('student'))return;
    const owner=session;
    if(data.action==='requestHelp'){
      pending=data;state.pendingHelp=data;saveState();
    }
    busy=true;revision++;renderMine();helpStatus.textContent='Отправляем…';
    try{
      const result=await authRequest({...data,token:owner.token});
      if(owner!==session||owner!==authSession)return;
      if(!result.success)throw Error(result.error||'Нет подтверждения сервера.');
      requests=result.requests;
      if(pending?.requestId===data.requestId)clearPending();
      helpStatus.textContent=data.action==='cancelHelp'?'Обращение отменено.':
        result.closed?'Обращение уже закрыто.':'Преподаватель получил обращение.';
      message.value='';
    }catch(error){
      if(owner===session)helpStatus.textContent='Нет подтверждения. '+error.message;
    }finally{
      if(owner===session){busy=false;revision++;renderMine();updateAsk()}
    }
  }
  form.onsubmit=e=>{
    e.preventDefault();
    if(!target||busy||pending)return;
    if(kind.value==='bug'&&!message.value.trim()){message.focus();return}
    send({...target,action:'requestHelp',requestId:crypto.randomUUID(),kind:kind.value,message:message.value.trim()});
  };
  ask.onclick=byId('askInTheory').onclick=openHelp;
  byId('closeHelp').onclick=()=>dialog.close();
  kind.onchange=setPrompt;

  function ago(time){
    const mins=Math.max(0,Math.floor((snapshot.now-time)/60000));
    if(mins<1)return 'меньше минуты назад';
    if(mins<60)return mins+' мин назад';
    if(mins<1440)return Math.floor(mins/60)+' ч назад';
    return Math.floor(mins/1440)+' дн. назад';
  }
  function displayName(s){
    if(!s)return 'Неактивный аккаунт';
    return snapshot.students.some(other=>other.id!==s.id&&other.name===s.name)?s.name+' · '+s.login:s.name;
  }
  function renderRoom(){
    if(!snapshot||!active('teacher'))return;
    const queue=byId('roomQueue'),roster=byId('roomRoster'),selected=Number(roomLesson.value);
    const students=snapshot.students.filter(s=>!group.value||s.group===group.value);
    const selectedRequests=snapshot.requests.filter(r=>(!selected||r.lesson===selected)&&
      (!group.value||students.some(s=>s.id===r.accountId)));
    queue.replaceChildren();roster.replaceChildren();
    byId('queueCount').textContent=snapshot.legacy?'':'Обращений · '+selectedRequests.length+
      (selectedRequests.length<snapshot.requests.length?' из '+snapshot.requests.length:'');
    for(const type of ['help','bug']){
      const rows=selectedRequests.filter(r=>r.kind===type).sort((a,b)=>a.created-b.created);
      if(!rows.length)continue;
      queue.append(node('h3',(type==='help'?'Ждут помощи':'Сообщения об ошибках')+' · '+rows.length));
      for(const row of rows){
        const s=students.find(x=>x.id===row.accountId);
        const card=node('div',null,'request-card');
        card.append(node('b',displayName(s)+' · '+describe(row)),node('small',ago(row.created)));
        if(row.message)card.append(node('p',row.message));
        const done=button(type==='help'?'Помощь оказана':'Закрыть сообщение',()=>loadRoom(row.id));
        done.disabled=loading;card.append(done);queue.append(card);
      }
    }
    if(!snapshot.legacy&&!selectedRequests.length)queue.append(node('p','Нет открытых обращений по выбранным фильтрам.'));
    const shown=students.filter(s=>!selected||s.opened.includes(selected));
    roster.append(node('h3','Ученики · '+shown.length));
    for(const student of shown){
      const screen=student.screen&&(!selected||student.screen.lesson===selected)?student.screen:null;
      const draft=student.drafts.filter(d=>!selected||d.lesson===selected).sort((a,b)=>b.time-a.time)[0];
      const focus=screen||draft;
      const row=node('div',null,'learner-row');
      const info=node('div');
      info.append(node('b',displayName(student)));
      if(focus){
        info.append(node('div',describe(focus)));
        const failed=focus.failed||0;
        info.append(node('small',(screen?'Ученик был здесь':'Последний черновик')+' · '+ago(focus.time)+
          (failed?' · неудачных проверок '+failed:''),failed>=3?'room-warning':''));
      }else info.append(node('small',student.opened.length?'Нет свежих данных':'Занятия закрыты'));
      const solved=new Set(student.solved);
      const tasks=allTasks.filter(t=>!t.hiddenFromStudent&&!t.optional&&(!selected||t.lessonId===selected)&&student.opened.includes(t.lessonId)&&
        !(t.legacyAliasKey&&solved.has(t.legacyAliasKey)));
      const count=tasks.filter(t=>solved.has(t.key)).length;
      const progress=node('div',null,'room-progress');
      const bar=node('progress');bar.max=tasks.length||1;bar.value=count;
      progress.append(node('span',count+' / '+tasks.length+' обязательных'),bar);
      const profile=button('Профиль',()=>viewStudentAccount(student.id,student.name));
      row.append(info,progress,profile);roster.append(row);
    }
  }
  function live(){return active('teacher')&&panel.open&&!document.hidden&&panel.getClientRects().length>0}
  async function loadRoom(resolveId){
    if(loading||!live())return;
    const owner=session;
    loading=true;byId('roomRefresh').disabled=true;
    roomState.textContent='Обновляем…';
    const fetchAction=async(action,options={})=>{
      const r=await authRequest({action,token:owner.token,...options});
      if(owner!==authSession||owner!==session)throw Error('Смена пользователя');
      if(!r.success)throw Error(r.error||'Нет ответа сервера.');
      return r;
    };
    try{
      if(resolveId)await fetchAction('resolveHelp',{requestId:resolveId});
      try{
        snapshot=await fetchAction('getClassroom');
      }catch(e){
        if(!/неизвестная операция/i.test(e.message))throw e;
        // An older deployment can still show confirmed results. Never claim live data.
        const [accounts,permissions,results]=await Promise.all(['listStudents','getLessonAccess','getTeacherTasks'].map(a=>fetchAction(a)));
        const students=accounts.students.filter(s=>s.active).map(s=>({...s,drafts:[],
          opened:lessons.filter(l=>permissions.access['student:'+s.id+':'+l.id]??permissions.access[s.group+':'+l.id]).map(l=>l.id),
          solved:results.tasks.filter(r=>r['ID аккаунта']===s.id&&r['Результат']==='Решена')
            .map(normalizeStudentRow).map(r=>r.lesson.split(' ').pop()+'-'+r.taskId)}));
        snapshot={legacy:true,students,requests:[]};
      }
      roomState.textContent=snapshot.legacy?'Показаны сохранённые результаты. Для очереди помощи и текущих задач обновите Code.gs в Apps Script.':
        'Обновлено в '+new Date(snapshot.now).toLocaleTimeString('ru-RU')+' · Обновляем каждые 30 секунд. Текущая страница появится после связи с учеником.';
    }catch(e){
      if(owner===session)roomState.textContent='Не удалось обновить данные. '+e.message+(snapshot?' Показаны предыдущие данные.':'');
    }finally{
      if(owner===session){loading=false;byId('roomRefresh').disabled=false;renderRoom()}
    }
  }
  panel.ontoggle=()=>{if(panel.open)loadRoom()};
  byId('roomRefresh').onclick=()=>loadRoom();
  roomLesson.onchange=group.onchange=renderRoom;
  setInterval(()=>{if(live()&&!snapshot?.legacy)loadRoom()},30000);
  document.addEventListener('visibilitychange',()=>{if(live())loadRoom()});

  async function pulseScreen(){
    if(!active('student')||!watching||document.hidden||!navigator.onLine)return;
    const activity=point(),key=JSON.stringify(activity);
    if(!activity||Date.now()-lastPulse<12000||key===pulse&&Date.now()-lastPulse<55000)return;
    const owner=session;
    lastPulse=Date.now();pulse=key;
    try{
      const res=await authRequest({action:'classroomActivity',token:owner.token,activity});
      if(session===owner&&res.success)watching=res.watching;
    }catch(e){/* Optional presence never blocks a save. */}
  }
  setInterval(pulseScreen,15000);
  // Opening a modal or changing a task can also change the destination of a request.
  document.addEventListener('click',()=>{if(active('student'))setTimeout(updateAsk,0)},true);
  function reset(){
    session=null;revision++;supported=watching=loading=busy=false;
    requests=[];snapshot=target=pending=null;pulse='';lastPulse=0;
    panel.open=false;dialog.close();form.reset();
    for(const id of ['myRequests','helpStatus','roomRoster','roomQueue','roomState','queueCount','requestPoint'])byId(id).replaceChildren();
    group.value=roomLesson.value='';byId('roomRefresh').disabled=false;
    ask.hidden=resumeButton.hidden=byId('askInTheory').hidden=true;
  }
  function start(owner){
    session=owner;
    if(active('teacher')){
      roomLesson.length=1;
      for(const l of lessons)if(l.tasks.length)roomLesson.add(new Option('№'+l.id+' · '+l.subtitle,l.id));
    }else{
      pending=state.pendingHelp||null;
      if(pending&&requests.some(r=>r.id===pending.requestId))clearPending();
      refreshResume();updateAsk();
    }
  }
  return {start,reset,apply,point,resume,remember,refreshResume,updateAsk,get revision(){return revision}};
})();
