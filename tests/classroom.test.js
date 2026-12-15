const test=require('node:test');
const assert=require('node:assert/strict');
const {server}=require('./apps_script_fixture');
const first={token:'a',kind:'help',lesson:11,task:0,section:'quiz',requestId:'request-111',message:'Вопрос про строки'};

test('help is private and independent of grades and permissions',()=>{
  const {call,sheets}=server();
  assert.throws(()=>call('getClassroom',{token:'a'}));
  assert.throws(()=>call('requestHelp',{...first,token:'t'}));
  assert.throws(()=>call('requestHelp',{...first,lesson:7}));
  assert.throws(()=>call('requestHelp',{...first,kind:'bug',message:' '}));
  assert.equal(call('requestHelp',first).requests.length,1);
  assert.throws(()=>call('cancelHelp',{token:'b',requestId:first.requestId}));
  assert.throws(()=>call('resolveHelp',first));
  assert.equal(call('getLessonAccess',{token:'b'}).classroom.requests.length,0);
  assert.equal(call('getLessonAccess',{token:'a'}).reviews.length,0);
  assert.equal(sheets['Задачи'].rows.length,1);
  assert.equal(call('getClassroom').students.find(s=>s.id==='a').solved.length,0);
  call('cancelHelp',first);
  assert.equal(call('getClassroom').requests.length,0);
});

test('one place in the queue, separate issue reports, retries after resolution',()=>{
  const {call,sheets}=server();
  call('requestHelp',first);
  call('requestHelp',first);
  call('requestHelp',{...first,requestId:'request-222'});
  call('requestHelp',{...first,kind:'bug',requestId:'report-3333',message:'=1+2'});
  call('requestHelp',{...first,token:'b',requestId:'request-444'});
  assert.equal(call('getClassroom').requests.length,3);
  assert.ok(sheets['Помощь на занятии'].rows[2].includes("'=1+2"));
  call('resolveHelp',{requestId:first.requestId});
  call('resolveHelp',{requestId:first.requestId});
  assert.equal(call('requestHelp',first).closed,true);
  assert.equal(call('getClassroom').requests.length,2);
  assert.equal(call('getLessonAccess',{token:'a'}).classroom.requests.length,1);
});
test('teacher only sees active screens for open lessons, no submitted source',()=>{
  const {call}=server();
  const data={token:'b',activity:{lesson:7,task:1,section:'task',failed:3,code:'secret'}};
  assert.equal(call('classroomActivity',data).watching,false);
  call('getClassroom');
  assert.equal(call('classroomActivity',data).watching,true);
  const roster=call('getClassroom').students;
  assert.equal(roster.find(s=>s.id==='b').screen.failed,3);
  assert.ok(!JSON.stringify(roster).includes('secret'));
  call('setLessonAccess',{studentId:'b',lessonId:7,open:false});
  assert.equal(call('getClassroom').students.find(s=>s.id==='b').screen,null);
});

test('progressive hints keep the author sequence and diagnose the first mismatch',()=>{
  const vm=require('node:vm'),fs=require('node:fs');
  const source=fs.readFileSync(require.resolve('../course-activities.js'),'utf8');
  const ctx={};
  vm.runInNewContext(source.slice(source.indexOf('function practiceHintSteps')),ctx);
  const authored=['a','b','c'];
  assert.equal(ctx.practiceHintSteps({lessonId:12},authored),authored);
  assert.match(ctx.outputHint({}, {expected:'1\n2',actual:'1\n4'}),/№2/);
  assert.match(ctx.outputHint({}, {expected:'a b',actual:'ab'}),/пробелы/);
  assert.match(ctx.outputHint({}, {expected:'A',actual:'a'}),/заглавная/);
  assert.doesNotMatch(ctx.outputHint({answerMode:'number'}, {expected:'4',actual:''}),/print/);
});
