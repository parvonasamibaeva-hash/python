const test=require('node:test');
const assert=require('node:assert/strict');
const {server}=require('./apps_script_fixture');

test('four warmup edits, retries, stale writes and isolated quiz reports',()=>{
  const {ctx,call,sheets}=server();
  call('setLessonAccess',{lessonId:10,open:true});
  const save=n=>ctx.saveQuiz_({token:'a',submissionId:'lesson10-warmup-v1:a',
    date:new Date(1000*n).toISOString(),result:'Занятие 10 — разминка: отвечено '+n+' из 4',
    answers:['один','два','три','четыре'].map((a,i)=>i<n?a:'')});
  for(const n of [1,2,3,4,4])assert.equal(save(n).warmup,true);
  assert.equal(save(2).stale,true);
  assert.equal(sheets['Лист1'].rows.length,2);
  assert.equal(call('getLesson10Warmup',{token:'a'}).answers[3],'четыре');
  assert.throws(()=>call('getLesson10Warmup',{token:'b'}));
  call('setLessonAccess',{lessonId:10,open:true,studentId:'b'});
  assert.equal(call('getLesson10Warmup',{token:'b'}).found,false);
  assert.throws(()=>call('getQuizResults',{token:'a',lesson:10}));
  assert.equal(call('getQuizResults',{lesson:10}).results.length,1);
});

test('completed strings review follows account, even with zero correct',()=>{
  const {ctx,call}=server();
  ctx.saveQuiz_({token:'a',submissionId:'review-a',result:'Занятие 11: 0 / 2',answers:['✗ A','✗ B']});
  assert.ok(call('getLessonAccess',{token:'a'}).reviews.includes('strings-v1'));
  assert.ok(!call('getLessonAccess',{token:'b'}).reviews.includes('strings-v1'));
  assert.deepEqual([...call('getStudentTasksForTeacher').opened],[11]);
  assert.deepEqual([...call('getStudentTasksForTeacher',{studentId:'b'}).opened],[7,11]);
});

test('student drafts reject a parallel edit, tolerate lost acknowledgments and allow explicit resolution',()=>{
  const {call}=server();
  call('setLessonAccess',{lessonId:1,open:true});
  const save=(baseCode,code)=>call('saveDraft',{token:'a',lesson:'Занятие 1',taskId:1,baseCode,code});
  assert.ok(save('','home').success);
  assert.ok(save('','home').success);
  assert.equal(save('','school').remoteCode,'home');
  assert.equal(call('getDrafts',{token:'a'}).drafts[0].code,'home');
  assert.ok(save('home','school').success);
  assert.equal(call('getDrafts',{token:'a'}).drafts[0].code,'school');
  assert.equal(call('getDrafts',{token:'b'}).drafts.length,0);
});
