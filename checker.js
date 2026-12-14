(function (root) {
  'use strict';

  const VERSION = 'python-checker-v2';

  function normalizeOutput(value) {
    return String(value == null ? '' : value).replace(/\r\n/g, '\n').trim();
  }

  function normalizeComparableOutput(value) {
    return normalizeOutput(value).replace(/(?<![\w])(-?\d+\.\d+)(?![\w])/g, (token) => {
      const number = Number(token);
      return Number.isFinite(number) ? String(number) : token;
    });
  }

  function errorCategory(error) {
    const text = String(error || '').toLowerCase();
    if (/syntaxerror|invalid syntax|eol while scanning|string literal|unexpected eof/.test(text)) return 'syntax_error';
    if (/indentationerror|unexpected indent|unindent/.test(text)) return 'indentation_error';
    if (/valueerror|invalid literal/.test(text)) return 'input_value_error';
    if (/eoferror|недоста|more input|входных данных/.test(text)) return 'missing_input';
    if (/timelimit|execution limit|too many instructions|time limit|infinite/.test(text)) return 'timeout';
    if (/zerodivisionerror|division by zero/.test(text)) return 'division_by_zero';
    if (/nameerror|name .* is not defined/.test(text)) return 'name_error';
    if (/typeerror|unsupported operand type|can only concatenate/.test(text)) return 'type_error';
    if (/indexerror/.test(text)) return 'index_error';
    if (/keyerror/.test(text)) return 'key_error';
    if (/attributeerror/.test(text)) return 'attribute_error';
    return 'runtime_error';
  }

  function baseResult(type, category, totalTests, passedTests) {
    return { type, category, checkerVersion: VERSION, passedTests: Number(passedTests) || 0, totalTests: Number(totalTests) || 0, checkedAt: new Date().toISOString() };
  }

  async function run(options) {
    const task = options && options.task;
    const code = String(options && options.code || '').trim();
    const runTest = options && options.runTest;
    const customCheckers = options && options.customCheckers || {};
    if (!task || typeof runTest !== 'function') return baseResult('invalid', 'checker_configuration', 0, 0);
    if (!code) return baseResult('invalid', 'empty_code', 0, 0);
    if (task.checker) {
      const checker = customCheckers[task.checker];
      if (typeof checker !== 'function') return baseResult('manual_review', 'unsupported_checker', 0, 0);
      const custom = await checker(code);
      if (!custom || custom.type === 'manual_review') return Object.assign(baseResult('manual_review', (custom && custom.category) || 'manual_review', 0, 0), custom || {});
      return Object.assign(baseResult(custom.type || 'wrong_answer', custom.category || custom.type || 'custom_checker', custom.totalTests || 0, custom.passedTests || 0), custom);
    }
    const tests = Array.isArray(task.tests) ? task.tests : [];
    if (!tests.length) return baseResult('manual_review', 'no_tests', 0, 0);
    let passedTests = 0;
    for (let index = 0; index < tests.length; index += 1) {
      const test = tests[index] || {};
      let result;
      try { result = await runTest(code, Array.isArray(test.input) ? test.input : []); }
      catch (error) { result = { ok: false, error: String(error && error.message || error) }; }
      if (!result || !result.ok) {
        const error = result && result.error;
        return Object.assign(baseResult('execution_error', errorCategory(error), tests.length, passedTests), { failedTest: index + 1, error: String(error || 'Неизвестная ошибка выполнения.') });
      }
      const actual = normalizeComparableOutput(result.output);
      const expected = normalizeComparableOutput(test.expected);
      if (actual !== expected) return Object.assign(baseResult('wrong_answer', 'wrong_output', tests.length, passedTests), { failedTest: index + 1, expected: test.expected, actual: result.output });
      passedTests += 1;
    }
    return baseResult('success', 'all_tests_passed', tests.length, passedTests);
  }
  // Parse the pupil's actual Python. Strings, examples in comments and list literals
  // are not evidence of indexing, slicing or deletion.
  function listPlan(sk, code, task) {
    const parse = sk.parse('<stdin>', code);
    const tree = sk.astFromParse(parse.cst, '<stdin>', parse.flags);
    const kinds = new Set();
    let literal;
    function visit(node) {
      if (!node || !node._astname) return;
      kinds.add(node._astname);
      if(node.op?.prototype?._astname)kinds.add(node.op.prototype._astname);
      if(node._astname==='Index' && node.value?.func?.id?.v==='slice')kinds.add('Slice');
      if (node._astname === 'List' && task.original &&
          node.elts.length === task.original.length &&
          node.elts.every((e, i) => (e.n || e.s)?.v === task.original[i])) literal ||= node;
      for (const value of Object.values(node)) {
        if (Array.isArray(value)) value.forEach(visit);
        else if (value?._astname) visit(value);
      }
    }
    visit(tree);
    return {kinds, literal};
  }

  function listVariants(task) {
    // Preserve the supplied lengths, order of primes and the positions of both
    // colours to replace. Both positive and negative indices remain valid.
    switch (task.id) {
      case 4: case 5: case 6:
        return [[73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,163,167,173],
          [13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97]];
      case 7: return [[2.5,-8,3,7.25,4,0,-8],[-1,-3,-5,-9,-10,-2,-7]];
      case 8: return [[0,2,4,6,8,10,12,14,16,20],[-6,-4,-2,0,2,4,6,8,10,12]];
      case 9: return [['Rose','Gold','Lime','Green','Sky','Navy','Violet'],
        ['Red','Blue','Yellow','Green','Red','Orange','Violet']];
      case 10: return [['A','B','C','D','E','F','G','H','I','J'],task.original.slice().reverse()];
      case 15: {
        const both=task.original.slice();
        both[0]=17;
        both[both.length-1]=3;
        const only17=task.original.map(x=>x===5?17:x);
        return [both,only17,task.original.map(x=>x+20)];
      }
      default: return [];
    }
  }

  function listExpected(id, a) {
    switch (id) {
      case 4: return a[16];
      case 5: return a[a.length-1];
      case 6: return a.slice(0,6);
      case 7: return Math.min(...a) + Math.max(...a);
      case 8: return a.reduce((x,y)=>x+y,0)/a.length;
      case 9: return a.map(x=>x==='Green'?'Зеленый':x==='Violet'?'Фиолетовый':x);
      case 10: return a.slice().reverse();
      case 15: return [a.length,a[a.length-1],a.slice().reverse(),
        a.includes(5)&&a.includes(17)?'YES':'NO',a.slice(1,-1)];
    }
  }

  function sameListOutput(output, expected) {
    const s = String(output).trim();
    if (typeof expected === 'number') {
      return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s) && Math.abs(Number(s)-expected)<1e-9;
    }
    // Fixtures contain only simple words or integers, with no embedded quotes.
    try {
      const got=JSON.parse(s.replace(/'/g,'"'));
      return Array.isArray(got) && got.length===expected.length && got.every((x,i)=>x===expected[i]);
    } catch { return false; }
  }

  function matchesListTask(id,output,expected) {
    if(id===15){
      const lines=normalizeOutput(output).split('\n');
      return lines.length===5&&lines.every((line,i)=>i===3?
        line.trim()===expected[i]:sameListOutput(line,expected[i]));
    }
    if(id===20||id===21||id===22)return normalizeOutput(output)===expected;
    return sameListOutput(output,expected);
  }

  async function checkLists(task, code, runTest, sk) {
    const variants=listVariants(task), totalTests=task.tests.length+variants.length;
    const failure=(category,feedback,passedTests=0)=>({type:'wrong_answer',category,feedback,totalTests,passedTests});
    let passedTests=0;
    for (const test of task.tests) {
      const result=await runTest(code,test.input);
      if (!result.ok) return {type:'execution_error',category:errorCategory(result.error),error:result.error,totalTests,passedTests};
      const expected=task.original?listExpected(task.id,task.original):
        test.expected.startsWith('[')?JSON.parse(test.expected.replace(/'/g,'"')):test.expected;
      if (!matchesListTask(task.id,result.output,expected)) return {...failure('wrong_output','',passedTests),expected:test.expected,actual:result.output};
      passedTests++;
    }
    if(!task.operation&&!variants.length)return {type:'success',category:'all_tests_passed',totalTests,passedTests};
    let plan;
    try { plan=listPlan(sk,code,task); }
    catch { return {type:'manual_review',category:'list_syntax'}; }
    if(task.operation==='ConcatRepeat'){
      if(!plan.kinds.has('Add')||!plan.kinds.has('Mult'))
        return failure('required_operation','Используй оба действия над списками. Объедини части знаком + и повтори нужные части знаком *.');
    }else if (task.operation && !plan.kinds.has(task.operation)) {
      return failure('required_operation',{Index:'Получи элемент по индексу в квадратных скобках.',Slice:'Используй срез с двоеточием.',Delete:'Для удаления используй оператор del.'}[task.operation]);
    }
    if (variants.length) {
      if (!plan.literal) {
        if (plan.kinds.has('BinOp') || plan.kinds.has('For') || plan.kinds.has('While') || plan.kinds.has('Subscript'))
          return {type:'manual_review',category:'alternative_list_source'};
        return failure('missing_list','Верни исходный список из условия и получи ответ из его элементов.');
      }
      const {lineno,col_offset}=plan.literal;
      const lines=code.split('\n');
      const start=lines.slice(0,lineno-1).reduce((n,line)=>n+line.length+1,0)+col_offset;
      // The matched AST literal consists solely of simple scalar constants.
      const end=code.slice(start).replace(/#[^\n]*/g,m=>' '.repeat(m.length)).indexOf(']');
      if(code[start]!=='['||end<0)return {type:'manual_review',category:'alternative_list_source'};
      for(const values of variants){
        const source=code.slice(0,start)+JSON.stringify(values)+code.slice(start+end+1);
        const result=await runTest(source,[]);
        if (!result.ok || !matchesListTask(task.id,result.output,listExpected(task.id,values)))
          return failure('list_values','На примере ответ верный. При замене значений в списке результат отличается. Проверь, что программа получает ответ из списка.',passedTests);
        passedTests++;
      }
    }
    return {type:'success',category:'all_tests_passed',totalTests,passedTests};
  }

  function configurePractice(tasks,phoneOutput) {
    const byKey=Object.fromEntries(tasks.map(t=>[t.key,t]));
    function extra(id,inputs,expected){
      const t=byKey['2-'+id];
      t.exampleCount=1;
      for(const input of inputs)t.tests.push({input,expected:expected(...input)});
    }
    extra(13,[['Аня','14'],['Лев','17'],['Маша','9']],(name,n)=>'Привет, '+name+'! Через год тебе будет '+(+n+1)+' лет.');
    extra(14,[['Мяч','120','1'],['Ручка','5','11'],['Книга','25','3']],(name,c,n)=>
      'Товар: '+name+'\nЦена: '+c+'\nКоличество: '+n+'\nИтого: '+c*n);
    extra(17,[['10000'],['90909'],['24016']],s=>'Первая цифра: '+s[0]+'\nСредняя цифра: '+s[2]+'\nПоследняя цифра: '+s[4]);
    extra(19,[['999100'],['450450'],['101999']],s=>{
      const a=Number(s.slice(0,3)),b=Number(s.slice(3));
      return 'Первая часть: '+a+'\nВторая часть: '+b+'\nСумма: '+(a+b)+'\nРазность: '+(a-b)+'\nПроизведение: '+a*b;
    });
    extra(20,[['Мяч','20.5','3','0'],['Линейка','4.25','2','2.25'],['Сок','9.5','1','5']],(name,c,n,d)=>
      'Товар: '+name+'\nТовары: '+c*n+'\nДоставка: '+d+'\nИтого: '+(c*n+Number(d)));
    for(const key of ['4-14','5-10']){
      const t=byKey[key];
      t.tests=[['50','50'],['60','55']].map(input=>({input,expected:phoneOutput(...input.map(Number))}));
      t.problem+='\n\nВводи минуты и количество SMS по одному числу в строке. Сохрани подписи и порядок строк из примеров. Строку для каждого вида перерасхода выводи только при превышении лимита.';
    }
    for(const t of tasks.filter(t=>t.lessonId===6)){
      // The persisted number is also the prerequisite order. Never move a saved solution.
      t.title=t.title.replace(/^Задача \d+\./,'Задача '+t.id+'.');
    }
    for(const key of ['2-9','2-10']){
      Object.assign(byKey[key],{starter:'',tests:[],answerOnly:true,examples:'Заполни все поля и нажми «Проверить решение».'});
    }
    byKey['6-6'].problem='Начни с i = 0. На каждом шаге программа выводит i, затем увеличивает его на 1. Предскажи вывод для каждого условия. Запиши числа через пробел и проверь прогноз в терминале.';
    byKey['6-16'].problem+='\nВыводи Python! на каждой итерации с новой строки.';
    const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i+1));
    const numbers=(id,inputs,fn)=>{
      const t=byKey['6-'+id];
      t.tests=inputs.map(n=>({input:n===null?[]:[String(n)],expected:fn(n).join('\n')}));
      t.exampleCount=1;t.checker='loop';
    };
    numbers(11,[null],()=>[45]);
    numbers(12,[null],()=>seq(10,i=>seq(10,j=>i*j).join(' ')));
    numbers(13,[null],()=>[500500]);
    for(const id of [11,13])byKey['6-'+id].problem+='\nДля проверки выведи только сумму исходной последовательности. Пояснения запиши в комментариях и обсуди с преподавателем.';
    for(const id of [17,19]){
      const pass='programmingisthebest',t=byKey['6-'+id];
      t.checker='loop';t.exampleCount=1;
      t.tests=[[pass],['ошибка',pass],['','Programmingisthebest','123',pass]].map(input=>({input,expected:''}));
      t.problem+='\nВажно остановиться сразу после правильного пароля. Текст сообщений не проверяется.';
    }
    const videos=byKey['6-18'];
    videos.tests=[['Космос','Мой фильм'],[],['Стоп','стоп!','3','3']].map(names=>({input:[...names,'стоп'],expected:names.join('\n')}));
    videos.exampleCount=1;videos.checker='loop';
    numbers(23,[80457,4,5,99044,123456789],n=>String(n).split('').reverse().filter(c=>+c>4));
    numbers(24,[null],()=>seq(11,i=>(i-1)*10+' '+(32+(i-1)*18)));
    numbers(25,[7,1,0,13],n=>seq(10,i=>n*i));
    numbers(26,[6,1,2,7,27],n=>{
      const out=[];
      while(n!==1){n=n%2?3*n+1:n/2;out.push(n)}
      return out;
    });
    for(const id of [23,26])byKey['6-'+id].problem+='\nЕсли выводить нечего, оставь вывод пустым.';
  }

  async function checkPractice(task,code,runTest,sk){
    const isString=task.lessonId===11,id=task.id,totalTests=isString?2:task.tests.length;
    let passedTests=0;
    const fail=feedback=>({type:'wrong_answer',feedback,category:'wrong_output',totalTests,passedTests});
    for(const test of task.tests){
      const r=await runTest(code,test.input);
      if(!r.ok)return {type:'execution_error',category:errorCategory(r.error),error:r.error,totalTests,passedTests};
      let output=normalizeComparableOutput(r.output),expected=normalizeComparableOutput(test.expected);
      if(!isString){
        if(test.input.length&&r.inputsUsed!==test.input.length)return fail('Проверь, сколько раз вызывается input() и когда завершается цикл.');
        if([17,19].includes(id)){passedTests++;continue}
        if(id===12||id===25)output=output.replace(/-?\d+\s*[*xх×·]\s*\d+\s*=\s*/gi,'');
        if(id===24)output=output.replace(/°?[СCFЦФ]|->|→|[:=|]/gi,' ');
        if(id!==18){
          output=output.trim().replace(/\s+/g,' ');
          expected=expected.trim().replace(/\s+/g,' ');
        }
      }
      if(output!==expected)return {...fail(''),actual:r.output,expected:test.expected};
      passedTests++;
    }
    let kinds;
    try{kinds=listPlan(sk,code,task).kinds}catch{return {type:'manual_review',category:'syntax_analysis'}}
    if(isString){
      const slice=id>2;
      if(!kinds.has(slice?'Slice':'Index'))return fail(slice?'Используй срез с двоеточием.':'Обратись к символу по индексу.');
      const original='In 2010, someone paid 10k Bitcoin for two pizzas.';
      const variant=Array.from(original,(_,i)=>String.fromCharCode(65+i%26)).join('');
      if(!code.includes(original))return {type:'manual_review',category:'alternative_string_source'};
      const expected={1:variant[7],2:variant[original.indexOf('w')],10:variant.slice(0,12),11:variant.slice(-9),
        12:Array.from(variant).filter((_,i)=>!(i%7)).join(''),13:Array.from(variant).reverse().join('')}[id];
      const changed=await runTest(code.replaceAll(original,variant),[]);
      if(!changed.ok||normalizeOutput(changed.output)!==expected){
        if(/\.r?(?:find|index)\s*\(/.test(code))return {type:'manual_review',category:'dynamic_index'};
        return fail('Получи результат из исходной строки по позиции. Проверь индекс или границы среза.');
      }
      passedTests++;
    }else{
      if([13,17,19].includes(id)&&!kinds.has('While'))return fail('Используй цикл while.');
      if(id===17&&!kinds.has('Break'))return fail('Для выхода из цикла используй break.');
      if(id===19&&kinds.has('Break'))return fail('Заверши цикл с помощью условия while без break.');
    }
    return {type:'success',category:'all_tests_passed',totalTests,passedTests};
  }

  root.PythonTaskChecker = { configurePractice,checkPractice,VERSION, checkLists, errorCategory, normalizeOutput, normalizeComparableOutput, run };
})(typeof window === 'undefined' ? globalThis : window);
