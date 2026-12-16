"""Regression checks for the shared layout. Uses isolated accounts and synthetic sheets."""
from course_browser import edit, errors, finish, new, show

try:
    p = new('t')
    p.set_default_timeout(10000)
    p.evaluate("document.fonts.ready")
    # FontFaceSet.check also returns true for unknown families. Require real Cyrillic faces.
    for font in ['17px Manrope', 'bold 15px Manrope', 'bold 21px Montserrat']:
        assert p.evaluate("""async font => {
            const faces = await document.fonts.load(font, 'Занятие Ёжик');
            return faces.length > 0 && faces.every(face => face.status === 'loaded');
        }""", font), font
    assert p.evaluate("""async()=>{
        const img=new Image();
        img.src='lesson-keys.svg';
        await img.decode();
        return img.naturalHeight === 12*156 && img.naturalWidth===360;
    }""")
    seen=set()
    for i in range(1,13):
        lesson=show(p,i)
        lesson.locator('.task-button').first.click()
        banner='.lesson10-toolbar' if i==10 else '.top'
        assert p.is_visible(banner)
        pos=p.locator(banner).evaluate("""e=>{
            const style=getComputedStyle(e, '::after');
            return style.backgroundImage.includes('lesson-keys.svg') && style.backgroundPositionY;
        }""")
        assert pos and pos not in seen
        seen.add(pos)
    print("All 12 lesson illustrations and fonts loaded")
    lesson=show(p,12)
    lesson.locator('.task-button').nth(5).click()
    assert p.locator('.studio-rainbow strong').all_text_contents()==['Зеленый','Фиолетовый']
    lesson.locator('.studio-mode').click()
    assert lesson.locator('.lesson-body').evaluate("e=>e.classList.contains('studio-list')")
    assert p.evaluate("""() => {
        const font = selector => getComputedStyle(document.querySelector(selector)).fontFamily;
        return ['#taskTitle', '#taskView > .card > h3'].every(s => font(s).startsWith('Montserrat'))
            && ['#taskProblem', '.studio-list .task-button'].every(s => font(s).startsWith('Manrope'))
            && font('#editorWrap .CodeMirror').startsWith('Consolas')
            && font('#editorCard .studio-file').startsWith('Studio')
            && getComputedStyle(document.querySelector('#editorWrap .CodeMirror')).fontSize === '15px';
    }""")
    assert lesson.locator('.task-button').nth(5).inner_text().startswith('Задача 6.')
    lesson.locator('.studio-mode').click()
    p.click('#desktopMenu')
    assert not p.is_visible('#lessonSidebar')
    p.click('#desktopMenu')
    assert p.is_visible('#lessonSidebar')
    p.click('.studio-theory summary')
    assert p.is_visible('#taskTheory')
    edit(p,'print("цвет")')
    p.click('[aria-label="Развернуть редактор"]')
    assert p.locator('#editorCard').bounding_box()['width']==p.viewport_size['width']
    p.click('#interactiveRunButton')
    p.wait_for_function('!interactiveRunButton.disabled')
    assert 'цвет' in p.inner_text('#consoleOutput')
    p.click('#clearButton')
    assert p.evaluate('editor.getValue()')=='print("цвет")'
    p.keyboard.press('Escape')
    p.wait_for_selector('body:not(.studio-wide)')
    p.click('.studio-file [aria-label="История решения"]')
    assert p.is_visible('#passportContent')
    p.click('.studio-input summary')
    p.fill('#stdinInput','42')
    p.click('#interactiveRunButton')
    p.wait_for_function('!interactiveRunButton.disabled')
    assert not errors,errors
    print("Menu, examples, fullscreen, history, clearing and input passed")
    for width in [1360,1080,768,390]:
        p.set_viewport_size(dict(width=width,height=880))
        issues=p.evaluate("""()=>{
          const issues=[];
          for (const t of allTasks){
            selectTask(t.key);
            const hasEditor=editor.getWrapperElement().offsetWidth>0;
            if(document.body.scrollWidth>innerWidth || !runButton.offsetWidth ||
                (hasEditor!==!!document.getElementById('debugOpenButton').offsetWidth))
              issues.push(t.key);
          }
          return issues;
        }""")
        assert not issues,(width,issues)
        print(width, "px all task cards passed")
    assert not errors,errors
finally:
    finish()
