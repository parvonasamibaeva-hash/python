const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');

function functionBody(name) {
  const start = html.indexOf(`function ${name}`);
  assert.notEqual(start, -1, `function ${name} should exist`);
  const next = html.indexOf('\nfunction ', start + 10);
  return html.slice(start, next === -1 ? html.length : next);
}

test('teacher solution view does not restore student data into the teacher editor', () => {
  const view = functionBody('viewStudentAccount');
  assert.doesNotMatch(view, /restoreStudentProgress\s*\(/);

  assert.match(view, /teacherViewingStudent=/);
  assert.match(view, /studentDashboardRows=/);
  assert.match(view, /Режим просмотра преподавателем/);
  const dashboard = functionBody('buildStudentDashboard');
  assert.doesNotMatch(dashboard, /editor\.setValue|state\.codes|ACTIVE_STORAGE_KEY/);
});

test('task submissions carry a stable id and bounded network request', () => {
  const send = functionBody('sendTaskResult');
  assert.match(send, /taskSubmissionIds/);
  assert.match(send, /submissionId/);
  assert.match(send, /AbortController/);
  assert.match(send, /setTimeout\(\(\)=>controller\.abort\(\),20000\)/);
});

test('local progress and Python input checks remain wired', () => {
  // The CodeMirror 'changes' event batches a multi-line edit into one save.
  const handler = html.split("\n").find(line => line.startsWith("editor.on('changes'"));
  assert.ok(handler, 'listen for grouped edits');
  assert.match(handler, /state\.codes\[t\.key\]=editor\.getValue\(\)/);
  assert.match(handler, /saveState\(\)/);
  assert.match(functionBody('runOneTest'), /inputfun/);
  assert.match(functionBody('checkTask'), /PythonTaskChecker\.run/);
  assert.match(html, /src="checker\.js(?:\?[^"]*)?"/);
  assert.match(html, /lesson1Tasks/);
  assert.match(html, /lesson7Tasks|homeworkTasks/);
  assert.match(functionBody('runOneTest'), /inputfunTakesPrompt:true/);
});

test('verification metadata is saved and sent with task results', () => {
  assert.match(html, /verificationResults/);
  assert.match(functionBody('recordVerificationResult'), /passedTests/);
  assert.match(functionBody('sendTaskResult'), /totalTests/);
  assert.match(functionBody('runPython'), /type==='manual_review'/);
});

test('teacher can open one task for one student without changing automatic completion', () => {
  assert.match(html, /id="taskAccessStudent"/);
  assert.match(html, /id="taskAccessTask"/);
  assert.match(html, /id="taskAccessOpenButton"/);
  assert.match(html, /id="taskAccessResetButton"/);
  assert.match(html, /taskAccessState=result\.taskAccess/);
  assert.match(html, /Автоматическая проверка и отметка решения не изменены/);
});

test('offline task results remain visible for retry', () => {
  assert.match(functionBody('markResultSent'), /unsentResults/);
  assert.match(functionBody('updateSyncLine'), /Отправить ещё раз/);
});

test('solution passport is integrated without replacing the editor', () => {
  assert.match(html, /src="passport\.js(?:\?[^\"]*)?"/);
  assert.match(html, /id="passportContent"/);
  assert.match(html, /SolutionPassport\.recordEvent/);
  assert.match(html, /SolutionPassport\.saveVersion/);
  assert.doesNotMatch(html, /passportCheckpoint\(task,'before_restore'\)/);
  assert.match(html, /stdinInput\.hidden=false/);
  assert.match(html, /presetValue=Array\.isArray\(selectedTestInputs\)/);
  assert.match(html, /Тестовые данные подставлены/);
  assert.match(html, /pendingTerminalInput&&\!pendingTerminalInput\.submitted/);
});
