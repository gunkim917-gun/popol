(() => {
  let draft = null;
  let activeTab = 'profile';
  const MAX_DATA_URL_BYTES = 800 * 1024; // Warn when browser-embedded file exceeds ~800KB

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function showFeedback(message, isError = false) {
    const box = document.getElementById('editorFeedback');
    box.textContent = message;
    box.classList.remove(
      'hidden',
      'bg-light-secondary-container',
      'text-light-on-secondary-container',
      'bg-light-error-container',
      'text-light-on-error-container'
    );
    if (isError) {
      box.classList.add('bg-light-error-container', 'text-light-on-error-container');
    } else {
      box.classList.add('bg-light-secondary-container', 'text-light-on-secondary-container');
    }
    clearTimeout(showFeedback._timer);
    showFeedback._timer = setTimeout(() => {
      box.classList.add('hidden');
    }, 3500);
  }

  function createInputField({ label, value, type = 'text', placeholder = '', multiline = false, onChange }) {
    const wrapper = el('label', 'flex flex-col gap-1.5 min-w-0');
    wrapper.appendChild(el('span', 'font-label text-label-sm text-light-on-surface', label));

    const control = multiline ? document.createElement('textarea') : document.createElement('input');
    if (!multiline) control.type = type;
    else control.rows = 3;

    control.value = value ?? '';
    control.placeholder = placeholder;
    control.className =
      'w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary';
    control.addEventListener('input', (e) => onChange(e.target.value));
    wrapper.appendChild(control);
    return wrapper;
  }

  function createFileAttachControl({ label, accept, currentName, onAttach }) {
    const row = el('div', 'flex flex-wrap items-center gap-2');
    const fileLabel = el(
      'label',
      'cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-on-surface hover:bg-light-surface-container'
    );
    const icon = el('span', 'material-symbols-outlined text-title-md', 'attach_file');
    icon.setAttribute('aria-hidden', 'true');
    fileLabel.appendChild(icon);
    fileLabel.appendChild(el('span', '', label));

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.className = 'sr-only';
    input.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > MAX_DATA_URL_BYTES) {
        showFeedback('800KB 이상 파일은 저장소에 assets/ 폴더로 추가한 뒤 상대 경로(./assets/파일명) 입력을 권장합니다.', true);
      }
      const reader = new FileReader();
      reader.onload = () => {
        onAttach(String(reader.result || ''), file.name);
        renderEditorTab();
        showFeedback(`"${file.name}" 파일이 첨부되었습니다.`);
      };
      reader.readAsDataURL(file);
    });
    fileLabel.appendChild(input);
    row.appendChild(fileLabel);

    if (currentName) {
      row.appendChild(el('span', 'font-mono text-mono-sm text-light-secondary truncate max-w-xs', `첨부됨: ${currentName}`));
    }
    return row;
  }

  function renderProfileTab(container) {
    const p = draft.profile;
    const section1 = el('div', 'bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-4 flex flex-col gap-3');
    section1.appendChild(el('h3', 'font-title text-title-md text-light-on-surface', '기본 프로필 & Hero'));

    const grid2 = el('div', 'grid grid-cols-1 sm:grid-cols-2 gap-3');
    grid2.appendChild(createInputField({ label: '이름', value: p.name, onChange: (v) => { p.name = v; } }));
    grid2.appendChild(createInputField({ label: '영문 이름 (선택)', value: p.englishName, onChange: (v) => { p.englishName = v; } }));
    grid2.appendChild(createInputField({ label: '상단 서브 직무명', value: p.roleShort, onChange: (v) => { p.roleShort = v; } }));
    grid2.appendChild(createInputField({ label: '상태 배지', value: p.statusBadge, onChange: (v) => { p.statusBadge = v; } }));
    grid2.appendChild(createInputField({ label: '거주/지역', value: p.location, onChange: (v) => { p.location = v; } }));
    grid2.appendChild(createInputField({ label: '합류 가능 상태', value: p.availability, onChange: (v) => { p.availability = v; } }));
    grid2.appendChild(createInputField({ label: '이메일', type: 'email', value: p.email, onChange: (v) => { p.email = v; } }));
    grid2.appendChild(createInputField({ label: '주력 기술 스택 요약', value: p.primaryStack, onChange: (v) => { p.primaryStack = v; } }));
    section1.appendChild(grid2);

    section1.appendChild(createInputField({ label: 'Hero 헤드라인 (줄바꿈 지원)', value: p.headline, multiline: true, onChange: (v) => { p.headline = v; } }));
    section1.appendChild(createInputField({ label: 'Hero 소개 문구', value: p.summary, multiline: true, onChange: (v) => { p.summary = v; } }));

    section1.appendChild(createInputField({
      label: '프로필 이미지 경로 또는 URL',
      value: p.avatar,
      placeholder: './assets/avatar-placeholder.svg 또는 https://...',
      onChange: (v) => { p.avatar = v; }
    }));
    section1.appendChild(createFileAttachControl({
      label: '프로필 이미지 파일 첨부',
      accept: 'image/*',
      currentName: p.avatar?.startsWith('data:') ? '로컬 첨부 이미지' : '',
      onAttach: (dataUrl) => { p.avatar = dataUrl; }
    }));
    container.appendChild(section1);

    // Links & Resume Attachment
    const section2 = el('div', 'bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-4 flex flex-col gap-3');
    const linksHeader = el('div', 'flex items-center justify-between gap-2');
    linksHeader.appendChild(el('h3', 'font-title text-title-md text-light-on-surface', '외부 링크 및 파일 첨부 (GitHub · 블로그 · 이력서)'));
    const addLinkBtn = el('button', 'px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container', '+ 링크 추가');
    addLinkBtn.type = 'button';
    addLinkBtn.addEventListener('click', () => {
      p.links = p.links || [];
      p.links.push({ label: '새 링크', url: '', icon: 'link', attachmentName: '' });
      renderEditorTab();
    });
    linksHeader.appendChild(addLinkBtn);
    section2.appendChild(linksHeader);

    (p.links || []).forEach((link, idx) => {
      const card = el('div', 'p-3 rounded border border-light-outline-variant bg-light-surface flex flex-col gap-2.5');
      const row = el('div', 'grid grid-cols-1 sm:grid-cols-2 gap-2.5');
      row.appendChild(createInputField({ label: '링크 이름', value: link.label, onChange: (v) => { link.label = v; } }));
      row.appendChild(createInputField({
        label: 'URL 또는 저장소 상대 경로',
        value: link.url?.startsWith('data:') ? '(첨부된 파일 데이터)' : link.url,
        placeholder: 'https://github.com/... 또는 ./assets/resume.pdf',
        onChange: (v) => {
          if (v !== '(첨부된 파일 데이터)') {
            link.url = v;
            link.attachmentName = '';
          }
        }
      }));
      card.appendChild(row);

      const actionRow = el('div', 'flex flex-wrap items-center justify-between gap-2');
      actionRow.appendChild(createFileAttachControl({
        label: '파일 직접 첨부 (PDF/이미지/문서)',
        accept: '.pdf,.md,.txt,image/*',
        currentName: link.attachmentName || '',
        onAttach: (dataUrl, name) => {
          link.url = dataUrl;
          link.attachmentName = name;
        }
      }));

      const delBtn = el('button', 'px-2.5 py-1 rounded text-light-error font-label text-label-sm hover:bg-light-error-container/40', '삭제');
      delBtn.type = 'button';
      delBtn.addEventListener('click', () => {
        p.links.splice(idx, 1);
        renderEditorTab();
      });
      actionRow.appendChild(delBtn);
      card.appendChild(actionRow);
      section2.appendChild(card);
    });

    container.appendChild(section2);
  }

  function renderProjectsTab(container) {
    const header = el('div', 'flex items-center justify-between gap-2');
    header.appendChild(el('p', 'font-body text-body-md text-light-on-surface-variant', '프로젝트를 추가하거나 문제/접근/결과, 링크, 첨부파일을 수정하세요.'));
    const addBtn = el('button', 'px-3.5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container shrink-0', '+ 프로젝트 추가');
    addBtn.type = 'button';
    addBtn.addEventListener('click', () => {
      draft.projects.unshift({
        id: `project-${Date.now()}`,
        category: 'security',
        period: '2026.01 — 2026.02 · 개인 프로젝트',
        title: '새 프로젝트 제목',
        summary: '한 줄~두 줄 핵심 요약을 입력하세요.',
        problem: '해결하고자 했던 문제 상황을 작성하세요.',
        approach: '선택한 기술과 구현 접근 방식을 작성하세요.',
        result: '결과와 배운 점을 사실 기반으로 작성하세요.',
        tags: ['Python', 'Security'],
        image: './assets/project-security.svg',
        imageAlt: '프로젝트 대표 이미지',
        repoUrl: '',
        demoUrl: '',
        attachmentUrl: '',
        attachmentName: ''
      });
      renderEditorTab();
    });
    header.appendChild(addBtn);
    container.appendChild(header);

    (draft.projects || []).forEach((proj, idx) => {
      const card = el('div', 'bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-4 flex flex-col gap-3');
      const cardHead = el('div', 'flex items-center justify-between gap-2 border-b border-light-outline-variant pb-2');
      cardHead.appendChild(el('h3', 'font-title text-title-md text-light-on-surface truncate', `${idx + 1}. ${proj.title || '프로젝트'}`));
      const delBtn = el('button', 'px-2.5 py-1 rounded text-light-error font-label text-label-sm hover:bg-light-error-container/40 shrink-0', '프로젝트 삭제');
      delBtn.type = 'button';
      delBtn.addEventListener('click', () => {
        draft.projects.splice(idx, 1);
        renderEditorTab();
      });
      cardHead.appendChild(delBtn);
      card.appendChild(cardHead);

      const grid2 = el('div', 'grid grid-cols-1 sm:grid-cols-2 gap-3');
      grid2.appendChild(createInputField({ label: '제목', value: proj.title, onChange: (v) => { proj.title = v; } }));
      grid2.appendChild(createInputField({ label: '기간 · 역할', value: proj.period, onChange: (v) => { proj.period = v; } }));

      const catWrapper = el('label', 'flex flex-col gap-1.5');
      catWrapper.appendChild(el('span', 'font-label text-label-sm text-light-on-surface', '분야'));
      const select = document.createElement('select');
      select.className = 'w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface';
      (draft.categories || []).filter((c) => c.id !== 'all').forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.label;
        opt.selected = proj.category === c.id;
        select.appendChild(opt);
      });
      select.addEventListener('change', (e) => { proj.category = e.target.value; });
      catWrapper.appendChild(select);
      grid2.appendChild(catWrapper);

      grid2.appendChild(createInputField({
        label: '태그 (쉼표로 구분)',
        value: (proj.tags || []).join(', '),
        onChange: (v) => { proj.tags = v.split(',').map((s) => s.trim()).filter(Boolean); }
      }));
      card.appendChild(grid2);

      card.appendChild(createInputField({ label: '카드 요약', value: proj.summary, multiline: true, onChange: (v) => { proj.summary = v; } }));
      card.appendChild(createInputField({ label: '문제 상황', value: proj.problem, multiline: true, onChange: (v) => { proj.problem = v; } }));
      card.appendChild(createInputField({ label: '접근 및 구현', value: proj.approach, multiline: true, onChange: (v) => { proj.approach = v; } }));
      card.appendChild(createInputField({ label: '결과 및 배운 점', value: proj.result, multiline: true, onChange: (v) => { proj.result = v; } }));

      const linksGrid = el('div', 'grid grid-cols-1 sm:grid-cols-2 gap-3');
      linksGrid.appendChild(createInputField({ label: 'GitHub 저장소 URL', value: proj.repoUrl, placeholder: 'https://github.com/...', onChange: (v) => { proj.repoUrl = v; } }));
      linksGrid.appendChild(createInputField({ label: '데모 · 문서 링크 URL', value: proj.demoUrl, placeholder: 'https://...', onChange: (v) => { proj.demoUrl = v; } }));
      card.appendChild(linksGrid);

      card.appendChild(createInputField({
        label: '대표 이미지 경로/URL',
        value: proj.image?.startsWith('data:') ? '(첨부된 이미지)' : proj.image,
        onChange: (v) => { if (v !== '(첨부된 이미지)') proj.image = v; }
      }));
      card.appendChild(createFileAttachControl({
        label: '대표 이미지 첨부',
        accept: 'image/*',
        currentName: proj.image?.startsWith('data:') ? '첨부 이미지 적용됨' : '',
        onAttach: (dataUrl) => { proj.image = dataUrl; }
      }));

      card.appendChild(createInputField({
        label: '프로젝트 보고서/자료 링크 URL (또는 아래 파일 첨부)',
        value: proj.attachmentUrl?.startsWith('data:') ? '(첨부된 파일)' : proj.attachmentUrl,
        placeholder: './assets/report.pdf 또는 https://...',
        onChange: (v) => {
          if (v !== '(첨부된 파일)') {
            proj.attachmentUrl = v;
            proj.attachmentName = v ? '첨부 자료' : '';
          }
        }
      }));
      card.appendChild(createFileAttachControl({
        label: '프로젝트 자료 파일 첨부 (PDF/문서/이미지)',
        accept: '.pdf,.md,.txt,.zip,image/*',
        currentName: proj.attachmentName || '',
        onAttach: (dataUrl, name) => {
          proj.attachmentUrl = dataUrl;
          proj.attachmentName = name;
        }
      }));

      container.appendChild(card);
    });
  }

  function renderStrengthsTab(container) {
    const sCard = el('div', 'bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-4 flex flex-col gap-3');
    sCard.appendChild(el('h3', 'font-title text-title-md text-light-on-surface', 'About & 핵심 역량'));
    sCard.appendChild(createInputField({ label: '섹션 부제목', value: draft.about.subtitle, onChange: (v) => { draft.about.subtitle = v; } }));
    (draft.about.strengths || []).forEach((st, idx) => {
      const item = el('div', 'p-3 rounded border border-light-outline-variant bg-light-surface flex flex-col gap-2');
      item.appendChild(createInputField({ label: `역량 ${idx + 1} 제목`, value: st.title, onChange: (v) => { st.title = v; } }));
      item.appendChild(createInputField({ label: `역량 ${idx + 1} 설명`, value: st.description, multiline: true, onChange: (v) => { st.description = v; } }));
      sCard.appendChild(item);
    });
    container.appendChild(sCard);

    const kCard = el('div', 'bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-4 flex flex-col gap-3');
    kCard.appendChild(el('h3', 'font-title text-title-md text-light-on-surface', '기술 스택 · 도구'));
    (draft.skills || []).forEach((group) => {
      const box = el('div', 'p-3 rounded border border-light-outline-variant bg-light-surface flex flex-col gap-2');
      box.appendChild(createInputField({ label: '카테고리 제목', value: group.title, onChange: (v) => { group.title = v; } }));
      box.appendChild(createInputField({
        label: '항목 (줄바꿈으로 구분)',
        value: (group.items || []).join('\n'),
        multiline: true,
        onChange: (v) => { group.items = v.split('\n').map((s) => s.trim()).filter(Boolean); }
      }));
      kCard.appendChild(box);
    });
    container.appendChild(kCard);
  }

  function renderNotesTab(container) {
    const tCard = el('div', 'bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-4 flex flex-col gap-3');
    const tHeader = el('div', 'flex items-center justify-between gap-2');
    tHeader.appendChild(el('h3', 'font-title text-title-md text-light-on-surface', '문제 해결 기록 (트러블슈팅)'));
    const addNoteBtn = el('button', 'px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container', '+ 기록 추가');
    addNoteBtn.type = 'button';
    addNoteBtn.addEventListener('click', () => {
      draft.troubleshooting.push({ title: '새 문제 해결 기록', badge: 'Debug', description: '원인과 해결 과정을 입력하세요.' });
      renderEditorTab();
    });
    tHeader.appendChild(addNoteBtn);
    tCard.appendChild(tHeader);

    (draft.troubleshooting || []).forEach((note, idx) => {
      const box = el('div', 'p-3 rounded border border-light-outline-variant bg-light-surface flex flex-col gap-2');
      const row = el('div', 'grid grid-cols-1 sm:grid-cols-2 gap-2');
      row.appendChild(createInputField({ label: '제목', value: note.title, onChange: (v) => { note.title = v; } }));
      row.appendChild(createInputField({ label: '배지', value: note.badge, onChange: (v) => { note.badge = v; } }));
      box.appendChild(row);
      box.appendChild(createInputField({ label: '설명', value: note.description, multiline: true, onChange: (v) => { note.description = v; } }));
      const del = el('button', 'self-end text-light-error font-label text-label-sm hover:underline', '삭제');
      del.type = 'button';
      del.addEventListener('click', () => {
        draft.troubleshooting.splice(idx, 1);
        renderEditorTab();
      });
      box.appendChild(del);
      tCard.appendChild(box);
    });
    container.appendChild(tCard);

    const eCard = el('div', 'bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-4 flex flex-col gap-3');
    const eHeader = el('div', 'flex items-center justify-between gap-2');
    eHeader.appendChild(el('h3', 'font-title text-title-md text-light-on-surface', '학력 · 교육 · 자격'));
    const addEduBtn = el('button', 'px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container', '+ 항목 추가');
    addEduBtn.type = 'button';
    addEduBtn.addEventListener('click', () => {
      draft.education.push({ period: '2026', title: '새 교육/활동', description: '설명을 입력하세요.' });
      renderEditorTab();
    });
    eHeader.appendChild(addEduBtn);
    eCard.appendChild(eHeader);

    (draft.education || []).forEach((edu, idx) => {
      const box = el('div', 'p-3 rounded border border-light-outline-variant bg-light-surface flex flex-col gap-2');
      const row = el('div', 'grid grid-cols-1 sm:grid-cols-2 gap-2');
      row.appendChild(createInputField({ label: '기간', value: edu.period, onChange: (v) => { edu.period = v; } }));
      row.appendChild(createInputField({ label: '제목', value: edu.title, onChange: (v) => { edu.title = v; } }));
      box.appendChild(row);
      box.appendChild(createInputField({ label: '설명', value: edu.description, onChange: (v) => { edu.description = v; } }));
      const del = el('button', 'self-end text-light-error font-label text-label-sm hover:underline', '삭제');
      del.type = 'button';
      del.addEventListener('click', () => {
        draft.education.splice(idx, 1);
        renderEditorTab();
      });
      box.appendChild(del);
      eCard.appendChild(box);
    });

    eCard.appendChild(createInputField({
      label: '자격 · 관심 키워드 (쉼표로 구분)',
      value: (draft.certifications || []).join(', '),
      onChange: (v) => { draft.certifications = v.split(',').map((s) => s.trim()).filter(Boolean); }
    }));
    container.appendChild(eCard);
  }

  function renderEditorTab() {
    const body = document.getElementById('editorFormBody');
    body.replaceChildren();

    document.querySelectorAll('.editor-tab').forEach((tab) => {
      const selected = tab.dataset.editorTab === activeTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.className = selected
        ? 'editor-tab px-3 py-2 rounded-t border border-b-0 border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-primary'
        : 'editor-tab px-3 py-2 rounded-t border border-b-0 border-transparent font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface';
    });

    if (activeTab === 'profile') renderProfileTab(body);
    else if (activeTab === 'projects') renderProjectsTab(body);
    else if (activeTab === 'strengths') renderStrengthsTab(body);
    else if (activeTab === 'notes') renderNotesTab(body);
  }

  function openEditor() {
    if (!window.PortfolioApp) return;
    draft = window.PortfolioApp.getData();
    const drawer = document.getElementById('editorDrawer');
    drawer.classList.remove('hidden');
    drawer.classList.add('flex');
    renderEditorTab();
  }

  function closeEditor() {
    const drawer = document.getElementById('editorDrawer');
    if (drawer.classList.contains('hidden')) return;
    drawer.classList.add('hidden');
    drawer.classList.remove('flex');
  }

  function saveDraft() {
    if (!draft || !window.PortfolioApp) return;
    draft.meta = draft.meta || {};
    draft.meta.isTemplateNotice = false;
    try {
      localStorage.setItem(window.PortfolioApp.STORAGE_KEY, JSON.stringify(draft));
      window.PortfolioApp.renderAll(draft, true);
      showFeedback('브라우저에 저장되어 화면에 반영되었습니다.');
    } catch {
      showFeedback('브라우저 저장 용량을 초과했습니다. 큰 파일은 assets/ 폴더에 넣고 경로를 입력해 주세요.', true);
    }
  }

  function exportJson() {
    const dataToExport = draft || window.PortfolioApp.getData();
    dataToExport.meta = dataToExport.meta || {};
    dataToExport.meta.isTemplateNotice = false;

    const json = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    showFeedback('portfolio.json 파일이 다운로드되었습니다. 저장소의 data/portfolio.json을 교체 후 GitHub에 push하세요.');
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('openEditorBtn').addEventListener('click', openEditor);
    document.getElementById('bannerEditBtn').addEventListener('click', openEditor);
    document.getElementById('bannerExportBtn').addEventListener('click', exportJson);
    document.getElementById('closeEditorBtn').addEventListener('click', closeEditor);

    document.getElementById('editorDrawer').addEventListener('click', (e) => {
      if (e.target.id === 'editorDrawer') closeEditor();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeEditor();
    });

    document.querySelectorAll('.editor-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeTab = tab.dataset.editorTab;
        renderEditorTab();
      });
    });

    document.getElementById('saveDraftBtn').addEventListener('click', saveDraft);
    document.getElementById('exportJsonBtn').addEventListener('click', exportJson);

    document.getElementById('importJsonInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          if (!parsed.profile || !Array.isArray(parsed.projects)) {
            throw new Error('Invalid schema');
          }
          draft = parsed;
          renderEditorTab();
          saveDraft();
          showFeedback('JSON 파일을 불러와 적용했습니다.');
        } catch {
          showFeedback('올바른 portfolio.json 형식이 아닙니다.', true);
        }
      };
      reader.readAsText(file, 'utf-8');
    });

    document.getElementById('resetDataBtn').addEventListener('click', async () => {
      localStorage.removeItem(window.PortfolioApp.STORAGE_KEY);
      const base = await window.PortfolioApp.loadBaseData();
      draft = window.PortfolioApp.deepClone(base);
      window.PortfolioApp.renderAll(base, false);
      renderEditorTab();
      showFeedback('저장소 기본 데이터(data/portfolio.json)로 초기화되었습니다.');
    });

    if (new URLSearchParams(window.location.search).get('edit') === '1') {
      setTimeout(openEditor, 200);
    }
  });
})();
