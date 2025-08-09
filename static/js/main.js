/*
  main.js

  This script loads data from /data/content.json and dynamically populates all
  sections of the page. The flow is:

  1) fetchContent(): Fetch JSON once. You can modify /data/content.json to
     update your portfolio without touching HTML or JS.
  2) renderAll(content): Call individual renderers per section.
  3) enhanceUI(): Add dark mode toggle, mobile menu, animations, and small UX touches.

  To edit content later:
  - Open /data/content.json
  - Update fields under site, about, projects, skills, certificates, timeline, contact
  - Save and refresh. The UI updates automatically.
*/

(function () {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  async function fetchContent() {
    // We fetch one JSON file that holds all content fields.
    // This keeps presentation (HTML) separate from data, making it easy to edit.
    const res = await fetch('/data/content.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Failed to load content.json: ${res.status}`);
    return res.json();
  }

  function setText(el, text) {
    if (el) el.textContent = text ?? '';
  }

  function setHref(el, url) {
    if (el && url) el.href = url;
  }

  function createEl(tag, className, html) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (html) el.innerHTML = html;
    return el;
  }

  function renderSiteBasics(site) {
    document.title = site.title || 'Portfolio';
    setText($('#site-title'), site.owner);
    setText($('#footer-name'), site.owner);
    setText($('#hero-name'), site.owner);
    setText($('#hero-role'), site.role);
    setText($('#hero-summary'), site.summary);

    const resume = $('#resume-link');
    if (site.resumeUrl) {
      setHref(resume, site.resumeUrl);
      resume.classList.remove('hidden');
    } else {
      resume.classList.add('hidden');
    }

    const avatar = $('#hero-avatar');
    if (avatar && site.avatar) {
      avatar.src = site.avatar;
      avatar.alt = `${site.owner} Avatar`;
      avatar.loading = 'lazy';
      avatar.decoding = 'async';
    }

    const socialWrap = $('#social-links');
    socialWrap.innerHTML = '';
    (site.social || []).forEach((s) => {
      const a = createEl(
        'a',
        'nav-chip',
        `<span>${escapeHtml(s.name)}</span>`
      );
      a.target = '_blank';
      a.rel = 'noopener';
      a.href = s.url;
      socialWrap.appendChild(a);
    });

    // Footer
    const currentYear = new Date().getFullYear();
    setText($('#current-year'), String(currentYear));
    setHref($('#footer-github'), site.footer?.github || '#');
  }

  function renderAbout(about) {
    setText($('#about-bio'), about.bio);
    const list = $('#about-highlights');
    list.innerHTML = '';
    (about.highlights || []).forEach((item) => {
      const li = createEl('li', 'card p-4', `<span>${escapeHtml(item)}</span>`);
      list.appendChild(li);
    });
  }

  function renderProjects(projects, viewAllUrl) {
    const grid = $('#projects-grid');
    grid.innerHTML = '';

    const viewAll = $('#projects-view-all');
    if (viewAllUrl) {
      viewAll.classList.remove('hidden');
      viewAll.href = viewAllUrl;
    } else {
      viewAll.classList.add('hidden');
    }

    (projects || []).forEach((p) => {
      const card = createEl('article', 'project-card');
      const img = createEl('img');
      img.src = p.image;
      img.alt = `${p.title} preview`;
      img.loading = 'lazy';
      card.appendChild(img);

      const body = createEl('div', 'p-4 space-y-2');
      const title = createEl('h3', '', escapeHtml(p.title));
      const desc = createEl('p', '', escapeHtml(p.description));
      body.appendChild(title);
      body.appendChild(desc);

      if (Array.isArray(p.tags) && p.tags.length) {
        const tagsWrap = createEl('div', 'mt-2 flex flex-wrap gap-2');
        p.tags.forEach((t) => {
          tagsWrap.appendChild(createEl('span', 'project-chip', escapeHtml(t)));
        });
        body.appendChild(tagsWrap);
      }

      const links = createEl('div', 'mt-3 flex gap-2');
      if (p.links?.demo) {
        const a = createEl('a', 'btn-ghost', 'Live Demo');
        a.href = p.links.demo;
        a.target = '_blank';
        a.rel = 'noopener';
        links.appendChild(a);
      }
      if (p.links?.repo) {
        const a = createEl('a', 'btn-ghost', 'Source');
        a.href = p.links.repo;
        a.target = '_blank';
        a.rel = 'noopener';
        links.appendChild(a);
      }
      body.appendChild(links);

      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function renderSkills(skills) {
    const groups = $('#skills-groups');
    groups.innerHTML = '';
    (skills || []).forEach((g) => {
      const card = createEl('div', 'card p-6');
      const title = createEl('h3', 'font-semibold', escapeHtml(g.group));
      const list = createEl('div', 'mt-3 flex flex-wrap gap-2');
      (g.items || []).forEach((item) => {
        list.appendChild(createEl('span', 'project-chip', escapeHtml(item)));
      });
      card.appendChild(title);
      card.appendChild(list);
      groups.appendChild(card);
    });
  }

  function renderCertificates(certs) {
    const ul = $('#certificates-list');
    ul.innerHTML = '';
    (certs || []).forEach((c) => {
      const li = createEl(
        'li',
        'card p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2'
      );
      const left = createEl('div', '', `<span class="font-medium">${escapeHtml(c.title)}</span>
        <span class="block text-sm text-slate-600 dark:text-slate-300">${escapeHtml(c.issuer)} • ${escapeHtml(String(c.year))}</span>`);
      const right = createEl('a', 'btn-ghost', 'View');
      right.href = c.url || '#';
      right.target = '_blank';
      right.rel = 'noopener';
      li.appendChild(left);
      li.appendChild(right);
      ul.appendChild(li);
    });
  }

  function renderTimeline(items) {
    const ol = $('#timeline-list');
    ol.innerHTML = '';
    (items || []).forEach((it) => {
      const li = createEl('li', 'mb-8 ms-4 relative');
      const dot = createEl('div', 'timeline-dot');
      li.appendChild(dot);
      li.appendChild(
        createEl(
          'div',
          'card p-4',
          `<div class="flex flex-wrap items-baseline justify-between">
             <h3 class="font-semibold">${escapeHtml(it.title)}</h3>
             <span class="text-sm text-slate-600 dark:text-slate-300">${escapeHtml(it.start)} – ${escapeHtml(it.end)}</span>
           </div>
           <div class="text-sm text-slate-700 dark:text-slate-300">${escapeHtml(it.org)}</div>
           <p class="mt-2 text-slate-700 dark:text-slate-300">${escapeHtml(it.details)}</p>`
        )
      );
      ol.appendChild(li);
    });
  }

  function renderContact(contact) {
    setText($('#contact-email'), contact.email);
    setText($('#contact-phone'), contact.phone);
    setText($('#contact-address'), contact.address);

    const social = $('#contact-social');
    social.innerHTML = '';
    (contact.social || []).forEach((s) => {
      const a = createEl('a', 'nav-chip', escapeHtml(s.name));
      a.href = s.url;
      a.target = '_blank';
      a.rel = 'noopener';
      social.appendChild(a);
    });
  }

  function renderChatbot(site) {
    setText($('#chatbot-placeholder'), site.chatbotPlaceholder || '');
  }

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function enhanceUI() {
    // Mobile menu
    const btn = $('#mobile-menu-btn');
    const menu = $('#mobile-menu');
    btn?.addEventListener('click', () => {
      menu.classList.toggle('hidden');
    });
    $$('#mobile-menu a').forEach((a) => a.addEventListener('click', () => menu.classList.add('hidden')));

    // Dark mode toggle with persistence (localStorage)
    const themeToggle = $('#theme-toggle');
    const icon = $('#theme-icon');
    const root = document.documentElement;

    function applyTheme(theme) {
      if (theme === 'dark') {
        root.classList.add('dark');
        icon.textContent = '🌞';
      } else {
        root.classList.remove('dark');
        icon.textContent = '🌙';
      }
    }

    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));

    themeToggle?.addEventListener('click', () => {
      const next = root.classList.contains('dark') ? 'light' : 'dark';
      localStorage.setItem('theme', next);
      applyTheme(next);
    });

    // IntersectionObserver animations
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-fade-up');
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
    );
    $$('[data-animate]')?.forEach((el) => observer.observe(el));

    // Contact form fake handler
    const form = $('#contact-form');
    const feedback = $('#contact-feedback');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = data.get('name');
      const email = data.get('email');
      const message = data.get('message');
      if (!name || !email || !message) {
        feedback.textContent = 'Please fill out all fields.';
        feedback.className = 'text-sm text-red-600';
        return;
      }
      // In a real app, send to your backend here.
      feedback.textContent = 'Thanks! Your message has been recorded locally.';
      feedback.className = 'text-sm text-emerald-600';
      form.reset();
    });
  }

  function renderAll(content) {
    renderSiteBasics(content.site || {});
    renderAbout(content.about || {});
    renderProjects(content.projects || [], content.site?.viewAllProjectsUrl);
    renderSkills(content.skills || []);
    renderCertificates(content.certificates || []);
    renderTimeline(content.timeline || []);
    renderContact(content.contact || {});
    renderChatbot(content.site || {});
  }

  // Bootstrap
  document.addEventListener('DOMContentLoaded', async () => {
    try {
      const content = await fetchContent();
      renderAll(content);
      enhanceUI();
    } catch (err) {
      console.error(err);
      const main = document.querySelector('main');
      if (main) {
        main.insertAdjacentHTML(
          'afterbegin',
          `<div class="my-6 p-4 rounded-md bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300">Failed to load content. Please check /data/content.json path.</div>`
        );
      }
    }
  });
})();