/* Small client-side behaviors only. This website does not store or submit information. */
(function () {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // Mobile menu; all destinations are ordinary .html pages.
  const toggle = $('[data-mobile-toggle]');
  const nav = $('#primary-navigation');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  // Display-only filters for projects, gallery, stories, news and merchandise.
  $$('[data-filter-group]').forEach((group) => {
    const target = document.getElementById(group.dataset.filterGroup);
    if (!target) return;
    const buttons = $$('[data-filter]', group);
    const cards = $$('[data-filter-card]', target);
    const count = $('[data-results-for="' + target.id + '"]');
    buttons.forEach((button) => button.addEventListener('click', () => {
      const key = button.dataset.filter;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      let visible = 0;
      cards.forEach((card) => {
        const categories = (card.dataset.filterCard || '').split(' ');
        const show = key === 'all' || categories.includes(key);
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (count) count.textContent = visible + (visible === 1 ? ' item shown' : ' items shown');
    }));
  });

  // Accessible read-only gallery/details modal. Content is from local HTML attributes.
  const modal = $('#site-modal');
  let priorFocus = null;
  if (modal) {
    const content = $('[data-modal-content]', modal);
    const close = $('[data-modal-close]', modal);
    function closeModal() {
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      content.innerHTML = '';
      if (priorFocus) priorFocus.focus();
    }
    $$('[data-open-modal]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        priorFocus = document.activeElement;
        // Only use authored page content, never raw user input or remote data.
        const title = trigger.dataset.title || 'Preview details';
        const description = trigger.dataset.description || 'Additional content will be provided by Radiate Love.';
        const image = trigger.dataset.image || '';
        const caption = trigger.dataset.caption || 'Illustration / placeholder; not an actual photograph of Hidi Village.';
        const status = trigger.dataset.status || 'Static demonstration';
        content.replaceChildren();
        if (image) {
          const img = document.createElement('img');
          img.className = 'modal-photo';
          img.src = image;
          img.alt = 'Illustrative placeholder graphic for ' + title;
          content.appendChild(img);
        }
        const inner = document.createElement('div');
        inner.className = 'modal-content';
        const tag = document.createElement('span'); tag.className = 'pill'; tag.textContent = status;
        const heading = document.createElement('h2'); heading.id = 'modal-heading'; heading.textContent = title;
        const para = document.createElement('p'); para.textContent = description;
        const note = document.createElement('p'); note.className = 'modal-small'; note.textContent = caption;
        inner.append(tag, heading, para, note);
        content.appendChild(inner);
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        close.focus();
      });
    });
    close.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => {
      if (modal.getAttribute('aria-hidden') !== 'false') return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'Tab') { e.preventDefault(); close.focus(); } // sole modal control
    });
  }

  const scrollTop = $('[data-scroll-top]');
  if (scrollTop) {
    const setVisibility = () => scrollTop.classList.toggle('show', window.scrollY > 550);
    window.addEventListener('scroll', setVisibility, {passive:true});
    setVisibility();
    scrollTop.addEventListener('click', () => window.scrollTo({top:0,behavior:'smooth'}));
  }
})();
