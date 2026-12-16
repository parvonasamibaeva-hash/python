"""Keyboard regression checks in the shared Python editor, using synthetic accounts."""
from course_browser import api, edit, errors, finish, new, show, switch


def source(text, line=0, ch=0):
    edit(p, text)
    p.evaluate("""pos => {
        editor.setCursor(pos);
        editor.clearHistory();
        editor.focus();
    }""", dict(line=line, ch=ch))


def expect(text):
    actual = p.evaluate('editor.getValue()')
    assert actual == text, (actual, text)


def toggle():
    p.keyboard.press('Control+Period')


def layout_key(key, code, **flags):
    return p.evaluate("""opts => editor.getInputField().dispatchEvent(
        new KeyboardEvent('keydown', {bubbles:true,cancelable:true,ctrlKey:true,...opts})
    )""", dict(key=key, code=code, **flags))


try:
    p = new('t')
    for lesson in (1, 10, 12):
        show(p, lesson).locator('.task-button').first.click()
        source('if True:\n    print("#")', 1, 8)
        p.keyboard.press('Control+Slash')
        expect('if True:\n    # print("#")')
        assert p.evaluate('editor.getCursor().ch') == 10
        assert p.evaluate('state.codes[state.currentKey]===editor.getValue()')
        toggle()
        expect('if True:\n    print("#")')
        print('Task code and draft OK', lesson)

    source('    ', ch=4)
    toggle()
    p.keyboard.type('note')
    expect('    # note')
    toggle()
    expect('    note')
    source('print(1)\n\t#note\n\n    print(2)\nprint(3)')
    p.evaluate('editor.setSelection({line:4,ch:0},{line:0,ch:0})')
    before = p.evaluate('editor.getValue()')
    commented = '# print(1)\n\t# #note\n\n    # print(2)\nprint(3)'
    p.evaluate("""() => {
        window.previousSave = saveState;
        window.saveCount = 0;
        saveState = () => { window.saveCount++; window.previousSave(); };
    }""")
    p.keyboard.press('Control+/')
    expect(commented)
    assert p.evaluate("window.saveCount") == 1
    p.evaluate("saveState = window.previousSave")
    assert p.evaluate('JSON.parse(localStorage.getItem(ACTIVE_STORAGE_KEY)).codes[state.currentKey]') == commented
    assert p.evaluate('editor.historySize().undo') == 1
    assert not layout_key('.', 'Slash')
    expect(before)
    p.keyboard.press('Control+z')
    expect(commented)
    p.keyboard.press('Control+z')
    expect(before)

    source('#print(1)')
    assert not layout_key('ю', 'Period')
    expect('print(1)')
    assert not layout_key('.', 'Slash')
    expect('# print(1)')
    p.keyboard.press('Control+Slash')
    expect('print(1)')
    assert not layout_key('/', 'Unidentified')
    expect('# print(1)')
    layout_key('/', 'Slash', repeat=True)
    layout_key('/', 'Slash', shiftKey=True)
    layout_key('.', 'Period', repeat=True)
    layout_key('.', 'Period', altKey=True)
    p.evaluate("editor.setOption('readOnly',true)")
    toggle()
    expect('# print(1)')
    p.evaluate("editor.setOption('readOnly',false)")
    source('x', ch=1)
    p.keyboard.press('Period')
    expect('x.')
    source('6', ch=1)
    p.keyboard.press('Slash')
    expect('6/')
    print('Selection, undo, layouts and read-only mode OK')

    api(dict(action='setLessonAccess',studentId='a',token='t',lessonId=12,open=True))
    switch(p, 'a')
    show(p, 12).get_by_text('Эксперимент в терминале').click()
    source('print(41)\nprint(42)')
    p.keyboard.press('Control+Slash')
    expect('# print(41)\nprint(42)')
    assert p.evaluate('freeTerminalCodes[freeTerminalLesson]===editor.getValue()')
    p.keyboard.press('Control+Enter')
    p.wait_for_function("!interactiveRunButton.disabled && consoleOutput.innerText.includes('42')")
    assert '41' not in p.inner_text('#consoleOutput')
    p.click('.studio-input summary')
    p.fill('#stdinInput', '123')
    toggle()
    assert p.input_value('#stdinInput') == '123'
    expect('# print(41)\nprint(42)')
    assert not errors, errors
    print('Student experiment, execution and separate input OK')
finally:
    finish()
