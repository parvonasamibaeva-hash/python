// One authenticated teacher workspace. Student storage, grants and reports are
// independent. Only workbook task fields are part of the sync protocol.
const TeacherProgress=(()=>{
  const button=document.getElementById('teacherSync');
  const notice=document.getElementById('teacherSyncNotice');
  const dialog=document.getElementById('teacherVersions');
  const tournament=['base','tournament','bonus','advanced'];
  const extraFields={experimentAnswers:['i0','i5','i10'],task10Answers:['a','b','explanation']};
  let active=null;

  function live(ctx){
    return !!ctx&&active===ctx&&authSession===ctx.session&&ctx.session.role==='teacher'&&
      ctx.storage===ACTIVE_STORAGE_KEY&&ctx.cloud===state.teacherCloud;
  }
  function status(ctx,text,detail=''){
    if(!live(ctx))return;
    const count=Object.keys(ctx.cloud.conflicts).length;
    button.textContent=count?'Сравнить версии · '+count:text;
    notice.textContent=detail;
    notice.hidden=!detail;
  }
  function read(key){
    const value={};
    if(state.solved[key]){
      value.solved=true;
      if(state.teacherSolutions[key]!==undefined)value.solution=state.teacherSolutions[key];
    }
    if(typeof state.codes[key]==='string')value.code=state.codes[key];
    // Keep typed predictions in the existing code field for older deployments.
    if(Object.keys(state.practiceAnswers?.[key]||{}).length)value.code=answerSnapshot({key});
    if(state.ratings[key])value.rating=Number(state.ratings[key]);
    if(state.attempts[key])value.attempts=Number(state.attempts[key]);
    for(const [group,fields] of Object.entries(extraFields)){
      for(const field of fields){
        const text=state[group]?.[key]?.[field];
        if(typeof text==='string')value[field]=text;
      }
    }
    return value;
  }
  function same(a,b){
    const keys=new Set([...Object.keys(a),...Object.keys(b)]);
    return [...keys].every(k=>a[k]===b[k]);
  }
  function write(key,value){
    for(const [field,group] of Object.entries({code:'codes',solution:'teacherSolutions',solved:'solved',rating:'ratings',attempts:'attempts'})){
      if(value[field]!==undefined)state[group][key]=value[field];
    }
    for(const [group,fields] of Object.entries(extraFields)){
      for(const field of fields)if(value[field]!==undefined){
        state[group][key]||={};
        state[group][key][field]=value[field];
      }
    }
    if(answerField({key})==='practiceAnswers'&&typeof value.code==='string'){
      const source=value.code||(value.solution?.includes('# Ответы: ')?value.solution:'');
      restoreAnswer({key},source);
    }
    if(value.solution&&value.solution!==value.code){
      window.SolutionPassport?.saveVersion({accountId:passportAccountId(),taskId:key,code:value.solution,reason:'verification',label:'Проверенное решение'});
    }
  }

  // Changes to different fields can be combined. If two devices edited the
  // same field since their common revision, neither device silently wins.
  function merge(base,local,remote){
    const value={...local},conflicts=[];
    for(const [field,incoming] of Object.entries(remote)){
      if(field==='attempts')value[field]=Math.max(local[field]||0,incoming);
      else if(field==='solved')value.solved=!!(local.solved||incoming);
      else if(local[field]===undefined||local[field]===base[field])value[field]=incoming;
      else if(incoming!==base[field]&&incoming!==local[field])conflicts.push(field);
    }
    return {value,conflicts};
  }
  function initialTemplate(task,local){
    return !local.solved&&typeof local.code==='string'&&(!local.code.trim()||local.code===task.starter);
  }
  function pending(ctx){
    const {base,conflicts,outbox}=ctx.cloud;
    const keys=[];
    ctx.oversize=[];
    for(const [key,task] of ctx.tasks){
      if(conflicts[key])continue;
      const value=outbox[key]?.value||read(key);
      if(!outbox[key]){
        if(!base[key]&&Object.keys(value).length===1&&initialTemplate(task,value))continue;
        if(same(value,base[key]?.value||{}))continue;
      }
      if(Object.values(value).some(v=>typeof v==='string'&&v.length>45000)||JSON.stringify(value).length>135000){
        ctx.oversize.push('Занятие '+task.lessonId+' · '+task.title);
        delete outbox[key];
        continue;
      }
      keys.push(key);
    }
    return keys;
  }
  function persist(ctx){
    if(live(ctx))localStorage.setItem(ctx.storage,JSON.stringify(state));
  }
  function paint(ctx,changed){
    if(!live(ctx)||!changed.size||!ctx.ready)return;
    renderNav();
    if([...changed].some(k=>k.startsWith('10-')))window.refreshTeacherTournament?.();
    if(!changed.has(state.currentKey)||freeTerminalLesson!==null)return;
    if(document.body.classList.contains('quiz-mode')||document.body.classList.contains('lesson10-mode'))return;
    if(interactiveRunButton.disabled||document.getElementById('debugPanel').classList.contains('open')){
      ctx.refreshKey=state.currentKey;
      return;
    }
    loadTask();
  }
  function retry(ctx){
    clearTimeout(ctx.retry);
    ctx.retry=setTimeout(()=>sync(ctx),ctx.backoff);
    ctx.backoff=Math.min(ctx.backoff*2,120000);
  }

  async function exchange(ctx){
    const {base,outbox,conflicts}=ctx.cloud;
    const dirty=pending(ctx);
    for(const key of dirty){
      outbox[key]||={key,version:'v-'+crypto.randomUUID(),base:base[key]?.version||'',value:read(key)};
    }
    if(dirty.length)persist(ctx);
    status(ctx,'Синхронизация…');
    const result=await authRequest({action:'syncTeacherProgress',token:ctx.session.token,
      known:Object.fromEntries(Object.entries(base).map(([k,item])=>[k,item.version])),
      changes:dirty.map(key=>outbox[key])});
    if(!live(ctx))return;
    if(!result.success||result.teacherProgress!==1||!Array.isArray(result.items)){
      const message=result.error||'';
      if(!message||/неизвестная операция/i.test(message)){
        ctx.unsupported=true;
        throw Error('Для синхронизации преподавателя обновите Code.gs в Google Apps Script.');
      }
      throw Error(message);
    }
    const changed=new Set();
    for(const item of result.items){
      const {key,version,value}=item;
      if(!ctx.tasks.has(key)||!version||!value)continue;
      const local=read(key);
      if(!base[key]&&value.code!==undefined&&initialTemplate(ctx.tasks.get(key),local))delete local.code;
      const ancestor=base[key]?.value||{};
      const acknowledged=outbox[key]?.version===version;
      const merged=merge(acknowledged?outbox[key].value:ancestor,local,value);
      if(conflicts[key]){
        // An open comparison stays unresolved if a third edit arrives.
        for(const field of conflicts[key]){
          if(local[field]!==value[field]){
            merged.value[field]=local[field];
            if(!merged.conflicts.includes(field))merged.conflicts.push(field);
          }
        }
      }
      if(merged.conflicts.length)conflicts[key]=merged.conflicts;
      else delete conflicts[key];
      if(!same(local,merged.value)){
        write(key,merged.value);
        changed.add(key);
      }
      base[key]={version,value};
      delete outbox[key];
    }
    if(dirty.some(key=>outbox[key]))throw Error('Сервер подтвердил не все задачи.');
    if(ctx.refreshKey&&!interactiveRunButton.disabled&&!document.getElementById('debugPanel').classList.contains('open')){
      changed.add(ctx.refreshKey);
      ctx.refreshKey=null;
    }
    ctx.last=Date.now();
    ctx.backoff=5000;
    ctx.unsupported=false;
    persist(ctx);
    paint(ctx,changed);
  }
  function warnOversize(ctx){
    status(ctx,'Сохранено в браузере','Слишком много текста для таблицы. Сократите запись до 45 000 символов в каждом поле. '+ctx.oversize.join(', '));
  }
  function sync(ctx=active,force=true){
    if(!live(ctx))return Promise.resolve(false);
    clearTimeout(ctx.timer);
    if(ctx.running)return ctx.running;
    if(!force&&(ctx.unsupported||!pending(ctx).length)){
      if(!ctx.unsupported&&ctx.oversize.length)warnOversize(ctx);
      return Promise.resolve(false);
    }
    clearTimeout(ctx.retry);
    ctx.running=(async()=>{
      try{
        await exchange(ctx);
        // Replay queued bytes before a newer draft, including after reload.
        if(live(ctx)&&pending(ctx).length)await exchange(ctx);
        if(!live(ctx))return false;
        if(pending(ctx).length)schedule();
        else if(ctx.oversize.length)warnOversize(ctx);
        else status(ctx,'✓ Синхронизировано',ctx.refreshKey?'Код обновлён на другом устройстве. После остановки нажмите «Синхронизировано».':'');
        return true;
      }catch(error){
        if(!live(ctx))return false;
        const reason=error.name==='QuotaExceededError'?'В браузере нет места. Скопируйте код перед выходом.':error.message;
        status(ctx,'Повторить синхронизацию',reason);
        if(!ctx.unsupported&&!/сеанс истёк|сеанс не найден/i.test(reason))retry(ctx);
        return false;
      }finally{ctx.running=null;}
    })();
    return ctx.running;
  }
  function schedule(){
    const ctx=active;
    if(!live(ctx)||!ctx.ready)return;
    clearTimeout(ctx.timer);
    ctx.timer=setTimeout(()=>sync(ctx,false),1400);
  }
  function edited(){
    if(!live(active))return;
    if(!active.unsupported)status(active,'Сохранено в браузере');
    schedule();
  }
  async function verified(task){
    const ctx=active;
    if(!live(ctx))return {success:false,error:'Войдите как преподаватель.'};
    const key=task.key;
    if(state.solved[key]&&(typeof state.codes[key]==='string'||answerField(task)))state.teacherSolutions[key]=answerSnapshot(task);
    saveState();
    const expected=state.teacherSolutions[key];
    const ok=await sync(ctx);
    const saved=ctx.cloud.base[key]?.value;
    if(!live(ctx)||!ok||ctx.cloud.conflicts[key]||!saved?.solved||saved.solution!==expected)
      return {success:false,error:'Работа осталась в этом браузере. Проверьте статус синхронизации вверху страницы.'};
    return {success:true,teacher:true};
  }

  function compare(ctx){
    if(!live(ctx))return;
    const key=Object.keys(ctx.cloud.conflicts)[0];
    if(!key)return;
    const {version,value:remote}=ctx.cloud.base[key],local=read(key);
    const task=ctx.tasks.get(key);
    const title=document.createElement('h3');
    title.textContent='Занятие '+task.lessonId+' · '+task.title;
    const note=document.createElement('p');
    note.textContent='На двух устройствах есть разные версии. Выберите вариант для синхронизации. Обе версии кода останутся в паспорте решения на этом устройстве.';
    const grid=document.createElement('div');
    grid.className='teacher-comparison';
    const labels={code:'Код',solution:'Проверенное решение',rating:'Сложность',explanation:'Объяснение',a:'Вариант А',b:'Вариант Б',i0:'i = 0',i5:'i = 5',i10:'i = 10'};
    for(const [caption,choice] of [['На этом устройстве',local],['На сервере',remote]]){
      const pane=document.createElement('section');
      const heading=document.createElement('strong');
      heading.textContent=caption;
      pane.append(heading);
      for(const field of ctx.cloud.conflicts[key]){
        if(field==='solution'&&choice.solution===choice.code&&ctx.cloud.conflicts[key].includes('code'))continue;
        const pre=document.createElement('pre');
        pre.textContent=(labels[field]||field)+'\n'+(choice[field]||'Пусто');
        pane.append(pre);
      }
      pane.append(activityButton('Выбрать этот вариант',()=>{
        if(!live(ctx))return;
        if(version!==ctx.cloud.base[key].version||!same(local,read(key))){dialog.close();compare(ctx);return;}
        for(const v of [remote,local]){
          for(const code of [v.solution,v.code])if(code)window.SolutionPassport?.saveVersion({accountId:passportAccountId(),taskId:key,code,reason:'checkpoint',label:'До выбора версии'});
        }
        const value={...local};
        for(const field of ctx.cloud.conflicts[key])value[field]=choice[field];
        write(key,value);
        delete ctx.cloud.conflicts[key];
        saveState();
        dialog.close();
        paint(ctx,new Set([key]));
        sync(ctx);
      }));
      grid.append(pane);
    }
    dialog.replaceChildren(title,note,grid,activityButton('Решить позже',()=>dialog.close()));
    dialog.showModal();
  }
  function detach(){
    const ctx=active;
    if(!ctx)return;
    clearTimeout(ctx.timer);
    clearTimeout(ctx.retry);
    active=null;
    dialog.close();
    dialog.replaceChildren();
    button.hidden=notice.hidden=true;
    notice.textContent='';
  }
  async function start(session){
    detach();
    if(session.role!=='teacher')return;
    state.teacherSolutions||={};
    state.teacherCloud||={base:{},outbox:{},conflicts:{}};
    const ctx=active={session,storage:ACTIVE_STORAGE_KEY,cloud:state.teacherCloud,
      tasks:new Map(allTasks.map(t=>[t.key,t])),last:0,backoff:5000};
    button.hidden=false;
    const games=readLocalJSON('python_course_lesson10_v2_teacher',{})?.code||{};
    for(const [key,task] of ctx.tasks){
      if(task.lessonId===10&&state.codes[key]===undefined&&games[tournament[task.id-1]]?.trim())
        state.codes[key]=games[tournament[task.id-1]];
      if(state.solved[key]&&state.teacherSolutions[key]===undefined&&typeof state.codes[key]==='string'){
        const versions=window.SolutionPassport?.listVersions(passportAccountId(),key)||[];
        state.teacherSolutions[key]=versions.find(v=>v.verification?.type==='success')?.code??state.codes[key];
      }
    }
    await sync(ctx);
    ctx.ready=true;
  }
  button.onclick=()=>{
    if(!live(active))return;
    if(Object.keys(active.cloud.conflicts).length)compare(active);
    else sync();
  };
  window.addEventListener('online',()=>sync());
  window.addEventListener('focus',()=>{
    if(live(active)&&active.ready&&!active.unsupported&&Date.now()-active.last>15000)sync();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&live(active))sync(active,false);
  });
  return {start,detach,schedule,edited,verified,merge,sync,flush:()=>sync(active,false)};
})();
