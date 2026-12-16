const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {server,student}=require('./apps_script_fixture');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const sandbox={window:{}};
vm.runInNewContext(read('lists-lesson.js'),sandbox);
const lesson=JSON.parse(JSON.stringify(sandbox.window.listsLesson));
const html=read('index.html');
const responses=lesson.questions.map(q=>q.answer||[].concat(q.correct).map(n=>'ABCDEFG'[n]).join(''));
const review={token:'a',submissionId:'review-1',reviewId:lesson.reviewId,responses};
const settings={lessonId:12,open:true};
const ids=lesson.tasks.map(t=>t.id);
lesson.tasks.forEach(t=>{t.lessonId=lesson.id;t.key='12-'+t.id;});
function setup(){
  const {ctx,call,sheets}=server();
  const submit=(taskId,token='a')=>ctx.saveTask_({token,taskId,lesson:'Занятие 12',submissionId:token+':12-'+taskId,solution:'checked'});
  const access=token=>call('getLessonAccess',{token});
  return {ctx,call,sheets,submit,access};
}

test('one catalog entry, stable workbook IDs and no bonus in the required total',()=>{
  assert.equal(lesson.accessDefault,false);
  assert.deepEqual(ids,[4,5,6,7,8,9,10,18,19,1,2,11,13,14,3,12,16,17,20,21,22,15]);
  assert.deepEqual(lesson.tasks.filter(t=>t.optional).map(t=>t.id),[18,19,11,12,16,17,20,21,22,15]);
  assert.equal(lesson.chapters.length,14);
  assert.equal(lesson.experiment.length,9);
  assert.equal(html.match(/lessons\.push\(window.listsLesson\)/g).length,1);
  assert.ok(lesson.tasks.every(t=>t.tests.length&&t.hint.split('\n\n').length>=3));
  assert.equal(lesson.questions.length,27);
  assert.equal(new Set(lesson.questions.map(q=>q.id)).size,27);
  assert.equal(responses[25],'ABDEF');
  for(const q of lesson.questions)if(q.options)assert.equal(q.options.length,q.comments.length);
});

test('display numbers follow the route while journal rows keep the original lookup keys',()=>{
  const ui=vm.createContext({getLesson:()=>lesson});
  vm.runInContext(html.slice(html.indexOf('function journalTaskNumber('),html.indexOf('function teacherDashboardTaskList(')),ui);
  lesson.tasks.forEach((t,index)=>{
    const number=index+1;
    assert.equal(t.displayNumber,number);
    assert.ok(t.title.startsWith('Задача '+number+'. '));
    const saved={lesson:'Занятие 12',taskId:String(t.id),title:'Старое название'};
    const shown=ui.journalRow(saved);
    assert.equal(saved.taskId,String(ids[index]));
    assert.equal(shown.taskId,String(number));
    assert.equal(ui.journalTaskNumber(saved.lesson,saved.taskId),number);
    assert.equal('Задача '+number+'. '+shown.title,t.title);
    assert.equal(ui.journalTaskNumber('Занятие 11',t.id),t.id);
  });
});

test('server review is per account, complete, resumable, and has no pass mark',()=>{
  const {ctx,call,access,submit,sheets}=setup();
  assert.throws(()=>ctx.saveQuiz_(review),/не открыл/);
  call('setLessonAccess',settings);
  assert.throws(()=>submit(4),/повторение/);
  assert.throws(()=>ctx.saveQuiz_({...review,responses:responses.slice(1)}),/27/);
  assert.throws(()=>ctx.saveQuiz_({...review,responses:responses.map(()=> '')}),/ответ/);
  assert.throws(()=>ctx.saveQuiz_({...review,token:'b'}),/не открыл/);
  assert.throws(()=>submit(23),/нет/);
  const wrong=responses.map(x=>['3','6'].includes(x)?'0':x==='A'?'B':'A');
  assert.equal(ctx.saveQuiz_({...review,responses:wrong}).reviewId,lesson.reviewId);
  assert.ok(ctx.saveQuiz_(review).duplicate);
  assert.equal(sheets['Лист1'].rows.length,2);
  assert.ok(sheets['Лист1'].rows[1].includes('Занятие 12: 0 / 27'));
  assert.ok(sheets['Лист1'].getMaxColumns()>=33);
  assert.equal(access('a').reviews[0],lesson.reviewId);
  assert.equal(access('b').reviews.length,0);
  assert.ok(submit(4).success);
  assert.throws(()=>submit(4,'b'),/не открыл/);
  call('setLessonAccess',{...settings,studentId:'',group:'individual'});
  call('setLessonAccess',{...settings,studentId:'b',open:false});
  assert.throws(()=>submit(4,'b'),/не открыл/);
  call('setLessonAccess',{...settings,studentId:'b',open:null});
  assert.throws(()=>submit(4,'b'),/повторение/);
});

test('client and Code.gs agree for each step, including an out-of-order success and a pending delivery',()=>{
  const {ctx,call,access,submit,sheets}=setup();
  const ui=vm.createContext({authSession:student,getLesson:()=>lesson,lessonIsVisibleForCurrentStudent:()=>true,
    state:{confirmedSolved:{},unsentResults:{},solved:{}},taskAccessState:{}});
  vm.runInContext(html.slice(html.indexOf('function taskCompletionConfirmed('),html.indexOf('function firstAvailableStudentTask(')),ui);
  function compare(expected,pending){
    const permissions=access('a');
    ui.taskAccessState=permissions.taskAccess;
    ui.state.completedReviews=permissions.reviews;
    for(const row of call('getStudentTasks',{token:'a'}).tasks)ui.state.confirmedSolved['12-'+row['№ задачи']]=true;
    const visible=ids.filter(id=>ui.taskIsAvailable({key:'12-'+id,id,lessonId:12}));
    assert.deepEqual(visible,expected);
    for(const id of ids){
      const check=()=>ctx.assertPreviousTaskCompleted_(student,12,id);
      if(expected.includes(id)&&id!==pending)assert.doesNotThrow(check);
      else assert.throws(check,/предыдущую|повторение/);
    }
  }
  assert.throws(()=>call('setLessonTaskAccess',settings),/не открыл/);
  call('setLessonAccess',settings);
  compare([]);
  call('setTaskAccess',{...settings,taskId:9});
  call('setLessonTaskAccess',settings);
  compare(ids);
  assert.equal(call('getStudentTasks',{token:'a'}).tasks.length,0);
  call('setLessonTaskAccess',{...settings,open:null});
  compare([9]);
  submit(9);
  call('setTaskAccess',{...settings,open:null,taskId:9});
  compare([9]);
  ctx.saveQuiz_(review);
  assert.ok(sheets['Лист1'].rows[1].includes('Занятие 12: 27 / 27'));
  compare([4,9]);
  ui.state.solved['12-4']=true;
  ui.state.unsentResults['12-4']={solution:'checked'};
  compare([4,9]);
  for(const id of ids.filter(id=>id!==9)){
    submit(id);
    assert.ok(submit(id).duplicate);
    const next=ids.find(x=>x!==9&&ids.indexOf(x)>ids.indexOf(id));
    compare(ids.filter(x=>ids.indexOf(x)<=ids.indexOf(id)||x===next||x===9));
  }
  assert.equal(sheets['Задачи'].rows.length,23);
  assert.equal(call('getTeacherTasks').tasks.length,22);
  assert.equal(call('getStudentTasks',{token:'b'}).tasks.length,0);
});

test('defer only after reaching an optional step, resume after reload without solving it',()=>{
  const {ctx,call,access,submit}=setup();
  const defer=(taskId,token='a')=>call('deferListTask',{lessonId:12,token,taskId});
  call('setLessonAccess',settings);
  assert.throws(()=>defer(18),/повторение/);
  ctx.saveQuiz_(review);
  assert.throws(()=>defer(4),/необязательную/);
  assert.throws(()=>defer(18),/предыдущую/);
  assert.throws(()=>defer(18,'b'),/не открыл/);
  const ui=vm.createContext({authSession:student,getLesson:()=>lesson,lessonIsVisibleForCurrentStudent:()=>true,
    state:{confirmedSolved:{},completedReviews:[lesson.reviewId]},taskAccessState:{}});
  vm.runInContext(html.slice(html.indexOf('function taskCompletionConfirmed('),html.indexOf('function firstAvailableStudentTask(')),ui);
  for(const t of lesson.tasks){
    assert.equal(ui.nextRouteTask(lesson).id,t.id);
    assert.ok(ui.taskIsAvailable(t));
    const next=lesson.tasks[ids.indexOf(t.id)+1];
    if(next){
      assert.ok(!ui.taskIsAvailable(next));
      assert.throws(()=>submit(next.id),/предыдущую/);
    }
    if(t.optional){
      defer(t.id);
      defer(t.id);
      ui.state.deferredListTasks=access('a').deferredListTasks;
      assert.ok(ui.taskIsDeferred(t));
      assert.ok(!ui.taskCompletionConfirmed(t));
    }else{
      submit(t.id);
      ui.state.confirmedSolved[t.key]=true;
    }
  }
  ctx.saveQuiz_({...review,submissionId:'second'});
  assert.equal(access('a').deferredListTasks.length,10);
  assert.equal(access('b').deferredListTasks.length,0);
  assert.equal(call('getTeacherTasks').tasks.length,12);
  assert.ok(submit(11).success);
  assert.ok(submit(15).success);
});

test('drafts, ratings and confirmed code stay in the authenticated account',()=>{
  const {call,submit}=setup();
  const payload={token:'a',studentId:'b',lesson:'Занятие 12',taskId:18};
  call('setLessonAccess',settings);
  call('setTaskAccess',{...settings,taskId:18});
  call('saveDraft',{...payload,code:'n=int(input())',failed:2});
  assert.equal(call('getDrafts',{token:'a'}).drafts[0].failed,2);
  assert.equal(call('getDrafts',{token:'b'}).drafts.length,0);
  assert.throws(()=>call('rateTask',{...payload,rating:3}),/не найдено/);
  submit(18);
  call('rateTask',{...payload,rating:4});
  assert.throws(()=>call('rateTask',{...payload,token:'b',rating:5}),/не открыл/);
  const row=call('getStudentTasks',{token:'a'}).tasks[0];
  assert.equal(row['Сложность'],4);
  assert.equal(row['Решение'],'checked');
});

test('independent CPython answers for every example, quiz program and hidden list variant',()=>{
  const variants=vm.runInNewContext(read('checker.js').replace('root.PythonTaskChecker =','root.variants=t=>({hidden:listVariants(t),expected:t.original?[t.original,...listVariants(t)].map(a=>listExpected(t.id,a)):[]});root.PythonTaskChecker =')+'\nvariants');
  const data=lesson.tasks.map(t=>({...t,...variants(t)}));
  const totals=execFileSync('python3',['-c',String.raw`
import json,sys,ast,contextlib,io,statistics
d=json.load(sys.stdin)
def run(code):
    with contextlib.redirect_stdout(io.StringIO()) as buf:
        exec(code,{})
    return buf.getvalue().strip()
n=0
for _,blocks in d['chapters']:
    for b in blocks:
        if isinstance(b,dict) and 'out' in b:
            assert run(b['code'])==b['out'],b
            n+=1
for q in d['questions']:
    if 'print(' in q['code']:
        try: answer=run(q['code'])
        except IndexError: answer='Произойдёт ошибка.'
        assert answer==(q['answer'] if 'answer' in q else q['options'][q['correct']]),q
        n+=1
for t in d['tasks']:
    key=t['id']
    if key not in [4,5,6,7,8,9,10,15,18]:
        for case in t['tests']:
            vals=case['input']
            m=int(vals[0]) if vals else 0
            rows=vals[1:m+1]
            if key==1: result=list(range(m+1))[1:]
            if key==2: result=[chr(97+i) for i in range(m)]
            if key==3: result=[i for i in range(1,m+1) if i%2]
            if key==11:
                env={}
                exec(t['starter'].split('print()')[0],env)
                result=env['numbers1']+env['numbers1']+8*env['numbers2']+env['numbers3']
            if key==12: result=[chr(96+i)*i for i in range(1,27)]
            if key==13: result=rows
            if key==14: result=[int(x)*int(x)*int(x) for x in rows]
            if key==16: result=sorted([m//k for k in range(1,m+1) if m%k==0])
            if key==17: result=[int(rows[i])+int(rows[i-1]) for i in range(1,m)]
            if key==19: result=[ch for word in rows for ch in word]
            if key==20:
                k=int(vals[-1])
                result=''.join(word[k-1] for word in rows if len(word)>=k)
            if key==21: result=' '.join(str(1<<j) for j in range(m))
            if key==22:
                selected=[]
                for x in range(100,1000):
                    if 100<=(x//100)*(x//10%10)*(x%10)<=999: selected.append(x)
                    if len(selected)==m: break
                result=' '.join(map(str,selected))
            assert str(result)==case['expected'],(key,case,result)
            n+=1
        continue
    if key==15:
        for i,a in enumerate([t['original']]+t['hidden']):
            result=[len(a),a[-1],a[::-1],'YES' if 5 in a and 17 in a else 'NO',a[1:-1]]
            assert result==t['expected'][i]
            if not i: assert '\n'.join(map(str,result))==t['tests'][0]['expected']
            n+=1
        continue
    if t['id']==18:
        for case in t['tests']:
            seq=list(map(int,case['input'][1:]))
            assert len(seq)==int(case['input'][0])
            del seq[1::2]
            assert seq==ast.literal_eval(case['expected'])
            n+=1
        continue
    for i,a in enumerate([t['original']]+t['hidden']):
        result={4:lambda:a[16],5:lambda:a[-1],6:lambda:a[:6],7:lambda:sum([min(a),max(a)]),
                8:lambda:statistics.mean(a),9:lambda:a[:3]+['Зеленый']+a[4:6]+['Фиолетовый'],
                10:lambda:a[::-1]}[t['id']]()
        assert result==t['expected'][i],(t['id'],result)
        if i==0:assert result==ast.literal_eval(t['tests'][0]['expected'])
        n+=1
print(n)
`],{input:JSON.stringify({...lesson,tasks:data}),encoding:'utf8'});
  assert.ok(Number(totals)>115);
});
