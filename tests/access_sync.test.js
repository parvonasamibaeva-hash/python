const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html'),strings=read('strings-lesson.js');
function between(s,start,end){
  const i=s.indexOf(start),j=s.indexOf(end,i+1);
  assert.ok(i>=0&&j>i,start);
  return s.slice(i,j);
}
const student={role:'student',accountId:'a',token:'a',group:'individual',name:'A'};
function server(){
  const sheets={};
  function sheet(name,rows=[[]]){
    return sheets[name]={rows,getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())}),
      getLastRow:()=>rows.length,getLastColumn:()=>rows[0].length,
      getRange:(row,col,n,width)=>({
        getValues:()=>[Array.from({length:width},(_,i)=>rows[row-1][col-1+i]??'')],
        setValues:([values])=>{rows[row-1].splice(col-1,values.length,...values)}
      }),appendRow:r=>rows.push(r),deleteRow:i=>rows.splice(i-1,1)};
  }
  sheet('Аккаунты',[['ID аккаунта','Имя','Логин','Хеш кода','Активен','Создан','Группа'],
    ['a','A','a','',true,'','individual'],['b','B','b','',true,'','individual']]);
  sheet('Доступ к занятиям',[['Занятие','Группа','Открыто','Обновлено','ID аккаунта'],
    [7,'individual',true,'',''],[7,'individual',false,'','a'],[11,'individual',true,'','']]);
  sheet('Задачи');
  const db={getSheetByName:n=>sheets[n],insertSheet:n=>sheet(n)};
  const sessions={a:student,b:{...student,accountId:'b',token:'b'},t:{role:'teacher',name:'T'}};
  const ctx=vm.createContext({
    SpreadsheetApp:{getActiveSpreadsheet:()=>db,flush(){}},
    CacheService:{getScriptCache:()=>({get:key=>JSON.stringify(sessions[key.slice(8)])})},
    PropertiesService:{getScriptProperties:()=>({getProperty:()=>'true'})},
    LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})}
  });
  vm.runInContext(read('Code.gs'),ctx);
  return {ctx,call:(action,params={})=>ctx.handleAction_({token:'t',studentId:'a',lessonId:11,action,...params}),sheets};
}
test('closed lesson rejects grants, even when group allows it. Opening only that lesson restores access',()=>{
  const {call}=server();
  for(const action of ['setTaskAccess','setLessonTaskAccess']){
    assert.throws(()=>call(action,{lessonId:7,taskId:1,open:true}),/не открыл/);
  }
  assert.equal(call('setLessonAccess',{lessonId:7,open:true}).access['student:a:7'],true);
  assert.ok(call('setTaskAccess',{lessonId:7,taskId:1,open:true}).taskAccess['student:a:7:1'].open);
});
test('one student and one lesson only, no solved flags, individual grants survive reset',()=>{
  const {ctx,call,sheets}=server();
  assert.throws(()=>call('setLessonTaskAccess',{token:'a',open:true}),/прав/);
  call('setTaskAccess',{open:true,taskId:4});
  for(let i=0;i<2;i++)call('setLessonTaskAccess',{open:true});
  assert.equal(sheets['Доступ к задачам'].rows.length,3);
  assert.equal(call('getStudentTasks',{token:'a',includeWorkspace:true}).tasks.length,0);
  assert.equal(Object.keys(call('getLessonAccess',{token:'b'}).taskAccess).length,0);
  const allow=(id,l,t)=>ctx.assertPreviousTaskCompleted_({accountId:id},l,t);
  assert.doesNotThrow(()=>allow('a',11,22));
  assert.throws(()=>allow('a',10,3),/предыдущую/);
  assert.throws(()=>allow('b',11,22),/предыдущую/);
  call('setLessonTaskAccess',{open:null});
  assert.throws(()=>allow('a',11,22),/предыдущую/);
  assert.doesNotThrow(()=>allow('a',11,4));
});
test('late server reply and repeated delivery produce one row, followed by task 2',()=>{
  const {ctx,call}=server();
  const submit=id=>ctx.saveTask_({token:'a',taskId:id,lesson:'Занятие 11',submissionId:'a:11-'+id,solution:'ok'});
  assert.throws(()=>submit(2),/предыдущую/);
  assert.ok(submit(1).success);assert.ok(submit(1).duplicate);assert.ok(submit(2).success);
  const a=call('getStudentTasks',{token:'a',includeWorkspace:true});
  assert.equal(a.tasks.length,2);assert.equal(a.permissions.accessVersion,4);
  assert.equal(call('getStudentTasks',{token:'b',includeWorkspace:true}).tasks.length,0);
  call('setLessonTaskAccess',{open:true});assert.ok(submit(21).success);
  call('setLessonAccess',{open:false});assert.throws(()=>submit(22),/не открыл/);
});
test('active route after removed tasks in lessons 5 and 8',()=>{
  const {ctx}=server();
  const rows=[['ID аккаунта','Результат','Занятие','№ задачи'],['a','Решена','Занятие 8',13],['a','Решена','Занятие 5',12]];
  for(let id=1;id<=9;id++)ctx.assertPreviousTaskCompleted_(student,8,id,rows);
  ctx.assertPreviousTaskCompleted_(student,5,14,rows);
});
test('lesson 11 shows only accessible tasks after review and awaits confirmation',()=>{
  const c=vm.createContext({authSession:student,state:{solved:{},confirmedSolved:{},unsentResults:{}},
    taskAccessState:{},isStudent:()=>true,lessonIsVisibleForCurrentStudent:()=>true,
    getProgress:()=>c.progress,progress:{},LESSON_ID:11});
  c.window=c;
  vm.runInContext(between(strings,'const lesson11Tasks =','if (!lessons.some')+
    "lesson11Tasks.forEach(t=>{t.lessonId=11;t.key='11-'+t.id});"+
    between(html,'function taskCompletionConfirmed(','function firstAvailableStudentTask(')+
    between(strings,'const baseTaskIsAvailable =','const baseRunInteractive =')+
    'this.list=()=>lesson11Tasks.filter(taskIsAvailable).map(t=>t.id).join(",");',c);
  assert.equal(c.list(),'');c.progress.quizDone=true;assert.equal(c.list(),'1');
  c.state.unsentResults['11-1']=true;c.state.solved['11-1']=true;assert.equal(c.list(),'1');
  c.state.confirmedSolved['11-1']=true;assert.equal(c.list(),'1,2');
  c.taskAccessState['student:a:11:*']={open:true};assert.equal(c.list().split(',').length,22);
  assert.doesNotMatch(between(strings,'const baseRenderNav','const baseTheoryButtonClick'),/className\s*=\s*'task-button/);
});
test('failed save keeps original verified snapshot, retries once with same id and a fresh token',async()=>{
  const sent=[],timers=[];
  const t={key:'11-1',lessonId:11,id:1,title:'T'};
  const c=vm.createContext({authSession:{...student},ACTIVE_STORAGE_KEY:'a',storageKeyForAccount:s=>s.accountId,
    state:{codes:{'11-1':'verified'},solved:{'11-1':true},attempts:{},ratings:{},unsentResults:{},confirmedSolved:{}},
    draftTimers:{},navigator:{onLine:true},currentTask:()=>t,window:{addEventListener(){}},
    setTimeout:(f,n)=>{if(n!==20000)timers.push(f)},clearTimeout(){},AbortController,saveState(){},updateStats(){},updateSyncLine(){},showStatus(){},
    fetch:async(_,opts)=>{sent.push(JSON.parse(opts.body));if(sent.length===1)throw Error('offline');return {ok:true,json:async()=>({success:true})}},QUIZ_RESULTS_URL:''});
  vm.runInContext(between(html,'function markResultSent(','async function submitManualReview('),c);
  assert.equal((await c.sendTaskResult(t)).success,false);
  assert.equal(c.state.confirmedSolved[t.key],undefined);
  assert.equal(c.state.unsentResults[t.key].token,undefined);assert.equal(timers.length,1);
  c.state.codes[t.key]='edited';c.authSession={...student,token:'new'};
  timers.shift()();assert.equal(sent.length,1);
  await Promise.all([c.sendTaskResult(t),c.sendTaskResult(t)]);
  assert.equal(sent.length,2);assert.equal(sent[1].token,'new');
  assert.equal(sent[1].submissionId,sent[0].submissionId);assert.equal(sent[1].solution,'verified');
  assert.equal(c.state.confirmedSolved[t.key],true);assert.equal(c.state.unsentResults[t.key],undefined);
});
test('a temporary whoami error preserves the session, explicit expiry logs out',async()=>{
  let count=0;
  const c=vm.createContext({document:{getElementById:()=>({})},authSession:student,
    authRequest:async()=>{throw new Error('timeout')},showAuthScreen(){},showAuthMessage(){},logoutAccount(){count++}});
  vm.runInContext('let startingAccount=false;const retrySession={};'+between(html,'async function restoreSession()', 'retrySession.onclick=restoreSession;'),c);
  await c.restoreSession();assert.equal(count,0);
  assert.equal(vm.runInContext('retrySession.hidden',c),false);
  c.authRequest=async()=>({success:false,error:'Сеанс истёк. Войди снова.'});
  await c.restoreSession();assert.equal(count,1);
});
test('refresh picks up a new lesson without replacing the current editor. A stale response cannot change accounts',async()=>{
  const c=vm.createContext({authSession:student,lessonAccessState:{'individual:1':true},taskAccessState:{},lessonAccessGroup:'individual',
    COURSE_CONFIG:{maxLessonNumber:36},localStorage:{setItem(){}},AUTH_STORAGE_KEY:'key',freeTerminalLesson:null,
    currentTask:()=>({lessonId:1}),taskIsAvailable:()=>true,document:{body:{classList:{contains:()=>false}},getElementById:()=>({style:{}})},
    renderNav(){},loadTask(){throw Error('replaced editor')},refreshAccess:{},showAccessNotice(){},startingAccount:false});
  vm.runInContext(between(html,'let accessInFlight=', 'refreshAccess.onclick='),c);
  c.authRequest=async()=>({success:true,access:{'individual:1':true,'student:a:7':true}});
  await c.refreshLessonAccess();assert.equal(c.lessonAccessState['student:a:7'],true);
  c.authRequest=async()=>{c.authSession={...student,accountId:'b'};c.lessonAccessState={};return {success:true,access:{'student:a:7':true}}};
  await c.refreshLessonAccess();assert.equal(c.lessonAccessState['student:a:7'],undefined);
});
