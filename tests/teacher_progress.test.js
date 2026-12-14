const test=require('node:test');
const assert=require('node:assert/strict');
const {server}=require('./apps_script_fixture');
const send=(ctx,changes=[],known={},token='t')=>ctx.call('syncTeacherProgress',{token,changes,known});
const change=(key,value,base='',version='revision-1')=>({key,version,base,value});
const sheet='Прогресс преподавателя';

test('teacher data is inaccessible to both students and absent from reports',()=>{
  const ctx=server();
  assert.throws(()=>send(ctx,[],{},'a'),/прав/);
  assert.throws(()=>send(ctx,[],{},'unknown'),/Сеанс/);
  assert.equal(send(ctx).items.length,0);
  assert.equal(ctx.sheets[sheet],undefined);
  const items=send(ctx,[change('12-4',{code:'print(1)',solved:true,rating:4})]).items;
  assert.equal(items.length,1);
  assert.equal(ctx.call('getTeacherTasks').tasks.length,0);
  for(const token of ['a','b']){
    assert.throws(()=>send(ctx,[change('12-4',{code:'other'})],{},token),/прав/);
    assert.equal(ctx.call('getStudentTasks',{token}).tasks.length,0);
    assert.equal(ctx.call('getDrafts',{token}).drafts.length,0);
  }
  assert.equal(send(ctx).items[0].value.code,'print(1)');
});

test('retry after lost response and stale write preserve the accepted revision',()=>{
  const ctx=server();
  const first=change('11-1',{code:'дом',attempts:2});
  const next=change('11-1',{code:'работа',solved:true,solution:'работа'},first.version,'revision-2');
  send(ctx,[first]);
  assert.equal(send(ctx,[first]).items[0].value.code,'дом');
  assert.equal(send(ctx,[],{'11-1':first.version}).items.length,0);
  send(ctx,[next]);
  const stale=send(ctx,[first,change('1-2',{code:'новая задача'})]);
  assert.equal(stale.items.find(x=>x.key==='11-1').value.code,'работа');
  assert.equal(ctx.sheets[sheet].rows.length,3);
  assert.equal(send(ctx).items.length,2);
});

test('teacher data does not turn into formulas, dates, or truncated Unicode',()=>{
  const ctx=server();
  const value={code:'=1+1\n'+'Я'.repeat(44990),solution:'x'.repeat(972)+'🌱'.repeat(22000),i0:'x'.repeat(3800),solved:true};
  send(ctx,[change('6-5',value)]);
  const row=ctx.sheets[sheet].rows[1];
  assert.equal(row[0],'task:6-5');
  for(const cell of row.slice(2,5)){
    assert.match(cell,/^json:/);
    assert.ok(cell.length<50000);
  }
  assert.deepEqual(JSON.parse(JSON.stringify(send(ctx).items[0].value)),value);
});

test('invalid fields, keys and duplicate changes cannot partially migrate data',()=>{
  const ctx=server();
  const good=change('9-1',{code:'a'});
  for(const bad of [change('__proto__',{code:'x'}),change('1-2',{rating:6}),
    change('1-2',{token:'private'}),change('1-2',{code:'a'.repeat(45001)}),good]){
    assert.throws(()=>send(ctx,[good,bad]));
  }
  assert.equal(send(ctx).items.length,0);
});
