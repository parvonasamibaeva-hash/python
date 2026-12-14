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

  root.PythonTaskChecker = { VERSION, checkLists, errorCategory, normalizeOutput, normalizeComparableOutput, run };
})(typeof window === 'undefined' ? globalThis : window);
