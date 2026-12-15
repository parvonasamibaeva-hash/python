"""Synthetic Google Sheets and three independent browser profiles. See course_browser.py."""
from course_browser import api, drop, edit, errors, finish, new, refresh, sent, show, switch


def wait_room(p):
    p.wait_for_function("!document.getElementById('roomRefresh').disabled")


def open_request(p, text, kind="help"):
    p.click("#askTeacher")
    p.select_option("#requestKind", kind)
    p.fill("#requestText", text)
    p.click("#submitRequest")


try:
    for student in ["a", "b"]:
        assert api(dict(action="setLessonAccess", studentId=student, lessonId=1, open=True, token="t"))["success"]
    t, a, b = new("t"), new("a"), new("b")
    assert t.evaluate("""()=>lessons.every(l=>{
      const menu=[...document.querySelectorAll('#lessonNav .lesson')].find(el=>
        el.querySelector('strong').textContent===l.title+'.');
      const labels=[...menu.querySelectorAll('.task-button')].map(b=>b.children[1].textContent);
      return labels.join('|')===l.tasks.map(t=>t.title).join('|') &&
        menu.querySelectorAll('.lesson-summary').length===1;
    })""")
    t.click("#teacherDashboardButton")
    t.click("#classroomPanel summary")
    t.wait_for_selector(".learner-row")
    assert t.locator(".learner-row").count() == 2
    show(a, 1).locator(".task-button").first.click()
    for attempt in range(1,5):
        edit(a, "print('здравствуй, мир!')")
        a.click("#runButton")
        a.wait_for_function(f"state.attempts['1-1']==={attempt}")
        assert a.is_visible("#hintBox") == (attempt>=2)
        assert a.inner_text("#hintBox").count("Подсказка ") == attempt-1
    assert "заглавная" in a.inner_text("#hintBox")
    edit(a, "print('private')")
    refresh(a)
    drop.append("requestHelp")
    open_request(a, "Помогите с выводом")
    a.wait_for_function("document.getElementById('helpStatus').textContent.includes('Нет подтверждения')")
    a.reload()
    a.wait_for_selector("#askTeacher")
    a.click("#askTeacher")
    assert "Помогите с выводом" in a.inner_text("#myRequests")
    assert len(api(dict(dump="Помощь на занятии"))) == 2
    a.click("#closeHelp")
    show(b, 11).get_by_text("Повторение изученного").click()
    open_request(b, "Строки <b>текст</b>", "bug")
    b.wait_for_selector("#myRequests .request-card")
    assert "Помогите с выводом" not in b.inner_text("#myRequests")
    t.click("#roomRefresh")
    wait_room(t)
    assert t.locator("#roomQueue .request-card").count() == 2
    assert "Строки <b>текст</b>" in t.inner_text("#roomQueue")
    assert "private" not in t.inner_text("#classroomPanel")
    assert not any("private" in str(d) for d in sent if d.get("action") in ["requestHelp", "classroomActivity"])
    t.set_viewport_size(dict(width=390, height=844))
    t.wait_for_function("document.getElementById('lessonSidebar').getBoundingClientRect().right<=0")
    assert t.evaluate("document.getElementById('classroomPanel').getBoundingClientRect().right <= innerWidth")
    t.set_viewport_size(dict(width=1360,height=900))
    t.select_option("#roomLesson", "1")
    assert t.locator("#roomQueue .request-card").count() == 1
    t.get_by_text("Помощь оказана", exact=True).click()
    wait_room(t)
    refresh(a)
    assert a.inner_text("#askTeacher") == "Позвать преподавателя"
    b.get_by_text("Отменить обращение", exact=True).click()
    b.wait_for_function("document.getElementById('helpStatus').textContent.includes('отменено')")
    assert api(dict(action="getClassroom", token="t"))["requests"] == []
    b.click("#closeHelp")
    b.click("#quizBackButton")
    b.click("#resumeCourse")
    assert b.is_visible("#quizView")
    show(b, 11).get_by_text("Эксперимент в терминале").click()
    assert b.evaluate("Classroom.point().lesson===11 && Classroom.point().section==='practice'")
    a.click("#resumeCourse")
    assert a.evaluate("editor.getValue()") == "print('private')"
    a.set_viewport_size(dict(width=390, height=844))
    a.click("#askTeacher")
    assert a.evaluate("document.body.scrollWidth <= innerWidth")
    a.click("#closeHelp")
    switch(a,"b")
    assert not a.evaluate("state.pendingHelp")
    assert not errors
    print("Queue, reports, privacy, refresh, mobile, resume and account switch passed")
finally:
    finish()
