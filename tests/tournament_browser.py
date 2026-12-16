"""Use the isolated Apps Script and browser setup in course_browser.py."""
from course_browser import api, edit, errors, finish, new, refresh, show, switch

RPS = """from random import randint
player = int(input())
computer = randint(1, 3)
if player == computer:
    print("Ничья")
elif (player == 1 and computer == 2) or (player == 2 and computer == 3) or (player == 3 and computer == 1):
    print("Игрок победил")
else:
    print("Компьютер победил")"""
TOUR = """import random
a = 0
b = 0
for i in range(5):
    x = int(input())
    y = random.randint(1, 3)
    if x == y:
        print("Ничья")
    elif x == 1 and y == 2 or x == 2 and y == 3 or x == 3 and y == 1:
        a += 1
        print("Игрок победил")
    else:
        b += 1
        print("Компьютер победил")
print("Очки игрока:", a)
print("Очки компьютера:", b)
if a > b:
    print("Игрок победил")
elif a < b:
    print("Компьютер победил")
else:
    print("Ничья")"""
PEN = """from random import randint
g = 0
s = 0
for i in range(5):
    x = int(input())
    if x == randint(1,3):
        s += 1
        print("Сейв")
    else:
        g += 1
        print("Гол")
print("Голы:",g)
print("Сейвы:",s)"""
EXTRA = """import random
g = 0
s = 0
while g < 3 and s < 3:
    x = int(input())
    while x < 1 or x > 3:
        x = int(input())
    if x == random.randint(1,3):
        s += 1
    else:
        g += 1
    print(g,s)
print("Ударов:",s+g)
print("Голы:",g)
print("Сейвы:",s)
if g > s:
    print("Игрок победил")
else:
    print("Вратарь победил")"""


def grant(action, **kw):
    assert api(dict(token='t', action=action, studentId='a', lessonId=10, **kw))['success']


def project(p, key, section):
    f = p.frame_locator("#lesson10Frame")
    f.locator('#'+section+'.selected').wait_for(timeout=6000)
    assert p.evaluate("state.currentKey") == key
    assert p.locator(".CodeMirror:visible").count() == 1
    assert p.is_visible("#debugOpenButton")
    assert not f.locator('textarea').count()
    return f


def typed(p, text, command):
    p.keyboard.type(text, delay=55)
    p.locator('.CodeMirror-hint').filter(has_text=command).first.wait_for(timeout=3500)
    p.keyboard.press('Enter')


def accepted(p, n, code):
    edit(p, code)
    p.click('#runButton')
    try:
        p.wait_for_function(f"state.confirmedSolved['10-{n}']",timeout=7500)
    except Exception:
        print(p.inner_text('#status'),p.inner_text('#consoleOutput')[:220])
        raise
    assert p.is_disabled('#runButton')


try:
    grant('setLessonAccess', open=True)
    a = new('a')
    a.set_default_timeout(6000)
    a.evaluate("""localStorage.setItem('python_course_lesson10_v2_account_a',
        JSON.stringify({code:{base:'print(123)'},checks:{'step-theory':true}}))""")
    a.evaluate("delete state.tournamentImported; saveState()")
    a.reload()
    a.wait_for_function("!startingAccount && !document.getElementById('sessionBar').hidden")
    show(a,10).locator('.task-button').first.click()
    game = project(a,'10-1','base')
    assert a.evaluate("editor.getValue()") == "print(123)"
    assert not game.locator('[data-panel=tournament]').is_visible()
    assert not game.locator('[data-panel=bonus]').is_visible()
    game.locator('[data-panel=warmup]').click()
    assert '\n' in game.locator('.quiz pre').first.text_content()
    game.locator('[data-panel=base]').click()
    grant('setTaskAccess',taskId=4,open=True)
    refresh(a)
    game.locator('[data-panel=advanced]').click()
    project(a,'10-4','advanced')
    grant('setTaskAccess',taskId=4,open=None)
    refresh(a)
    show(a,10).locator('.task-button').first.click()
    game = project(a,'10-1','base')
    assert not game.locator('[data-panel=advanced]').is_visible()
    assert a.evaluate("editor.getValue()") == "print(123)"
    edit(a,"")
    a.locator('.CodeMirror').first.click()
    typed(a,"pri","print")
    a.keyboard.type('("')
    assert a.evaluate("editor.getValue()") == 'print("")'
    a.keyboard.type('test")')
    a.keyboard.press('Enter')
    typed(a,"randi","randint")
    assert a.evaluate("editor.getValue()").endswith("randint")
    edit(a, "if True:")
    a.evaluate("editor.setCursor({line:0,ch:8});editor.focus()")
    a.keyboard.press('Enter')
    assert a.evaluate("editor.getValue()").endswith("\n    ")
    a.keyboard.press('Backspace')
    assert a.evaluate("editor.getValue()").endswith("\n")
    edit(a, "name=input('Имя? ')\nprint('Привет',name)")
    a.click('#interactiveRunButton')
    a.fill('#terminalInput','Маша')
    a.press('#terminalInput','Enter')
    a.wait_for_function("!interactiveRunButton.disabled")
    assert a.locator('#passportContent [data-passport-version]').count() == 1
    assert 'Привет Маша' in a.inner_text('#consoleOutput')
    a.click('#interactiveRunButton')
    a.wait_for_selector('#terminalInput')
    edit(a,'print(4)')
    assert a.is_disabled('#runButton')
    a.click('#stopRunButton')
    a.wait_for_function("!interactiveRunButton.disabled")
    assert not a.is_visible('#terminalInput')
    edit(a,'from random import randint\nx=randint(1,3)\nprint(x)')
    a.click('#debugOpenButton')
    a.click('#debugNextButton')
    a.click('#debugNextButton')
    assert a.is_enabled('#debugBackButton')
    a.click('#debugBackButton')
    a.click('#debugCloseButton')
    assert a.evaluate("editor.getOption('readOnly')") is False
    assert a.locator('#passportContent').inner_text() or a.locator('#passportContent').text_content()
    print("Typing, paired quotes, indentation, input, stop, debugger and history passed")
    edit(a,'print(0)')
    for n in range(1,3):
        a.click('#runButton')
        a.wait_for_function(f"state.attempts['10-1']==={n}")
    assert a.is_visible('#hintBox') and not game.locator('[data-panel=tournament]').is_visible()
    a.wait_for_function("state.draftBase?.['10-1']==='print(0)'")
    work=new('a')
    show(work,10).locator('.task-button').first.click()
    project(work,'10-1','base')
    assert work.evaluate('editor.getValue()')=='print(0)'
    accepted(a,1,RPS)
    for i,section,source in [(2,'tournament',TOUR),(3,'bonus',PEN),(4,'advanced',EXTRA)]:
        game.locator('[data-panel='+section+']').click()
        project(a,'10-'+str(i),section)
        assert not a.evaluate("editor.getValue()")
        a.locator('.CodeMirror').first.click()
        typed(a,"pri","print")
        accepted(a,i,source)
    def check(n,source):
        return a.evaluate("([n,src])=>checkTask(getLesson(10).tasks[n-1],src)",[n,source])["type"]

    assert check(1,'from random import randint\nx=input()\ny=randint(1,3)\nprint("Игрок победил. Компьютер победил. Ничья")')=='wrong_answer'
    assert check(4,EXTRA.replace('x < 1 or x > 3','x == 0'))!='success'
    assert game.locator('#progress-label').inner_text()=='2 из 2'
    game.locator('[data-panel=base]').click()
    assert a.evaluate("editor.getValue()")==RPS
    print("All four projects checked, drafts restored, student progression passed")
    a.reload()
    project(a,'10-1','base')
    assert a.evaluate("editor.getValue()")==RPS
    switch(a,'b')
    assert a.is_hidden('#lesson10View') and not a.evaluate("editor.getValue()").startswith('from random')
    t = new('t')
    show(t,10).locator('.task-button').nth(1).click()
    f = project(t,'10-2','tournament')
    assert f.locator('.tab:visible').count()==7
    edit(t,'print(input())')
    t.click('#interactiveRunButton')
    t.wait_for_selector('#terminalInput')
    t.evaluate('openQuiz(null,1)')
    assert t.is_visible('#quizView') and not t.is_visible('#lesson10View')
    t.evaluate('closeQuiz()')
    project(t,'10-2','tournament')
    assert t.is_enabled('#interactiveRunButton') and not t.is_visible('#terminalInput')
    assert t.evaluate("editor.getValue()")=='print(input())'
    t.set_viewport_size({'width':390,'height':844})
    f.locator('[data-panel=advanced]').click()
    project(t,'10-4','advanced')
    assert t.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert f.locator('html').evaluate("e=>e.scrollWidth<=e.clientWidth")
    print("Teacher, manual access, mobile and checker regressions passed")
    assert not errors, errors
finally:
    finish()
