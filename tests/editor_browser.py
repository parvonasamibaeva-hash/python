"""Check visual wrapping in the shared editor using only the isolated course fixture."""
from course_browser import edit, errors, finish, new, show

long_condition = (
    "elif (player == 1 and computer == 2) or (player == 2 and computer == 3) "
    "or (player == 3 and computer == 1):"
)
source = "\n".join([
    "player = 1", "computer = 2", "if player == computer:", '    print("Ничья")',
    long_condition, '    print("Победа")', "#" + "x" * 180,
] + ["#"] * 45)


def check_layout(page):
    page.wait_for_function("""() => {
        const box = editor.getWrapperElement();
        const lines = [...box.querySelectorAll('pre.CodeMirror-line')];
        const area = editor.getScrollInfo();
        return box.clientWidth > 0 && area.width <= area.clientWidth &&
            area.height <= area.clientHeight &&
            ![...box.querySelectorAll('.CodeMirror-hscrollbar,.CodeMirror-vscrollbar')]
                .some(el => el.offsetHeight && el.offsetWidth) &&
            lines.every(el => el.scrollWidth <= el.clientWidth + 1 &&
                getComputedStyle(el).overflowX === 'visible') &&
            lines[4].offsetHeight > editor.defaultTextHeight() * 1.5;
    }""")
    assert page.evaluate("editor.getValue()") == source
    assert page.evaluate("editor.lineCount()") == len(source.splitlines())


try:
    p = new('t')
    for lesson, index in [(10, 1), (12, 5), (1, 0)]:
        p.set_viewport_size(dict(width=1220, height=864))
        show(p, lesson).locator('.task-button').nth(index).click()
        edit(p, source)
        check_layout(p)
        p.set_viewport_size(dict(width=390, height=844))
        check_layout(p)
        p.click('#interactiveRunButton')
        p.wait_for_function("!interactiveRunButton.disabled")
        assert "Победа" in p.inner_text("#consoleOutput")
        edit(p, "print(1)")
        p.wait_for_function("editor.getWrapperElement().offsetHeight === 160")
        print("Wrapped lines, running and shrinking passed for lesson", lesson)
    assert not errors, errors
finally:
    finish()
