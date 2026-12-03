(() => {
  const STORAGE_KEY = 'wtprojact_portfolio_draft_v1';
  let portfolioData = null;
  let activeCategory = 'all';
  let lastModalTrigger = null;

  const TONE_TEXT = {
    primary: 'text-light-primary',
    secondary: 'text-light-secondary',
    neutral: 'text-light-on-surface'
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /**
   * Allow safe http(s), mailto, relative paths, and attached file data URLs (image/pdf/text).
   * Blocks javascript: or data:text/html schemes.
   */
  function sanitizeUrl(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';

    if (
      trimmed.startsWith('./') ||
      trimmed.startsWith('../') ||
      trimmed.startsWith('/') ||
      trimmed.startsWith('#')
    ) {
      return trimmed;
    }

    const lower = trimmed.toLowerCase();
    if (
      lower.startsWith('https://') ||
      lower.startsWith('http://') ||
      lower.startsWith('mailto:')
    ) {
      return trimmed;
    }

    if (
      lower.startsWith('data:image/') ||
      lower.startsWith('data:application/pdf;') ||
      lower.startsWith('data:text/plain;') ||
      lower.startsWith('data:application/zip;') ||
      lower.startsWith('data:application/octet-stream;')
    ) {
      return trimmed;
    }

    return '';
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function createIcon(name, className = 'text-title-md') {
    const span = el('span', `material-symbols-outlined ${className}`, name);
    span.setAttribute('aria-hidden', 'true');
    return span;
  }

  function openDataUrlSafely(dataUrl, fileName) {
    try {
      const [header, base64] = dataUrl.split(',');
      const mimeMatch = /data:([^;]+);/.exec(header);
      const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: mime });
      const blobUrl = URL.createObjectURL(blob);

      if (mime.startsWith('image/') || mime === 'application/pdf') {
        window.open(blobUrl, '_blank', 'noopener,noreferrer');
      } else {
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = fileName || 'attachment';
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);
    } catch {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = fileName || 'attachment';
      a.click();
    }
  }

  function createSafeLink(url, label, className, iconName, fileName = '') {
    const safe = sanitizeUrl(url);
    if (!safe) return null;

    const a = el('a', className);
    a.href = safe;
    if (iconName) a.appendChild(createIcon(iconName, 'text-title-md'));
    a.appendChild(el('span', '', label));

    if (safe.startsWith('data:')) {
      if (fileName) a.download = fileName;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        openDataUrlSafely(safe, fileName);
      });
    } else if (!safe.startsWith('#') && !safe.startsWith('mailto:')) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    return a;
  }

  function renderProfile(data) {
    const p = data.profile;
    document.title = data.meta?.title || `${p.name} — 포트폴리오`;

    document.getElementById('navName').textContent = p.name;
    document.getElementById('navRole').textContent = p.roleShort;
    document.getElementById('heroBadge').textContent = p.statusBadge;
    document.getElementById('heroHeadline').textContent = p.headline;
    document.getElementById('heroSummary').textContent = p.summary;

    const githubEntry = (p.links || []).find((l) => l.label.toLowerCase().includes('github'));
    const heroGithub = document.getElementById('heroGithubLink');
    const safeGithub = sanitizeUrl(githubEntry?.url || '');
    if (safeGithub) {
      heroGithub.href = safeGithub;
      heroGithub.classList.remove('hidden');
      heroGithub.classList.add('inline-flex');
    } else {
      heroGithub.classList.add('hidden');
      heroGithub.classList.remove('inline-flex');
    }

    const attachmentEntry = (p.links || []).find(
      (l) => l.attachmentName || l.icon === 'description' || l.label.includes('이력서') || l.label.includes('첨부')
    );
    const heroResume = document.getElementById('heroResumeLink');
    const safeResume = sanitizeUrl(attachmentEntry?.url || '');
    if (safeResume) {
      heroResume.href = safeResume;
      heroResume.classList.remove('hidden');
      heroResume.classList.add('inline-flex');
      document.getElementById('heroResumeLabel').textContent =
        attachmentEntry.attachmentName || attachmentEntry.label || '첨부 파일';
      if (safeResume.startsWith('data:')) {
        heroResume.onclick = (e) => {
          e.preventDefault();
          openDataUrlSafely(safeResume, attachmentEntry.attachmentName || 'resume');
        };
      } else {
        heroResume.target = '_blank';
        heroResume.rel = 'noopener noreferrer';
        heroResume.onclick = null;
      }
    } else {
      heroResume.classList.add('hidden');
      heroResume.classList.remove('inline-flex');
    }

    const avatarEl = document.getElementById('profileAvatar');
    avatarEl.src = sanitizeUrl(p.avatar) || './assets/avatar-placeholder.svg';
    avatarEl.alt = p.avatarAlt || `${p.name} 프로필 이미지`;

    document.getElementById('profileFullName').textContent = p.englishName
      ? `${p.name} (${p.englishName})`
      : p.name;
    document.getElementById('profileMeta').textContent = [p.location, p.availability]
      .filter(Boolean)
      .join(' · ');

    const highlightsEl = document.getElementById('profileHighlights');
    highlightsEl.replaceChildren();
    (p.highlights || []).slice(0, 3).forEach((item) => {
      const card = el('div', 'bg-light-surface-container-low rounded p-3 flex flex-col gap-1 min-w-0');
      const toneClass = TONE_TEXT[item.tone] || TONE_TEXT.neutral;
      card.appendChild(el('span', `font-display text-title-lg ${toneClass} truncate`, item.value));
      card.appendChild(el('span', 'font-label text-label-sm text-light-on-surface-variant break-words', item.label));
      highlightsEl.appendChild(card);
    });

    document.getElementById('profilePrimaryStack').textContent = p.primaryStack || '';
    const emailEl = document.getElementById('profileEmailLink');
    emailEl.textContent = p.email || '';
    emailEl.href = p.email ? `mailto:${p.email}` : '#contact';
  }

  function renderAbout(data) {
    const about = data.about || {};
    document.getElementById('aboutHeading').textContent = about.title || '핵심 역량';
    document.getElementById('aboutSubtitle').textContent = about.subtitle || '';

    const grid = document.getElementById('strengthsGrid');
    grid.replaceChildren();
    (about.strengths || []).forEach((item) => {
      const card = el(
        'article',
        'h-full bg-light-surface-container-low rounded-md border border-light-outline-variant p-6 flex flex-col gap-3'
      );
      const header = el('div', 'flex items-center gap-2.5');
      header.appendChild(createIcon(item.icon || 'check_circle', `text-headline-md ${TONE_TEXT[item.tone] || TONE_TEXT.primary}`));
      header.appendChild(el('h3', 'font-title text-title-lg text-light-on-surface', item.title));
      card.appendChild(header);
      card.appendChild(el('p', 'font-body text-body-md text-light-on-surface-variant text-pretty', item.description));
      grid.appendChild(card);
    });
  }

  function renderProjectFilters(data) {
    const container = document.getElementById('projectFilters');
    container.replaceChildren();

    const categories = data.categories || [{ id: 'all', label: '전체' }];
    const projects = data.projects || [];

    categories.forEach((cat) => {
      const count = cat.id === 'all'
        ? projects.length
        : projects.filter((p) => p.category === cat.id).length;
      const isSelected = activeCategory === cat.id;

      const btn = el(
        'button',
        isSelected
          ? 'filter-chip inline-flex items-center px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary'
          : 'filter-chip inline-flex items-center px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary'
      );
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.appendChild(el('span', 'font-label text-label-sm', `${cat.label} (${count})`));
      btn.addEventListener('click', () => {
        activeCategory = cat.id;
        renderProjectFilters(portfolioData);
        renderProjects(portfolioData);
      });
      container.appendChild(btn);
    });
  }

  function renderProjects(data) {
    const grid = document.getElementById('projectsGrid');
    grid.replaceChildren();

    const filtered = (data.projects || []).filter(
      (p) => activeCategory === 'all' || p.category === activeCategory
    );

    if (filtered.length === 0) {
      const empty = el(
        'div',
        'col-span-full bg-light-surface-container-low rounded-md border border-light-outline-variant p-8 text-center'
      );
      empty.appendChild(el('p', 'font-body text-body-md text-light-on-surface-variant', '해당 분야에 등록된 프로젝트가 없습니다.'));
      grid.appendChild(empty);
      return;
    }

    filtered.forEach((proj) => {
      const card = el(
        'article',
        'project-card h-full bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-6 flex flex-col justify-between gap-5 shadow-sm min-w-0'
      );

      const top = el('div', 'flex flex-col gap-4 min-w-0');

      const img = document.createElement('img');
      img.src = sanitizeUrl(proj.image) || './assets/project-system.svg';
      img.alt = proj.imageAlt || `${proj.title} 대표 이미지`;
      img.className = 'w-full h-44 object-cover rounded-sm border border-light-outline-variant bg-light-surface-container-low';
      top.appendChild(img);

      const header = el('header', 'flex flex-col gap-1 min-w-0');
      header.appendChild(el('span', 'font-label text-label-sm text-light-primary tabular-nums truncate', proj.period));
      header.appendChild(el('h3', 'font-title text-title-lg text-light-on-surface break-words', proj.title));
      top.appendChild(header);

      top.appendChild(el('p', 'font-body text-body-md text-light-on-surface-variant text-pretty line-clamp-3', proj.summary));

      const tagsWrap = el('div', 'flex flex-wrap gap-1.5');
      (proj.tags || []).forEach((tag) => {
        tagsWrap.appendChild(
          el('span', 'px-2.5 py-1 rounded-sm bg-light-surface-container-low font-mono text-mono-sm text-light-on-surface', tag)
        );
      });
      top.appendChild(tagsWrap);

      const footer = el('footer', 'flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant');
      const modalBtn = el(
        'button',
        'inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded'
      );
      modalBtn.type = 'button';
      modalBtn.appendChild(el('span', '', '상세 사례 보기'));
      modalBtn.appendChild(createIcon('arrow_forward', 'text-title-md'));
      modalBtn.addEventListener('click', (e) => openProjectModal(proj, e.currentTarget));
      footer.appendChild(modalBtn);

      const linksGroup = el('div', 'flex items-center gap-2.5 shrink-0');
      const repoLink = createSafeLink(
        proj.repoUrl,
        'GitHub',
        'font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface'
      );
      const demoLink = createSafeLink(
        proj.demoUrl,
        '링크',
        'font-label text-label-sm text-light-secondary hover:underline'
      );
      const attachLink = createSafeLink(
        proj.attachmentUrl,
        '첨부',
        'inline-flex items-center gap-0.5 font-label text-label-sm text-light-on-surface-variant hover:text-light-primary',
        'attach_file',
        proj.attachmentName || `${proj.id}-attachment`
      );
      if (repoLink) linksGroup.appendChild(repoLink);
      if (demoLink) linksGroup.appendChild(demoLink);
      if (attachLink) linksGroup.appendChild(attachLink);
      footer.appendChild(linksGroup);

      card.appendChild(top);
      card.appendChild(footer);
      grid.appendChild(card);
    });
  }

  function renderSkills(data) {
    const grid = document.getElementById('skillsGrid');
    grid.replaceChildren();

    (data.skills || []).forEach((group) => {
      const card = el(
        'div',
        'h-full bg-light-surface-container-low rounded-md border border-light-outline-variant p-6 flex flex-col gap-4 min-w-0'
      );
      const titleRow = el('div', 'flex items-center gap-2.5');
      const toneClass = TONE_TEXT[group.tone] || TONE_TEXT.neutral;
      titleRow.appendChild(createIcon(group.icon || 'terminal', `text-headline-md ${toneClass}`));
      titleRow.appendChild(el('h3', 'font-title text-title-lg text-light-on-surface break-words', group.title));
      card.appendChild(titleRow);

      const ul = el('ul', 'flex flex-col gap-2.5 font-body text-body-md text-light-on-surface-variant');
      (group.items || []).forEach((text) => {
        const li = el('li', 'flex items-start gap-2');
        li.appendChild(el('span', `font-mono text-mono-sm ${toneClass} mt-1`, '•'));
        li.appendChild(el('span', 'break-words', text));
        ul.appendChild(li);
      });
      card.appendChild(ul);
      grid.appendChild(card);
    });
  }

  function renderTroubleshootingAndEducation(data) {
    const tList = document.getElementById('troubleshootingList');
    tList.replaceChildren();
    (data.troubleshooting || []).forEach((note) => {
      const article = el(
        'article',
        'bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-5 flex flex-col gap-2 min-w-0'
      );
      const row = el('div', 'flex flex-wrap items-center justify-between gap-2');
      row.appendChild(el('h3', 'font-title text-title-md text-light-on-surface text-balance break-words', note.title));
      if (note.badge) {
        row.appendChild(
          el(
            'span',
            'shrink-0 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-sm',
            note.badge
          )
        );
      }
      article.appendChild(row);
      article.appendChild(el('p', 'font-body text-body-md text-light-on-surface-variant text-pretty break-words', note.description));
      tList.appendChild(article);
    });

    const eList = document.getElementById('educationList');
    eList.replaceChildren();
    (data.education || []).forEach((item, index) => {
      const box = el('div', index > 0 ? 'border-t border-light-outline-variant pt-4 flex flex-col gap-1' : 'flex flex-col gap-1');
      box.appendChild(
        el(
          'span',
          index === 0 ? 'font-mono text-mono-sm text-light-primary tabular-nums' : 'font-mono text-mono-sm text-light-on-surface-variant tabular-nums',
          item.period
        )
      );
      box.appendChild(el('h3', 'font-title text-title-md text-light-on-surface break-words', item.title));
      box.appendChild(el('p', 'font-body text-body-md text-light-on-surface-variant break-words', item.description));
      eList.appendChild(box);
    });

    const certsEl = document.getElementById('certificationsList');
    certsEl.replaceChildren();
    (data.certifications || []).forEach((cert) => {
      certsEl.appendChild(
        el(
          'span',
          'px-3 py-1 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface',
          cert
        )
      );
    });
  }

  function renderContact(data) {
    document.getElementById('contactHeadline').textContent = data.contact?.headline || '';
    document.getElementById('contactDescription').textContent = data.contact?.description || '';

    const email = data.profile?.email || '';
    const copyBtn = document.getElementById('copyEmailBtn');
    const copyLabel = document.getElementById('copyEmailLabel');
    copyLabel.textContent = email ? `${email} 복사` : '이메일 미등록';
    copyBtn.disabled = !email;

    const linksEl = document.getElementById('footerLinks');
    linksEl.replaceChildren();
    (data.profile?.links || []).forEach((link) => {
      const node = createSafeLink(
        link.url,
        link.attachmentName ? `${link.label} (${link.attachmentName})` : link.label,
        'inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change font-label text-label-lg',
        link.icon || 'link',
        link.attachmentName || ''
      );
      if (node) linksEl.appendChild(node);
    });
  }

  function renderStatusBanner(isDraft, data) {
    const banner = document.getElementById('statusBanner');
    const textEl = document.getElementById('statusBannerText');
    const exportBtn = document.getElementById('bannerExportBtn');

    if (isDraft) {
      banner.classList.remove('hidden');
      textEl.textContent = '브라우저에 임시 저장된 편집 내용을 미리보는 중입니다. GitHub에 영구 반영하려면 portfolio.json을 내보내 저장소에 커밋하세요.';
      exportBtn.classList.remove('hidden');
    } else if (data.meta?.isTemplateNotice) {
      banner.classList.remove('hidden');
      textEl.textContent = '현재 템플릿 예시가 표시되고 있습니다. 상단 "편집" 버튼으로 본인 정보·프로젝트·첨부파일을 직접 입력할 수 있습니다.';
      exportBtn.classList.add('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  function openProjectModal(project, triggerEl) {
    lastModalTrigger = triggerEl || document.activeElement;
    document.getElementById('modalPeriod').textContent = project.period || '';
    document.getElementById('modalTitle').textContent = project.title || '';
    document.getElementById('modalProblem').textContent = project.problem || '';
    document.getElementById('modalApproach').textContent = project.approach || '';
    document.getElementById('modalResult').textContent = project.result || '';

    const tagsEl = document.getElementById('modalTags');
    tagsEl.replaceChildren();
    (project.tags || []).forEach((tag) => {
      tagsEl.appendChild(
        el('span', 'px-2.5 py-1 rounded-sm bg-light-surface-container-low font-mono text-mono-sm text-light-on-surface', tag)
      );
    });

    const linksEl = document.getElementById('modalLinks');
    linksEl.replaceChildren();
    const repoLink = createSafeLink(
      project.repoUrl,
      'GitHub 저장소',
      'inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low',
      'code'
    );
    const demoLink = createSafeLink(
      project.demoUrl,
      '관련 링크 / 데모',
      'inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-secondary hover:bg-light-surface-container-low',
      'open_in_new'
    );
    const attachLink = createSafeLink(
      project.attachmentUrl,
      project.attachmentName ? `첨부: ${project.attachmentName}` : '첨부 파일 보기',
      'inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-primary hover:bg-light-surface-container',
      'attach_file',
      project.attachmentName || `${project.id}-attachment`
    );

    [repoLink, demoLink, attachLink].forEach((node) => {
      if (node) linksEl.appendChild(node);
    });
    linksEl.classList.toggle('hidden', linksEl.childElementCount === 0);

    const modal = document.getElementById('projectModal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.getElementById('closeModalIconBtn').focus();
  }

  function closeProjectModal() {
    const modal = document.getElementById('projectModal');
    if (modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
      lastModalTrigger.focus();
    }
  }

  function renderAll(data, isDraft = false) {
    portfolioData = data;
    renderProfile(data);
    renderAbout(data);
    renderProjectFilters(data);
    renderProjects(data);
    renderSkills(data);
    renderTroubleshootingAndEducation(data);
    renderContact(data);
    renderStatusBanner(isDraft, data);
  }

  async function loadBaseData() {
    try {
      const res = await fetch('./data/portfolio.json', { cache: 'no-store' });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback to inline default data on file:// protocol
    }
    return deepClone(window.DEFAULT_PORTFOLIO_DATA);
  }

  async function init() {
    const baseData = await loadBaseData();
    let activeData = baseData;
    let isDraft = false;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        activeData = JSON.parse(saved);
        isDraft = true;
      }
    } catch {
      isDraft = false;
    }

    renderAll(activeData, isDraft);

    // Expose controller for editor.js
    window.PortfolioApp = {
      STORAGE_KEY,
      getData: () => deepClone(portfolioData),
      renderAll,
      loadBaseData,
      sanitizeUrl,
      deepClone
    };

    // Mobile nav toggle
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileNav = document.getElementById('mobileNav');
    mobileBtn.addEventListener('click', () => {
      const isHidden = mobileNav.classList.toggle('hidden');
      mobileBtn.setAttribute('aria-expanded', String(!isHidden));
    });
    document.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.add('hidden');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });

    // Copy email
    document.getElementById('copyEmailBtn').addEventListener('click', () => {
      const email = portfolioData?.profile?.email;
      if (!email) return;
      const label = document.getElementById('copyEmailLabel');
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(email).catch(() => {});
      }
      label.textContent = '이메일이 복사되었습니다';
      setTimeout(() => {
        label.textContent = `${portfolioData.profile.email} 복사`;
      }, 2000);
    });

    // Modal events
    document.getElementById('closeModalIconBtn').addEventListener('click', closeProjectModal);
    document.getElementById('closeModalBtn').addEventListener('click', closeProjectModal);
    document.getElementById('projectModal').addEventListener('click', (e) => {
      if (e.target.id === 'projectModal') closeProjectModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeProjectModal();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
