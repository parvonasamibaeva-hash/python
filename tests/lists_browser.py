"""Run from the repository root with Python Playwright, Chromium and Node.js.
The only permitted network GETs are the site's public CDN assets. Set COURSE_CDN
to a local copy for offline runs and CHROMIUM for a custom browser executable.
Every Apps Script call goes to Code.gs in a local Node VM with synthetic sheets.
"""

from course_browser import (
    api,
    drop,
    edit,
    errors,
    finish,
    lesson,
    new,
    refresh,
    sent,
    show,
    switch,
    tasks,
)

try:
    p = new("t")
    a = new("a")
    b = new("b")
    assert tasks(p) == 22 and lesson(a).count() == lesson(b).count() == 0
    order_ids = [
        4,
        5,
        6,
        7,
        8,
        9,
        10,
        18,
        19,
        15,
        1,
        2,
        11,
        13,
        14,
        3,
        12,
        16,
        17,
        20,
        21,
        22,
    ]

    def menu_ids(page):
        return [
            int(t.split(".")[0].split()[1])
            for t in lesson(page).locator(".task-button").all_text_contents()
        ]

    display_numbers = list(range(1, 23))
    assert menu_ids(p) == display_numbers
    grid = show(p, 12).locator('.task-button')
    assert grid.nth(7).get_attribute('title') == 'Задача 8. Удалите нечётные индексы'
    assert grid.nth(8).get_attribute('title') == 'Задача 9. Символы всех строк'
    assert grid.nth(9).get_attribute('title') == 'Задача 10. Все сразу 1'
    assert grid.nth(10).get_attribute('title') == 'Задача 11. Список чисел'
    assert grid.nth(18).get_attribute('title') == 'Задача 19. Суммы двух'
    assert grid.last.get_attribute('title') == 'Задача 22. Трёхзначные числа'
    assert grid.nth(7).evaluate("""e => {
        const next=e.nextElementSibling;
        return next.dataset.number==='9' && next.offsetTop===e.offsetTop && next.offsetLeft>e.offsetLeft;
    }""")
    for number in range(1, 13):
        summary = show(p, number).get_by_text("Итоги занятия", exact=True)
        assert summary.count() == 1
        assert summary.evaluate("""button => {
            const first = button.parentElement.querySelector('.task-button');
            return first && (button.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
        }""")
        summary.click()
        assert p.inner_text("#modalTitle") == f"Занятие {number} · Итоги занятия"
        assert len(p.inner_text("#modalBody .course-book > p")) > 100
        assert "undefined" not in p.inner_text("#modalBody")
        p.click("#closeTheory")
    show(a, 11).get_by_text("Итоги занятия", exact=True).click()
    assert a.get_by_text("Пройти повторение", exact=True).is_visible()
    a.click("#closeTheory")
    p.click("#teacherDashboardButton")
    p.wait_for_function("accessReady")
    p.select_option("#taskAccessLesson", "12")
    assert (
        p.locator("#taskAccessTask option").evaluate_all(
            "options => options.map(o=>Number(o.value))"
        )
        == order_ids
    )
    p.select_option("#taskAccessStudent", "a")

    def grant(widget):
        p.click("#" + widget)
        p.wait_for_function("!accessBusy")
        refresh(a)
        refresh(b)
        assert lesson(b).count() == 0
        print(widget, tasks(a), p.locator("#taskAccessMessage").inner_text()[:100])

    assert p.is_disabled("#taskAccessOpenButton")
    p.click('[data-access-mode="student"]')
    p.select_option("#lessonAccessStudent", "a")
    # The second form has a different pupil. The card must use its own selection.
    p.select_option("#taskAccessStudent", "b")

    def card_grant(number, label):
        action = p.locator(f'[data-grant-lesson="{number}"]')
        assert action.inner_text() == label
        action.click()
        p.wait_for_function("!accessBusy")
        refresh(a)
        refresh(b)
        assert lesson(b).count() == 0

    card_grant(11, "Открыть все задачи")
    assert lesson(a, 11).locator(".task-button").count() == 22
    assert lesson(b, 11).locator(".task-button").count() == 0
    card_grant(11, "Вернуть обычный порядок")
    assert lesson(a, 11).locator(".task-button").count() == 0
    card_grant(12, "Открыть занятие ученику")
    assert p.is_disabled("#openAllTasks")
    p.select_option("#taskAccessStudent", "a")
    assert p.is_enabled("#openAllTasks")
    l = show(a)
    assert tasks(a) == 0 and "только после повторения" in l.inner_text()
    summary = l.locator(".lesson-summary")
    assert summary.get_attribute("data-progress") == "0 / 12"
    summary.click()
    assert "Основа · 0 из 12" in a.inner_text("#modalBody")
    assert "Семнадцатый элемент" not in a.inner_text("#modalBody")
    assert a.get_by_text("Пройти повторение", exact=True).is_visible()
    a.click("#closeTheory")
    assert tasks(a) == 0
    l.get_by_text("Теория", exact=True).click()
    assert a.locator("#modalBody .course-book details").count() == 14
    a.click("#closeTheory")
    l.get_by_text("Эксперимент в терминале").click()

    assert a.locator("#practiceSteps details").count() == 9 and a.is_visible(
        "#editorCard"
    )
    edit(
        a,
        "a=[1, 2, 3]\na[-1]=4\na.append(5)\na.extend([6,7])\ndel a[1::2]\nprint(a[::-1])",
    )
    a.click("#debugOpenButton")
    a.click("#debugEndButton")
    assert "[6, 4, 1]" in a.inner_text("#consoleOutput")
    a.click("#debugBackButton")
    a.click("#debugCloseButton")
    edit(a, "x = [1,2,3,4,5]\nprint(x[::-1])")
    a.click("#interactiveRunButton")
    a.wait_for_function(
        "document.querySelector('#consoleOutput').textContent.includes('[5, 4, 3, 2, 1]')"
    )
    l.get_by_text("Повторение изученного").click()
    order = a.evaluate("activeQuizQuestions.map(q=>q.id)")
    assert sorted(order) == list(range(1, 28))
    for i in range(27):
        q = a.evaluate("activeQuizQuestions[quizState.index]")
        if q.get("type") == "number":
            a.fill("#quizTextAnswer", q["answer"])
            a.click("#quizTextSubmit")
        elif isinstance(q["correct"], list):
            for j in q["correct"]:
                a.click(f'[data-option="{j}"]')
            a.click("#quizQuestionArea .activity-button")
        else:
            a.click(
                '[data-option="%s"]'
                % (
                    (q["correct"] + 1) % len(q["options"])
                    if q["id"] == 1
                    else q["correct"]
                )
            )
        assert a.is_visible("#quizFeedback")
        assert tasks(a) == 0
        if i == 4:
            a.reload()
            a.wait_for_selector("#sessionBar:visible")
            show(a).get_by_text("Повторение изученного").click()
            assert a.evaluate(
                "activeQuizQuestions.map(q=>q.id)"
            ) == order and a.evaluate("quizState.index===4 && quizState.answered")
        if i == 26:
            drop.append("quiz")
        a.click("#quizNextButton")
    a.wait_for_selector("#quizResult:visible")
    print("quiz", a.inner_text("#quizResult"))
    assert tasks(a) == 0
    a.click("#quizResult .quiz-teacher-button")
    a.wait_for_selector("#quizResult .activity-button")
    assert len(api({"dump": "Лист1"})) == 2
    assert tasks(a) == 1 and a.evaluate("quizState.score") == 26
    a.click("#quizResult .activity-button")

    assert a.evaluate("currentTask().id") == 4
    assert a.locator("#ratingCard, #ratingStars, .rating-star").count() == 0
    assert a.is_visible("#progress") and a.is_visible(".attempt-bar")
    assert a.is_visible("#taskView .task-bottom-panel ~ .small")
    assert not a.is_visible(".hardest-details")
    starter = a.evaluate("editor.getValue()")
    bad = starter.replace("print()", "print(59)")
    edit(a, bad)
    for i in [1, 2]:
        a.click("#runButton")
        a.wait_for_function('state.attempts["12-4"]===' + str(i))
    assert a.is_visible("#hintBox") and tasks(a) == 1
    assert "Неудачных попыток: 2" in a.inner_text("#progress")
    l.get_by_text("Эксперимент в терминале").click()
    assert a.evaluate("editor.getValue()").startswith("x = ")
    l.locator(".task-button").first.click()
    assert a.evaluate("editor.getValue()") == bad
    edit(a, "print(0)")
    a.click("#versionHistory summary")
    a.locator("[data-passport-version]").first.click()
    assert a.evaluate("editor.getValue()") == bad.strip()

    def solve(id, tail, loss=None):
        show(a)
        display = order_ids.index(id) + 1
        l.locator(".task-button").filter(has_text=f"Задача {display}.").click()
        assert a.evaluate("currentTask().id") == id
        assert a.inner_text("#taskTitle").startswith(f"Задача {display}.")
        code = (
            a.evaluate("currentTask().starter")
            .split("print()")[0]
            .split("average =")[0]
            + "\n"
            + tail
        )
        edit(a, code)
        if loss:
            drop.append(loss)
        a.click("#runButton")
        a.wait_for_function(
            "!document.querySelector('#runButton').textContent.includes('Проверяем')"
        )
        assert "оцени" not in a.inner_text("#status").lower()
        assert a.locator("#ratingCard, .rating-star").count() == 0
        print("solution", id, a.inner_text("#status")[:160])
        assert a.evaluate("state.solved[currentTask().key]"), a.inner_text(
            "#consoleOutput"
        )
        return code

    verified = solve(4, "print(primes[17-1])", "task")
    assert tasks(a) == 1 and a.is_visible("#syncLine button")
    l.locator(".lesson-summary").click()
    assert "Основа · 0 из 12" in a.inner_text("#modalBody")
    assert "В очереди — 1" in a.inner_text("#modalBody")
    assert summary.get_attribute("data-progress") == "0 / 12"
    a.click("#closeTheory")
    edit(a, "print(999)")
    a.click("#syncLine button")
    a.wait_for_function("state.confirmedSolved['12-4']")
    assert tasks(a) == 2
    assert summary.get_attribute("data-progress") == "1 / 12"
    payloads = [f for f in sent if f.get("type") == "task"]
    assert (
        len(payloads) == 2
        and payloads[0]["submissionId"] == payloads[1]["submissionId"]
        and payloads[0]["solution"] == payloads[1]["solution"] == verified.strip()
    )
    assert len(api({"dump": "Задачи"})) == 2
    assert not any(r.get("action") == "rateTask" for r in sent)
    # Simulate a rating already stored by the previous version of the site.
    assert api(dict(action="rateTask", token=payloads[0]["token"],
                    lesson="Занятие 12", taskId=4, rating=4))["success"]
    p.select_option("#taskAccessTask", "9")
    grant("taskAccessOpenButton")
    assert tasks(a) == 3
    card_grant(12, "Открыть все задачи")
    assert menu_ids(a) == display_numbers
    card_grant(12, "Вернуть обычный порядок")
    assert menu_ids(a) == [1, 2, 6]
    grant("openAllTasks")
    assert tasks(a) == 22 and l.locator(".solved").count() == 1
    grant("resetAllTasks")
    assert tasks(a) == 3
    grant("taskAccessResetButton")
    assert tasks(a) == 2
    solution = solve(5, "print(primes[-1])", "task-before")
    assert tasks(a) == 2
    edit(a, "print(6)")
    a.click("#logoutButton")
    switch(a, "b")
    assert lesson(a).count() == 0 and a.evaluate('!state.codes["12-5"]')
    switch(a, "a")
    a.wait_for_function("state.confirmedSolved['12-5']")
    assert tasks(a) == 3 and a.evaluate('state.ratings["12-4"]') == 4
    assert [f for f in sent if f.get("type") == "task"][-1][
        "solution"
    ] == solution.strip()
    print("retry, reload and switch OK")
    solve(6, "print(primes[0:6])")
    solve(7, "print(max(numbers)+min(numbers))")
    solve(8, "print(sum(evens)/len(evens))")
    solve(9, "rainbow[3]='Зеленый'\nrainbow[-1]='Фиолетовый'\nprint(rainbow)")
    solve(10, "print(languages[::-1])")
    assert tasks(a) == 8
    l.get_by_text("Итоги занятия").click()
    print(a.inner_text("#modalBody"))
    a.click("#closeTheory")
    assert "7 из 12" in a.inner_text("#modalBody")
    assert "Отложить №8" in l.locator(".defer-task").inner_text()
    drop.append("deferListTask")
    l.locator(".defer-task").click()
    a.wait_for_function(
        "document.querySelector('#accessNotice').textContent.includes('Не удалось отложить')"
    )
    assert tasks(a) == 8
    l.locator(".defer-task").click()
    a.wait_for_function("currentTask().id===19 && currentTask().lessonId===12")
    assert "Отложить №9" in l.locator(".defer-task").inner_text()
    assert not a.evaluate("state.solved['12-18']") and tasks(a) == 9
    a.reload()
    a.wait_for_function("!startingAccount && authSession?.role==='student'")
    show(a).get_by_text("Отложенные задачи", exact=False).click()
    assert tasks(a) == 9
    solve(
        18,
        "n=int(input())\na=[]\nfor i in range(n):\n    a.append(int(input()))\ndel a[1::2]\nprint(a)",
    )
    read_numbers = (
        "n=int(input())\na=[]\nfor i in range(n):\n    a.append(int(input()))\n"
    )
    read_strings = "n=int(input())\na=[]\nfor i in range(n):\n    a.append(input())\n"
    solutions = {
        19: "a=[]\nfor i in range(int(input())):\n    a.extend(input())\nprint(a)",
        15: "print(len(numbers))\nprint(numbers[-1])\nprint(numbers[::-1])\nif 5 in numbers and 17 in numbers:\n    print('YES')\nelse:\n    print('NO')\nprint(numbers[1:-1])",
        1: "n=int(input())\nprint(list(range(1,n+1)))",
        2: "letters='abcdefghijklmnopqrstuvwxyz'\nprint(list(letters[:int(input())]))",
        11: "print(numbers1*2+8*numbers2+numbers3)",
        13: read_strings + "print(a)",
        14: "a=[]\nfor i in range(int(input())):\n    x=int(input())\n    a.append(x*x*x)\nprint(a)",
        3: "n=int(input())\nprint(list(range(1,n+1,2)))",
        12: "a=[]\ni=1\nfor ch in 'abcdefghijklmnopqrstuvwxyz':\n    a.append(ch*i)\n    i+=1\nprint(a)",
        16: "n=int(input())\na=[]\nfor i in range(1,n+1):\n    if n%i==0:\n        a.append(i)\nprint(a)",
        17: read_numbers
        + "b=[]\nfor i in range(n-1):\n    b.append(a[i]+a[i+1])\nprint(b)",
        20: read_strings
        + "k=int(input())\ns=''\nfor word in a:\n    if len(word)>=k:\n        s+=word[k-1]\nprint(s)",
        21: "a=[]\nx=1\nfor i in range(int(input())):\n    a.append(x)\n    x*=2\nfor x in a:\n    print(x,end=' ')",
        22: "n=int(input())\na=[]\nx=100\nwhile len(a)<n:\n    if (x//100)*(x//10%10)*(x%10)>=100:\n        a.append(x)\n    x+=1\nfor x in a:\n    print(x,end=' ')",
    }
    for task_id, solution in solutions.items():
        assert menu_ids(a) == display_numbers[: order_ids.index(task_id) + 1]
        if task_id == 15:
            assert "Отложить №10" in l.locator(".defer-task").inner_text()
            assert 11 not in menu_ids(a)
        solve(task_id, solution)
        a.wait_for_function(f"state.confirmedSolved['12-{task_id}']")
    assert not lesson(b).count()
    errors_by_task = a.evaluate(
        """async solutions=>{
        const failures=[];
        for(const t of listsLesson.tasks){
            if(!solutions[t.id])continue;
            const source=t.starter.split('print()')[0]+'\\n'+solutions[t.id];
            const bad={1:['n+1','n'],2:[':int','1:int'],3:['n+1','n'],11:['8*','7*'],12:['i=1','i=0'],13:['append','extend'],14:['x*x*x','x*x'],15:[' and ',' or '],16:['n+1','n'],17:['a[i+1]','a[i]'],19:['extend','append'],20:['>=','>'],21:['x=1','x=2'],22:['>=100','>100']}[t.id];
            const r=await checkTask(t,source.replace(...bad));
            if(r.type!=='wrong_answer')failures.push([t.id,r.type]);
        }
        const t=listsLesson.tasks.find(t=>t.id===11);
        const r=await checkTask(t,'print('+t.tests[0].expected+') # + *');
        if(r.category!=='required_operation')failures.push([11,r.category]);
        return failures;
    }""",
        {str(k): v for k, v in solutions.items()},
    )
    assert not errors_by_task, errors_by_task
    a.click("#studentDashboardButton")
    a.wait_for_selector("#studentLessonCards .student-lesson-card")
    assert "12 / 12" in a.inner_text("#studentLessonCards")
    p.wait_for_selector('.teacher-lesson-card[data-lesson-id="12"]')
    p.click('.teacher-lesson-card[data-lesson-id="12"]')
    p.click("#teacherDashboardRefresh")
    p.wait_for_function("teacherDashboardRows.length === 22")
    p.click("#teacherGroupReport")
    assert "Занятие 12" in p.inner_text("#teacherReportView")
    assert "1. Семнадцатый элемент списка" in p.inner_text("#teacherReportView")
    assert "9. Символы всех строк" in p.inner_text("#teacherReportView")
    assert "19. Суммы двух" in p.inner_text("#teacherReportView")
    assert "22. Трёхзначные числа" in p.inner_text("#teacherReportView")
    assert "10. Все сразу 1" in p.inner_text("#teacherReportView")
    assert p.locator(
        "#teacherDashboardContent .teacher-task-number"
    ).all_text_contents() == [f"№ {i}" for i in display_numbers]
    assert (
        p.evaluate(
            "journalRow({lesson:'Занятие 12',taskId:'18',title:'Задача 18. Удалите нечётные индексы'}).taskId"
        )
        == "8"
    )
    assert a.evaluate("state.confirmedSolved['12-4'] && state.confirmedSolved['12-1']")
    assert p.locator("#teacherDashboardContent .teacher-task-row").count() == 22
    assert len(api({"dump": "Задачи"})) == 23 and not errors
    a.reload()
    a.wait_for_selector("#sessionBar:visible")
    assert tasks(a) == 22 and a.evaluate("state.ratings['12-4']===4")
    assert a.evaluate("state.confirmedSolved['12-18']")
    a.set_viewport_size({"width": 390, "height": 844})
    a.click("#mobileMenuToggle")
    show(a).locator(".task-button").last.evaluate("b=>b.scrollIntoView({block:'end'})")
    assert summary.get_attribute("data-progress") == "12 / 12"
    assert summary.evaluate("""button=>{
        const rect=button.getBoundingClientRect();
        const panel=document.querySelector('#lessonSidebar').getBoundingClientRect();
        return rect.top>=panel.top && rect.bottom<=panel.bottom;
    }""")
    summary.click()
    assert "Все обязательные задачи решены" in a.inner_text("#modalBody")
    a.click("#closeTheory")
    a.click("#mobileMenuToggle")
    show(a).get_by_text("Повторение изученного").click()
    assert a.is_visible("#quizQuestionArea")
    assert not a.evaluate("document.body.classList.contains('mobile-menu-open')")
    assert not errors
    print("Lesson 12 passed")
finally:
    finish()
