"""Visual-state checks using the isolated Apps Script fixture in course_browser."""
from course_browser import api, edit, errors, finish, new, show, switch

# Inspect the actual painted title or the generated grid number, not CSS literals.
contrast = r"""e => {
    const luminance = css => {
        const [r,g,b] = css.match(/[0-9.]+/g).slice(0,3).map(n=>n/255)
            .map(x=>x<=.04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
        return .2126*r + .7152*g + .0722*b;
    };
    const number = e.matches('.lesson-body:not(.studio-list)>.task-button[data-number]');
    const ink = number ? getComputedStyle(e,'::before') : getComputedStyle(e.children[1] || e);
    const bg = getComputedStyle(e).backgroundColor;
    if(bg.startsWith('rgba')) throw Error('Expected opaque task button: '+bg);
    const a=luminance(ink.color), b=luminance(bg);
    return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}"""


def fits(page, area):
    for width in (1360, 1024, 768, 390, 320):
        page.set_viewport_size(dict(width=width, height=860))
        spill = page.evaluate("""() => document.documentElement.scrollWidth-innerWidth""")
        assert spill <= 1, (area, width, spill)
    page.set_viewport_size(dict(width=1360, height=920))
    print(area, 'fits desktop to 320px')


try:
    api(dict(action='setLessonAccess', studentId='a', token='t', lessonId=12, open=True))
    p = new('t')
    p.set_default_timeout(7000)
    menu = show(p, 12)
    tasks = menu.locator('.task-button')
    item = tasks.filter(has_text='Алфавит')
    assert 'Алфавит' in item.get_attribute('title')
    tasks.first.click()
    for names in (False, True):
        if names:
            menu.locator('.studio-mode').click()
        assert ('studio-list' in menu.locator('.lesson-body').get_attribute('class')) == names
        values = [item.evaluate(contrast)]
        item.hover()
        assert item.evaluate("e=>e.matches(':hover')")
        values.append(item.evaluate(contrast))
        p.mouse.move(800, 70)
        tasks.filter(has_text='Список нечётных чисел').focus()
        p.keyboard.press('Tab')
        assert item.evaluate("e=>e.matches(':focus-visible')")
        values.append(item.evaluate(contrast))
        item.click()
        assert 'active' in item.get_attribute('class')
        values.append(item.evaluate(contrast))
        # The local teacher fixture is independent of every real account.
        p.evaluate("state.solved[state.currentKey]=true;renderNav()")
        assert 'solved' in item.get_attribute('class')
        values.append(item.evaluate(contrast))
        tasks.first.click()
        item.hover()
        values.append(item.evaluate(contrast))
        assert min(values) >= 4.5, values
        print('Names' if names else 'Grid', 'normal/hover/Tab/current/current solved/solved', [round(r,2) for r in values])
        p.evaluate("state.solved={};renderNav()")

    edit(p, 'n = int(input())\nprint(n)')
    p.click('#debugOpenButton')
    p.click('#debugNextButton')
    p.fill('#debugInput', '9')
    p.press('#debugInput', 'Enter')
    p.wait_for_selector('.debug-inline-var')
    assert '9' in p.inner_text('.debug-inline-var')
    for element in ('#debugPanel', '.debug-inline-widget'):
        assert p.locator(element).first.evaluate(r"e=>getComputedStyle(e).backgroundColor.match(/^rgb\(([0-9]+)/)[1] < 65")
    fits(p, 'Debugger')
    p.click('#debugCloseButton')
    assert not p.is_visible('#debugPanel')
    assert p.evaluate('editor.getValue()') == 'n = int(input())\nprint(n)'
    show(p, 11).get_by_text('Теория', exact=True).click()
    p.wait_for_selector('#theoryModal .strings-lead')
    assert p.locator('.strings-lead').first.evaluate("e=>getComputedStyle(e,'::after').backgroundImage.includes('lesson-keys.svg')")
    fits(p, 'Theory')
    p.click('#closeTheory')

    p.click('#teacherDashboardButton')
    p.wait_for_selector('#teacherLessonCards .teacher-lesson-card')
    assert p.locator('.teacher-lesson-card').count() == 12
    profile = p.locator('.account-row [data-view-id]').first
    profile.hover()
    assert profile.evaluate(contrast) >= 4.5
    for target in ('classroomPanel','accountManager','lessonAccessManager','taskAccessManager','teacherManualReviewPanel','studioReports'):
        p.click(f'[data-jump="{target}"]')
        assert p.evaluate('id=>document.activeElement.id===id', target), target
        assert 0 <= p.locator('#'+target).bounding_box()['y'] < 920
    assert p.locator('#classroomPanel').evaluate('e=>e.open')
    fits(p, 'Teacher dashboard')
    p.locator('.teacher-lesson-card[data-lesson-id="12"]').click()
    assert '12' in p.inner_text('#teacherDetailTitle')
    assert p.locator('.teacher-task-row').count() == 22
    fits(p, 'Report')
    p.click('#teacherDashboardBack')
    assert p.evaluate("document.activeElement.dataset.lessonId") == '12'
    switch(p, 'a')
    p.click('#studentDashboardButton')
    p.wait_for_selector('.student-lesson-card[data-lesson-id="12"]')
    assert not p.is_visible('#studentNameSave')
    fits(p, 'Student dashboard')
    assert not errors, errors
finally:
    finish()
