"""Regression cases for the shared student workspace. Run like lists_browser.py."""
from course_browser import api, new, show, refresh, edit, finish, errors, switch


def call(action, **data):
    result = api(dict(token="t", action=action, **data))
    assert result["success"], result
    return result


def pick(p, key):
    p.evaluate("key=>selectTask(key)", key)
    assert p.evaluate("currentTask().key") == key


def reload(p):
    p.reload()
    p.wait_for_function("!startingAccount && !document.getElementById('sessionBar').hidden")


try:
    for n in [1, 2, 6, 10]:
        call("setLessonAccess", studentId="a", lessonId=n, open=True)
    for n in [2, 6]:
        call("setLessonTaskAccess", studentId="a", lessonId=n, open=True)
    a = new("a")
    t = new("t")
    checks = {
        "6-11": "i=0\ns=0\nwhile i<10:\n s+=i\n i+=1\nprint(s)",
        "6-12": "for a in range(1,11):\n for b in range(1,11):\n  print(a,'*',b,'=',a*b)",
        "6-13": "i=1\ns=0\nwhile i<=1000:\n s+=i\n i+=1\nprint(s)",
        "6-17": "while True:\n if input()=='programmingisthebest':\n  break",
        "6-18": "s=input()\nwhile s!='стоп':\n print(s)\n s=input()",
        "6-19": "while input()!='programmingisthebest':\n pass",
        "6-23": "n=int(input())\nwhile n:\n if n%10>4:\n  print(n%10)\n n//=10",
        "6-24": "for i in range(0,101,10):\n print(i,i*1.8+32)",
        "6-25": "n=int(input())\nfor i in range(1,11):\n print(n*i)",
        "6-26": "n=int(input())\nwhile n!=1:\n if n%2==0:\n  n//=2\n else:\n  n=3*n+1\n print(n)",
    }
    for n, index in [(1,"7"),(2,"-10"),(10,":12"),(11,"-9:"),(12,"::7"),(13,"::-1")]:
        checks[f"11-{n}"] = 's="In 2010, someone paid 10k Bitcoin for two pizzas."\nprint(s['+index+'])'
    def check(key,code):
        return t.evaluate("([key,c])=>checkTask(allTasks.find(t=>t.key===key),c)",[key,code])
    for key,code in checks.items():
        result=check(key,code)
        assert result["type"]=="success",(key,result)
        assert check(key,"print(1)")["type"]!="success"
    for key in ["2-13","2-14","2-17","2-19","2-20","11-1","11-2","11-10","11-11","11-12","11-13"]:
        example=t.evaluate("key=>allTasks.find(t=>t.key===key).tests[0].expected",key)
        assert check(key,"print("+repr(example)+")")["type"]!="success",key
    pick(t, "2-9")
    for i, v in enumerate(["int", "float", "str", "str", "float"]):
        t.locator("#answerFields select").nth(i).select_option(v)
    t.click("#runButton")
    t.wait_for_function("document.getElementById('status').innerText.includes('сохранены')")
    other_teacher = new("t")
    pick(other_teacher, "2-9")
    assert other_teacher.locator("#answerFields select").nth(1).input_value() == "float"
    assert other_teacher.is_disabled("#runButton")
    other_teacher.close()
    pick(a, "2-9")
    assert a.is_hidden("#editorWrap")
    for i, v in enumerate(["int", "int", "str", "str", "float"]):
        a.locator("#answerFields select").nth(i).select_option(v)
    a.click("#runButton")
    assert "4 из 5" in a.inner_text("#status")
    a.locator("#answerFields select").nth(1).select_option("float")
    a.click("#runButton")
    a.wait_for_function("state.confirmedSolved['2-9']")
    pick(a, "2-10")
    a.fill("#answerFields input", "1020")
    a.click("#runButton")
    assert "Заполни" in a.inner_text("#status")
    a.select_option("#answerFields select", index=3)
    a.click("#runButton")
    a.wait_for_function("state.confirmedSolved['2-10']")
    pick(a, "6-6")
    for i, n in enumerate([10, 11, 5]):
        a.locator("#answerFields input").nth(i).fill(" ".join(map(str, range(n))))
    a.click("#runButton")
    a.wait_for_function("state.confirmedSolved['6-6']")
    assert a.evaluate("getLesson(6).tasks.slice(0,23).every(t=>t.title.startsWith('Задача '+t.id+'.'))")
    show(a, 11).get_by_text("Повторение изученного").click()
    for _ in range(2):
        a.fill("#quizTextAnswer", a.evaluate("activeQuizQuestions[quizState.index].answer"))
        a.click("#quizTextSubmit")
        a.click("#quizNextButton")
    a.wait_for_function("state.completedReviews.includes('strings-v1')")
    a.click("#quizBackButton")
    show(t, 11).get_by_text("Повторение изученного").click()
    t.click("#quizTeacherButton")
    t.wait_for_selector("#quizTeacherResults details")
    assert "2 / 2" in t.inner_text("#quizTeacherResults")
    t.click("#quizBackButton")
    show(a, 10).locator(".task-button").first.click()
    game = a.frame_locator("#lesson10View iframe")
    game.locator('.tab[data-panel="warmup"]').click()
    for i in range(4):
        game.locator(".quiz").nth(i).locator("button.answer").first.click()
    game.get_by_text("✓ Ответы сохранены в таблицу преподавателя.").wait_for()
    work = new("a")
    assert show(work, 11).locator(".task-button").count() == 1
    pick(work, "2-10")
    assert work.input_value("#answerFields input") == "1020"
    show(work, 10).locator(".task-button").first.click()
    frame = work.frame_locator("#lesson10View iframe")
    frame.locator('.tab[data-panel="warmup"]').click()
    frame.locator(".answer.picked").nth(3).wait_for()
    call("setLessonAccess", studentId="a", lessonId=10, open=False)
    refresh(work)
    assert work.is_hidden("#lesson10View")
    refresh(a)
    pick(a, "1-1")
    pick(work, "1-1")
    edit(a, "print('home')")
    a.evaluate("flushDraft(currentTask(),authSession)")
    edit(work, "print('school')")
    work.evaluate("flushDraft(currentTask(),authSession)")
    assert "Две версии" in work.inner_text("#draftStatus")
    work.get_by_text("Оставить мою").click()
    work.wait_for_function("!state.dirtyDrafts['1-1']")
    reload(a)
    pick(a, "1-1")
    assert a.evaluate("editor.getValue()") == "print('school')"
    review = api(dict(type="manualReview",token="a",lesson="Занятие 1",taskId=1,
                      taskTitle="Проверка",code="print('Здравствуй, мир!')",attemptId="review"))
    refresh(a)
    assert "На проверке" in a.inner_text("#runButton")
    call("setManualReviewStatus", reviewId=review["reviewId"], status="Принято")
    refresh(a)
    assert a.evaluate("state.confirmedSolved['1-1'] && taskIsAvailable(allTasks[1])")
    a.click("#studentDashboardButton")
    a.wait_for_selector(".student-lesson-card")
    t.evaluate("viewStudentAccount('a','A')")
    assert t.inner_text("#studentOverallCount") == a.inner_text("#studentOverallCount") == "4 / 81"
    t.click("#studentDashboardBack")
    t.wait_for_selector(".teacher-lesson-card")
    t.evaluate("""buildTeacherDashboard(['a','b'].map(accountId=>({name:'Иван',accountId,
                  taskId:'1',lesson:'Занятие 6',result:'Решена',failed:0})),6)""")
    assert t.locator(".teacher-student-name").count() == 2
    assert "подтверждено 2" in t.locator(".teacher-task-row").first.inner_text()
    switch(work, "b")
    assert work.evaluate("!state.solved['2-10'] && !state.practiceAnswers?.['2-10']")
    assert not errors
    print("Forms, reviews, tournament, drafts, profiles and account isolation passed")
finally:
    finish()
