const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const student={role:'student',accountId:'a',token:'a',group:'individual',name:'A'};
function server(){
  const sheets={};
  function sheet(name,rows=[[]]){
    let capacity=26;
    return sheets[name]={rows,setFrozenRows(){},getMaxColumns:()=>capacity,insertColumnsAfter:(i,n)=>{capacity+=n;},getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())}),
      getLastRow:()=>rows.length,getLastColumn:()=>rows[0].length,
      getRange:(row,col,n,width)=>({
        getValues:()=>[Array.from({length:width},(_,i)=>rows[row-1][col-1+i]??'')],
        setValue:v=>{rows[row-1][col-1]=v;},
        setValues:batch=>batch.forEach((values,i)=>{
          if(col-1+values.length>capacity)throw Error('Insufficient columns');
          (rows[row-1+i] ||= []).splice(col-1,values.length,...values);
        })
      }),appendRow:r=>rows.push(r),deleteRow:i=>rows.splice(i-1,1)};
  }
  sheet('Аккаунты',[['ID аккаунта','Имя','Логин','Хеш кода','Активен','Создан','Группа'],
    ['a','A','a','',true,'','individual'],['b','B','b','',true,'','individual']]);
  sheet('Доступ к занятиям',[['Занятие','Группа','Открыто','Обновлено','ID аккаунта'],
    [7,'individual',true,'',''],[7,'individual',false,'','a'],[11,'individual',true,'','']]);
  sheet('Задачи');
  sheet('Лист1');
  const db={getSheetByName:n=>sheets[n],insertSheet:n=>sheet(n)};
  const sessions={a:student,b:{...student,accountId:'b',token:'b'},t:{role:'teacher',name:'T'}};
  const crypto=require('node:crypto');
  const cache=new Map(Object.entries(sessions).map(([k,v])=>['session:'+k,JSON.stringify(v)]));
  const ctx=vm.createContext({
    Utilities:{getUuid:crypto.randomUUID,DigestAlgorithm:{},Charset:{},computeDigest:(_,s)=>[...crypto.createHash('sha256').update(s).digest()]},
    ContentService:{MimeType:{JSON:'json'},createTextOutput:s=>({setMimeType:()=>s})},
    SpreadsheetApp:{getActiveSpreadsheet:()=>db,flush(){}},
    CacheService:{getScriptCache:()=>({get:key=>cache.get(key),put:(k,v)=>cache.set(k,v),remove:k=>cache.delete(k)})},
    PropertiesService:{getScriptProperties:()=>({getProperty:()=>'true'})},
    LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})}
  });
  vm.runInContext(read('Code.gs'),ctx);
  for(const row of sheets['Аккаунты'].rows.slice(1))row[3]=ctx.hash_('123456');
  return {ctx,call:(action,params={})=>ctx.handleAction_({token:'t',studentId:'a',lessonId:11,action,...params}),sheets};
}
module.exports={student,server};
