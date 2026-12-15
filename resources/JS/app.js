/* ValoirTech — Pierre Telfort. Homepage interactions; content works without JS. */
(() => {
    'use strict';

    const menuToggle = document.getElementById('menuToggle');
    const navPanel = document.getElementById('navPanel');
    const navLinks = [...document.querySelectorAll('.nav-links a')];
    const sections = [...document.querySelectorAll('main section[id]')];
    const backToTop = document.getElementById('backToTop');
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Mobile navigation uses a native disclosure button, not an ARIA menu.
    function setMenu(open, restoreFocus = false) {
        if (!menuToggle || !navPanel) return;
        navPanel.classList.toggle('open', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', `${open ? 'Close' : 'Open'} navigation menu`);
        if (restoreFocus) menuToggle.focus();
    }

    if (menuToggle && navPanel) {
        document.documentElement.classList.add('navigation-ready');
        menuToggle.addEventListener('click', () => setMenu(!navPanel.classList.contains('open')));
        navPanel.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                const target = document.getElementById(link.hash.slice(1));
                const mobileOpen = navPanel.classList.contains('open');
                setMenu(false);
                if (mobileOpen && target) {
                    target.setAttribute('tabindex', '-1');
                    target.focus({ preventScroll: true });
                }
            });
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && navPanel.classList.contains('open')) setMenu(false, true);
        });
        document.addEventListener('click', (event) => {
            if (navPanel.classList.contains('open') && !navPanel.contains(event.target) && !menuToggle.contains(event.target)) {
                setMenu(false, navPanel.contains(document.activeElement));
            }
        });
    }

    // Category filters and skill discovery share the same static project cards.
    const cards = [...document.querySelectorAll('.project-card[data-skills]')];
    const filters = [...document.querySelectorAll('[data-filter]')];
    const filterGroup = document.querySelector('.project-filters');
    const count = document.getElementById('project-count');
    const select = document.getElementById('skill-select');
    const results = document.getElementById('skill-results');
    const resultCount = document.getElementById('skill-results-count');
    const explorer = document.getElementById('skill-explorer');
    const projectSkills = new Map(cards.map((card) => [card, card.dataset.skills.split('|')]));

    function filterProjects(category) {
        let visible = 0;
        cards.forEach((card) => {
            card.hidden = category !== 'all' && card.dataset.category !== category;
            if (!card.hidden) visible += 1;
        });
        filters.forEach((button) => {
            const active = button.dataset.filter === category;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        if (count) count.textContent = `${visible} of ${cards.length} projects shown`;
    }

    if (filterGroup && count) {
        filterGroup.hidden = false;
        count.hidden = false;
        filters.forEach((button) => button.addEventListener('click', () => filterProjects(button.dataset.filter)));
        filterProjects('all');
    }

    function revealProjectLink(hash) {
        const card = cards.find((item) => `#${item.id}` === hash);
        if (!card) return;
        if (card.hidden) filterProjects('all');
        card.classList.add('visible');
        card.focus({ preventScroll: true });
    }

    // Evidence links remain functional even when a different category is selected.
    document.addEventListener('click', (event) => {
        const link = event.target instanceof Element ? event.target.closest('a[href^="#project-"]') : null;
        if (link) revealProjectLink(link.hash);
    });
    window.addEventListener('hashchange', () => revealProjectLink(location.hash));
    revealProjectLink(location.hash);

    function renderSkillResults() {
        const skill = select.value;
        const matches = cards.filter((card) => !skill || projectSkills.get(card).includes(skill));
        const fragment = document.createDocumentFragment();
        matches.forEach((card) => {
            const item = document.createElement('li');
            const link = document.createElement('a');
            link.href = `#${card.id}`;
            link.textContent = card.querySelector('.project-title').textContent.trim();
            item.append(link);
            fragment.append(item);
        });
        results.replaceChildren(fragment);
        resultCount.textContent = `${matches.length} matching ${matches.length === 1 ? 'project' : 'projects'}`;
    }

    if (select && results && resultCount && explorer) {
        const skills = [...new Set([...projectSkills.values()].flat())].sort((a, b) => a.localeCompare(b));
        skills.forEach((skill) => select.add(new Option(skill, skill)));
        select.addEventListener('change', renderSkillResults);
        renderSkillResults();
        explorer.hidden = false;
    }

    // Reveal is decorative: skip it for reduced motion and unsupported observers.
    if ('IntersectionObserver' in window && !motionPreference.matches) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.05 });
        document.querySelectorAll('.fade-in').forEach((element) => observer.observe(element));
        document.documentElement.classList.add('reveal-ready');
    }

    let scrollPending = false;
    function updateScrollUI() {
        scrollPending = false;
        const scrollY = window.scrollY;
        if (backToTop) {
            backToTop.hidden = scrollY <= 500;
            backToTop.classList.toggle('visible', !backToTop.hidden);
        }
        let current = 'home';
        sections.forEach((section) => {
            if (scrollY >= section.offsetTop - 130) current = section.id;
        });
        navLinks.forEach((link) => {
            const active = link.hash === `#${current}`;
            link.classList.toggle('active', active);
            if (active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    }
    window.addEventListener('scroll', () => {
        if (!scrollPending) {
            scrollPending = true;
            window.requestAnimationFrame(updateScrollUI);
        }
    }, { passive: true });
    updateScrollUI();

    const logo = document.getElementById('logoTiltCard');
    if (logo && window.matchMedia('(pointer: fine)').matches) {
        logo.addEventListener('pointermove', (event) => {
            if (motionPreference.matches) return;
            const rect = logo.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;
            logo.style.transform = `perspective(1000px) rotateX(${-y * 7}deg) rotateY(${x * 8}deg) translateY(-2px)`;
        });
        logo.addEventListener('pointerleave', () => { logo.style.transform = ''; });
    }
})();
