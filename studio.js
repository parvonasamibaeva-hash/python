// Presentation only. The course owns access, task order, the editor and all saves.
window.PythonStudio=(()=>{
  const by=id=>document.getElementById(id);
  const el=(name,cls,text)=>{
    const node=document.createElement(name);
    node.className=cls;
    if(text)node.textContent=text;
    return node;
  };
  const symbols={
    code:'M7 6L1 12 7 18M17 6L23 12 17 18M14 3L10 21',
    book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
    undo:'M4 4V10H10M4 10A9 9 0 1 1 5 18M12 7V12L15 14',
    menu:'M3 5H21M3 12H21M3 19H21',
    term:'M4 5L11 12 4 19M13 18H21',
    flag:'M5 22V4Q9 1 14 4Q17 6 21 4V15Q17 17 14 15Q9 12 5 15',
    flask:'M8 3H16M10 3V10L4 19Q3 21 6 21H18Q21 21 20 19L14 10V3M8 14H16',
    bin:'M3 6H21M9 6V3H15V6M6 6L7 21H17L18 6M10 10V17M14 10V17',
    full:'M3 9V3H9M21 9V3H15M3 15V21H9M21 15V21H15',
    close:'M5 5L19 19M5 19L19 5'
  };
  function glyph(id){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',symbols[id]);svg.append(path);svg.classList.add('studio-icon');
    return svg;
  }
  function tool(id,title,click){
    const b=el('button','studio-tool');b.type='button';
    b.title=title;b.setAttribute('aria-label',title);b.append(glyph(id));b.onclick=click;return b;
  }
  const header=by('sessionBar'),brand=el('div','studio-brand','Python');
  brand.prepend(glyph('term'));
  const desktop=by('desktopMenu');
  header.prepend(brand,desktop);
  desktop.classList.add('studio-tool');
  function labelMenu(){
    desktop.title=desktop.getAttribute('aria-expanded')==='true'?'Скрыть меню':'Показать меню';
    desktop.setAttribute('aria-label',desktop.title);
    desktop.replaceChildren(glyph('menu'));
  }
  labelMenu();
  const crumb=el('span','studio-crumb');
  desktop.after(crumb);
  const top=document.querySelector('#mainApp .top');
  const workspace=by('taskView'),card=by('editorCard');
  const problem=by('taskProblem');
  const theory=by('taskTheory').parentElement;
  const toggle=el('details','studio-theory');
  toggle.append(el('summary','','Вспомнить теорию'),by('taskTheory'),theory.querySelector('.actions'));
  theory.replaceChildren(toggle);theory.classList.add('studio-fold');
  const file=el('div','studio-file');
  const history=tool('undo','История решения',()=>{
    const versions=by('versionHistory');versions.open=true;
    versions.scrollIntoView({block:'center'});versions.querySelector('summary').focus({preventScroll:true});
  });
  const expand=tool('full','Развернуть редактор',()=>wide(!document.body.classList.contains('studio-wide')));
  function wide(on){
    document.body.classList.toggle('studio-wide',on);
    expand.title=on?'Вернуться к задаче':'Развернуть редактор';
    expand.setAttribute('aria-label',expand.title);
    expand.replaceChildren(glyph(on?'close':'full'));
    if(on){
      card.scrollTop=0;
      if(theory.contains(hint))card.querySelector('.actions').after(hint);
    }else if(card.classList.contains('studio-normal')&&!document.body.classList.contains('lesson10-mode'))theory.append(hint);
    requestAnimationFrame(()=>window.pythonEditor?.refresh());
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&document.body.classList.contains('studio-wide'))wide(false);
  });
  file.append(glyph('code'),el('b','','main.py'),history,expand);
  by('editorWrap').before(file);
  const io=card.querySelector('.io-block'),title=io.querySelector('.io-title');
  const preset=el('details','studio-input');
  title.after(preset);
  preset.append(el('summary','','Ввод для input()'),io.querySelector('.io-subtitle'),by('stdinInput'));
  const clear=by('clearButton');
  clear.title='Очистить терминал';clear.setAttribute('aria-label',clear.title);
  clear.replaceChildren(glyph('bin'));
  title.replaceChildren(glyph('term'),document.createTextNode('Терминал'),clear);
  by('taskExamples').addEventListener('click',e=>{
    if(e.target.closest('.test-use')&&by('stdinInput').value)preset.open=true;
  });
  const hint=by('hintButton');
  function mount(){
    desktop.addEventListener('click',labelMenu);
    document.querySelectorAll('.studio-jump [data-jump]').forEach(button=>{
      button.addEventListener('click',()=>{
        const section=by(button.dataset.jump);
        if(section.hidden)return;
        if(section.tagName==='DETAILS')section.open=true;
        section.tabIndex=-1;
        section.focus({preventScroll:true});
        section.scrollIntoView({block:'start'});
      });
    });
    by('lessonNav').addEventListener('click',event=>{
      if(!event.target.closest('.lesson-head'))return;
      const active=by('lessonNav').querySelector('.studio-current.open .lesson-head');
      if(active){
        active.focus({preventScroll:true});
        by('lessonSidebar').scrollTop=active.offsetTop-15;
      }
    });
    by('lessonSidebar').append(document.querySelector('#lessonSidebar .teacher-name'));
    // Move existing controls after the debugger has attached its handlers.
    by('runButton').before(by('debugOpenButton'));
    card.querySelector('.debug-launch-row')?.remove();
    by('runButton').parentElement.after(hint);
  }
  function dressMenu(wrap,lesson,selected){
    wrap.classList.toggle('studio-current',selected);
    const head=wrap.querySelector('.lesson-head');
    head.setAttribute('aria-expanded',wrap.classList.contains('open'));
    const body=wrap.querySelector('.lesson-body');
    const summary=body.querySelector('.lesson-summary');
    if(summary){
      const [count,total]=summary.dataset.progress.split('/').map(Number);
      const meter=el('div','studio-progress','Решено');
      meter.title=summary.title;
      meter.append(el('b','',count+' из '+total));
      const track=el('span',''),fill=el('i','');
      fill.style.width=(total?100*count/total:0)+'%';track.append(fill);meter.append(track);body.prepend(meter);
    }
    const first=body.querySelector('.task-button[data-number]')&&body.querySelector('.level-title');
    if(first){
      const list=el('button','studio-mode','Задачи');
      list.prepend(glyph('code'));list.type='button';
      const text=el('span','','Названия');list.append(text);
      const update=()=>{
        const full=body.classList.toggle('studio-list',names.has(lesson.id));
        text.textContent=full?'Номера':'Названия';
        list.setAttribute('aria-label',full?'Показать номера задач':'Показать названия задач');
      };
      list.onclick=()=>{if(names.has(lesson.id))names.delete(lesson.id);else names.add(lesson.id);update()};
      first.before(list);update();
    }
    decorateLinks(body);
  }
  function decorateLinks(body){
    for(const a of body.querySelectorAll('button.lesson-theory-link')){
      if(a.querySelector('svg'))continue;
      const s=a.textContent;
      const symbol=a.classList.contains('lesson-summary')?'flag':/^Теория/.test(s)?'book':/Повторение/.test(s)?'undo':/Эксперимент/.test(s)?'flask':/Свободный терминал/.test(s)?'term':null;
      if(symbol)a.prepend(glyph(symbol));
    }
  }
  const names=new Set();
  function taskButton(b,t){
    const num=t.title.match(/^(?:Задача|Этап|Проект)\s+(\d+)(?:\.|\s|$)/i);
    b.title=t.title;b.setAttribute('aria-label',t.title+(b.classList.contains('solved')?', решено':''));
    if(num&&!t.moduleSection)b.dataset.number=num[1];
    if(b.classList.contains('active'))b.setAttribute('aria-current','step');
  }
  function lessonArt(target,id){
    target.classList.toggle('studio-art',id>0&&id<=12);
    target.style.setProperty('--lesson-art',(id-1)*100/11+'%');
  }
  function show(id,task){
    lessonArt(top,id);
    section(id);
    toggle.open=false;
    const rainbow=task?.key==='12-9';
    if(rainbow){
      const rows=el('div','studio-rainbow');
      for(const [a,b] of [['Green','Зеленый'],['Violet','Фиолетовый']]){
        const row=el('div','');row.append(el('code','',a),el('span','','→'),el('strong','',b));rows.append(row);
      }
      problem.replaceChildren('В списке rainbow замени два цвета. Остальные оставь на своих местах.',rows,
        'Выведи весь список после замен.',el('small','','Вводить данные не нужно.'));
    }
    const standard=task&&!by('editorWrap').hidden&&!workspace.classList.contains('answer-only');
    const normal=standard&&by('experimentAnswerWrap').hidden&&by('numericAnswerWrap').hidden;
    card.classList.toggle('studio-normal',!!normal);
    preset.open=!!by('stdinInput').value;
    if(task&&!task.moduleSection&&normal)theory.append(hint);
    else card.querySelector('.actions').after(hint);

  }
  function reset(){
    if(document.body.classList.contains('studio-wide'))wide(false);
    lessonArt(top,0);crumb.textContent='';card.classList.remove('studio-normal');
    preset.open=!!by('stdinInput').value;
  }
  lessonArt(document.querySelector('.lesson10-toolbar'),10);
  function section(id){
    crumb.textContent=id?'Занятие '+id:'';
  }
  return {mount,taskButton,dressMenu,show,reset,decorateLinks,section};
})();
