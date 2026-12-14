"""Two independent Chromium profiles, a simulated Apps Script service, no live data."""

from course_browser import (
    api,
    drop,
    edit,
    errors,
    finish,
    lesson,
    new,
    sent,
    show,
    switch,
)


def wait_saved(page):
    page.wait_for_function(
        """document.getElementById('teacherSync').textContent==='✓ Синхронизировано' && !document.getElementById('teacherSync').hidden"""
    )


def pick(page, n):
    show(page).locator(".task-button").nth(n - 1).click()


def sync(page):
    page.click("#teacherSync")
    wait_saved(page)


def reload(page):
    page.reload()
    page.wait_for_function(
        "!startingAccount && !document.getElementById('sessionBar').hidden"
    )


try:
    home = new("t")
    # Earlier releases saved locally with no teacher metadata.
    home.evaluate("""()=>{
      delete state.teacherCloud;
      delete state.teacherSolutions;
      state.codes['11-1']="s = 'old'";
      state.solved['11-1']=true;
      state.ratings['11-1']=4;
      state.attempts['11-1']=2;
      state.codes['12-5']="print('черновик')";
      localStorage.setItem(ACTIVE_STORAGE_KEY,JSON.stringify(state));
      localStorage.setItem('python_course_lesson10_v2_teacher',JSON.stringify({code:{base:'print(2026)'}}));
    }""")
    reload(home)
    wait_saved(home)
    print("Imported teacher progress")
    pick(home, 1)
    verified = home.evaluate("editor.getValue()").replace(
        "print()", "print(primes[16])"
    )
    edit(home, verified)
    drop.append("syncTeacherProgress")
    home.click("#runButton")
    home.wait_for_function(
        "state.solved['12-4'] && document.getElementById('teacherSync').textContent.includes('Повторить')"
    )
    lost = [x for x in sent if x.get("action") == "syncTeacherProgress"][-1]
    edit(home, "print('другая версия')")
    reload(home)
    wait_saved(home)
    requests = [x for x in sent if x.get("action") == "syncTeacherProgress"]
    assert lost["changes"] == requests[requests.index(lost) + 1]["changes"]
    home.locator("#ratingStars button").nth(2).click()
    wait_saved(home)
    work = new("t")
    wait_saved(work)
    assert work.evaluate(
        "state.solved['11-1'] && state.attempts['11-1']===2 && state.ratings['11-1']===4"
    )
    assert work.evaluate("state.codes['10-1']==='print(2026)'")
    assert work.evaluate("state.solved['12-4'] && state.ratings['12-4']===3")
    assert work.evaluate("state.teacherSolutions['12-4']") == verified.strip()
    pick(work, 1)
    assert work.evaluate("editor.getValue()") == "print('другая версия')"
    pick(work, 2)
    assert work.evaluate("editor.getValue()") == "print('черновик')"
    assert not work.evaluate("state.solved['12-5']")
    assert len(api({"dump": "Задачи"})) == 1
    print("Solutions, drafts, retries and ratings OK")

    # Work and home both edit the same revision.
    pick(home, 2)
    edit(home, "print('дом')")
    wait_saved(home)
    edit(work, "print('работа')")
    work.wait_for_function("!!state.teacherCloud.conflicts['12-5']")
    work.click("#teacherSync")
    assert "дом" in work.inner_text("#teacherVersions") and "работа" in work.inner_text(
        "#teacherVersions"
    )
    work.locator("#teacherVersions section button").first.click()
    wait_saved(work)
    sync(home)
    assert home.evaluate("editor.getValue()") == "print('работа')"
    assert work.evaluate(
        "SolutionPassport.listVersions(passportAccountId(),'12-5').length>=2"
    )
    print("Version choice OK")

    # Loss before delivery, logout and return. A student cannot see or replay it.
    drop.append("syncTeacherProgress-before")
    edit(work, "print('offline')")
    work.wait_for_function(
        "document.getElementById('teacherSync').textContent.includes('Повторить')"
    )
    drop.append("syncTeacherProgress-before")
    switch(work, "a")
    assert work.is_hidden("#teacherSync") and lesson(work).count() == 0
    assert work.evaluate("!state.teacherCloud && !state.codes['12-5']")
    switch(work, "t")
    wait_saved(work)
    sync(home)
    assert home.evaluate("editor.getValue()") == "print('offline')"
    assert len(api({"dump": "Прогресс преподавателя"})) == 5
    assert len(api({"dump": "Задачи"})) == 1
    # A previously untouched starter on the other device is not a competing edit.
    work.evaluate("""()=>{
      delete state.teacherCloud;
      state.codes['12-5']=allTasks.find(t=>t.key==='12-5').starter||'';
      localStorage.setItem(ACTIVE_STORAGE_KEY,JSON.stringify(state));
    }""")
    reload(work)
    wait_saved(work)
    assert work.evaluate("state.codes['12-5']") == "print('offline')"
    pick(work, 2)
    work.evaluate("""()=>{
      window.authRequest=async()=>({success:false,error:'Неизвестная операция аккаунта.'});
    }""")
    edit(work, "print('local only')")
    work.click("#teacherSync")
    work.wait_for_function("document.getElementById('teacherSyncNotice').textContent.includes('Code.gs')")
    assert work.evaluate("JSON.parse(localStorage.getItem(ACTIVE_STORAGE_KEY)).codes['12-5']") == "print('local only')"
    reload(work)
    wait_saved(work)
    sync(home)
    assert home.evaluate("editor.getValue()") == "print('local only')"
    print("Starter import and server upgrade OK")
    assert not errors, errors
    print("Offline recovery and account isolation OK")
finally:
    finish()
