// @ts-nocheck: verbatim move of the (never type-checked) inline script.
// Trilingual runtime. Each locale has a prerendered route (/, /ru/, /az/), and
// the one being served ships inline in #i18n-data; the other two load once from
// the static /i18n endpoints on demand. applyLanguage re-renders every section
// through the shared builders and re-syncs nav labels, hero, terminal roles,
// and the carousel.
//
// Both paths exist on purpose. The prerendered routes are what a crawler sees
// and what a shared link resolves to; the runtime swap is what a visitor gets
// when they pick a language (instant, no reload) with history.pushState
// keeping the URL honest. They can't drift because both render through the
// same builders.
import {
  buildExperience,
  buildProjects,
  buildOpenSource,
  buildAgentSkills,
  buildTeaching,
  buildEducation,
  buildReading,
  buildSkills,
  buildRecommendations,
  buildConnect,
} from '../builders';
import * as timeAware from './time-aware';
import { renderSpotify } from './spotify';
import { initCarousel } from './carousel';
import { animateBadges } from './badges';
import { state } from './state';
import { weightReveal, heroWordsStill } from './hero-reveal';
import { typeH2, morphScript } from './reveal-fx';
import { prefersReducedMotion } from './motion';
import { navLinks, mobileMenuLinks, setActiveLink, refreshActiveLink } from './nav';
import { getItem, setItem } from './storage';
import { syncThemeAriaLabel } from './theme';

export const initI18n = () => {
  const i18nEl = document.getElementById('i18n-data');
  try {
    state.I18N = i18nEl ? JSON.parse(i18nEl.textContent || '{}') : {};
  } catch {
    state.I18N = {};
  }
  const I18N = state.I18N;
  const languageLabels = {
    en: 'English',
    ru: 'Русский',
    az: 'Azərbaycanca',
  };

  const langToggle = document.getElementById('lang-toggle');
  const langMenu = document.getElementById('lang-menu');
  const langCurrent = document.getElementById('lang-current');

  // The locale this document was prerendered in. Its profile is already inline
  // and already painted, so it never needs a fetch or a re-render on load.
  const ssrLang = document.documentElement.lang || 'en';
  const localePath = (lang) => (lang === 'en' ? '/' : `/${lang}/`);

  state.currentProfile = I18N[ssrLang] || I18N.en;

  // The served locale ships inline; the others load once from /i18n/<lang>.json.
  const ensureLang = async (lang) => {
    if (I18N[lang]) return I18N[lang];
    const res = await fetch(`/i18n/${lang}.json`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`i18n ${lang}: ${res.status}`);
    I18N[lang] = await res.json();
    return I18N[lang];
  };

  // morph: the click handler is about to run morphScript over the result, so
  // the per-element reveals (hero rise, word-gen, h2 typing) stand down and
  // leave it as the only thing writing to that text.
  const applyLanguage = async (lang, morph = false) => {
    let data;
    try {
      data = await ensureLang(lang);
    } catch (err) {
      // Fall back to the locale already on the page, not to English, because on /ru/
      // the English payload isn't inline and would be a second failed fetch.
      console.warn('i18n fetch failed, staying on ' + ssrLang, err);
      lang = ssrLang;
      data = I18N[ssrLang];
    }
    state.currentProfile = data;
    window._termProfile = data;
    document.documentElement.lang = lang;
    if (langCurrent) langCurrent.textContent = languageLabels[lang] || 'English';

    // The site's own chrome: none of it renders through the section builders
    // below, so a language switch has to re-stamp every static aria-label,
    // placeholder and overlay string by hand.
    const chrome = data.labels.chrome;
    const skipLink = document.querySelector('.skip-link');
    if (skipLink) skipLink.textContent = chrome.skipToContent;
    document.querySelector('.lang-switcher')?.setAttribute('aria-label', chrome.controls);
    document.getElementById('cmd-trigger')?.setAttribute('aria-label', chrome.openCommandPalette);
    syncThemeAriaLabel();
    document.getElementById('lang-menu')?.setAttribute('aria-label', chrome.selectLanguage);
    document
      .getElementById('terminal-window')
      ?.setAttribute('aria-label', chrome.currentWorkTerminal);
    document.getElementById('mobile-nav')?.setAttribute('aria-label', chrome.sectionNavigation);
    const cmdInputEl = document.getElementById('cmd-input');
    if (cmdInputEl) {
      cmdInputEl.setAttribute('placeholder', chrome.commandSearchPlaceholder);
      cmdInputEl.setAttribute('aria-label', chrome.commandSearch);
    }
    document.getElementById('cmd-palette')?.setAttribute('aria-label', chrome.commandPaletteLabel);
    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    const setHint = (id, kbdHtml, text) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = `${kbdHtml} ${text}`;
    };
    setHint('cmd-hint-navigate', '<span class="cmd-kbd">↑↓</span>', chrome.cmdHintNavigate);
    setHint('cmd-hint-select', '<span class="cmd-kbd">↵</span>', chrome.cmdHintSelect);
    setHint('cmd-hint-shortcuts', '<span class="cmd-kbd">?</span>', chrome.cmdHintShortcuts);
    setHint('cmd-hint-close', '<span class="cmd-kbd">ESC</span>', chrome.cmdHintClose);
    document
      .getElementById('kbd-overlay')
      ?.setAttribute('aria-label', chrome.keyboardShortcutsLabel);
    setText('kbd-head-title', chrome.keyboardShortcutsLabel);
    setText('kbd-desc-palette', chrome.commandPaletteLabel);
    setText('kbd-desc-menu', chrome.thisMenu);
    setText('kbd-desc-jump', chrome.jumpToSection);
    setText('kbd-then-word', chrome.then);
    setText('kbd-desc-theme', chrome.toggleTheme);
    setText('kbd-desc-close-overlays', chrome.closeOverlays);
    setText('kbd-desc-leave-terminal', chrome.leaveTerminalInput);
    document.getElementById('find-nav-prev')?.setAttribute('aria-label', chrome.previousMatch);
    document.getElementById('find-nav-next')?.setAttribute('aria-label', chrome.nextMatch);
    document.getElementById('find-nav-close')?.setAttribute('aria-label', chrome.closeLabel);
    document.getElementById('proj-modal')?.setAttribute('aria-label', chrome.projectDetail);
    document.getElementById('proj-close')?.setAttribute('aria-label', chrome.closeProjectDetail);
    setText('footer-rights', chrome.footerRights);
    setText('footer-writing-link', data.labels.links.writing);
    setText('footer-colophon-link', chrome.footerColophon);

    const heroTitle = document.querySelector('main section h1');
    const heroLinks = document.querySelector('.hero-links');
    if (heroTitle) {
      if (morph) heroWordsStill(heroTitle, data.hero.name);
      else weightReveal(heroTitle, data.hero.name);
    }
    setText('hero-eyebrow', data.labels.heroEyebrow);
    timeAware.apply(data);
    const heroAbout = document.getElementById('hero-about');
    if (heroAbout) {
      const isFirstAbout = !heroAbout.dataset.applied;
      heroAbout.dataset.applied = '1';
      if (morph) {
        heroAbout.textContent = data.about;
      } else if (isFirstAbout && lang === ssrLang) {
        // SSR text is already visible, so skip the word-gen animation to avoid hiding the LCP element
      } else if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        heroAbout.innerHTML = data.about
          .split(' ')
          .map((w) => `<span class="word-gen">${w}</span>`)
          .join(' ');
        heroAbout.querySelectorAll('.word-gen').forEach((w, i) => {
          setTimeout(() => w.classList.add('revealed'), 60 + i * 30);
        });
      } else {
        heroAbout.textContent = data.about;
      }
    }
    const t = data.labels.terminal;
    const tr1 = document.getElementById('term-role1');
    const tr2 = document.getElementById('term-role2');
    const ts1 = document.getElementById('term-stat1');
    const ts2 = document.getElementById('term-stat2');
    const ts3 = document.getElementById('term-stat3');
    if (tr1) tr1.textContent = t.role1;
    if (tr2) tr2.textContent = t.role2;
    const wrapNum = (s) => s.replace(/^([\d.,+Kk]+)/, '<span class="term-stat-num">$1</span>');
    if (ts1) ts1.innerHTML = wrapNum(t.stat1);
    if (ts2) ts2.innerHTML = wrapNum(t.stat2);
    if (ts3) ts3.innerHTML = wrapNum(t.stat3);
    const tcl = document.getElementById('term-colophon-link');
    if (tcl) tcl.textContent = data.labels.chrome.footerColophon;
    if (heroLinks) {
      const links = heroLinks.querySelectorAll('a');
      // Replace only the text node so the inline SVG icon survives re-render
      const setLinkLabel = (link, label) => {
        for (const node of link.childNodes) {
          if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
            node.textContent = label;
            return;
          }
        }
        link.appendChild(document.createTextNode(label));
      };
      if (links[0]) {
        setLinkLabel(links[0], data.labels.links.linkedin);
        links[0].setAttribute('href', data.links.linkedin);
      }
      if (links[1]) {
        setLinkLabel(links[1], data.labels.links.github);
        links[1].setAttribute('href', data.links.github);
      }
      if (links[2]) setLinkLabel(links[2], data.labels.links.email);
      if (links[3]) {
        setLinkLabel(links[3], data.labels.links.resume);
        links[3].setAttribute('href', data.links.resume);
      }
    }

    const sideLinks = document.querySelector('.side-links');
    if (sideLinks) {
      const heading = document.getElementById('side-links-heading');
      if (heading) heading.textContent = data.labels.links.heading;
      const links = sideLinks.querySelectorAll('a');
      if (links[0]) links[0].textContent = data.labels.links.linkedin;
      if (links[1]) links[1].textContent = data.labels.links.github;
      if (links[2]) links[2].textContent = data.labels.links.email;
      if (links[3]) {
        links[3].textContent = data.labels.links.resume;
        links[3].setAttribute('href', data.links.resume);
      }
      // By id, not by index: the rest of this block is positional, so anything
      // appended here would silently take the label of whatever sat at its
      // index before.
      const writingLink = document.getElementById('side-link-writing');
      if (writingLink) writingLink.textContent = data.labels.links.writing;
    }
    setText('hero-essays-label', data.labels.links.writing);

    if (window._spotifyData) renderSpotify(window._spotifyData);

    const labels = [
      data.labels.nav.experience,
      data.labels.nav.projects,
      data.labels.nav.openSource,
      data.labels.headings.agentSkills,
      data.labels.nav.skills,
      data.labels.nav.teaching,
      data.labels.nav.education,
      data.labels.nav.recommendations,
      data.labels.nav.posts,
      data.labels.headings.reading,
      data.labels.nav.connect,
    ];
    navLinks.forEach((link, idx) => {
      if (labels[idx]) link.textContent = labels[idx];
    });
    mobileMenuLinks.forEach((link, idx) => {
      if (labels[idx]) link.textContent = labels[idx];
    });
    setActiveLink();

    const expSection = document.getElementById('experience');
    const projSection = document.getElementById('projects');
    const ossSection = document.getElementById('open-source');
    const skillsAgentSection = document.getElementById('agent-skills');
    const teachSection = document.getElementById('teaching');
    const eduSection = document.getElementById('education');
    const skillsSection = document.getElementById('skills');
    const recsSection = document.getElementById('recommendations');
    const postsSection = document.getElementById('posts');
    const readSection = document.getElementById('reading');
    const connectSection = document.getElementById('connect');

    if (expSection) expSection.innerHTML = buildExperience(data);
    if (projSection) {
      projSection.innerHTML = buildProjects(data);
      animateBadges(projSection);
    }
    if (ossSection) ossSection.innerHTML = buildOpenSource(data);
    if (skillsAgentSection && data.labels.headings.agentSkills)
      skillsAgentSection.innerHTML = buildAgentSkills(data);
    if (teachSection) teachSection.innerHTML = buildTeaching(data);
    if (eduSection) eduSection.innerHTML = buildEducation(data);
    if (skillsSection) skillsSection.innerHTML = buildSkills(data);
    if (recsSection) recsSection.innerHTML = buildRecommendations(data);
    // Essay cards are English only and rendered once at build; only the
    // chrome around them changes with the language.
    setText('posts-eyebrow', data.labels.eyebrows.posts);
    setText('posts-title', data.labels.headings.posts);
    setText('posts-linkedin-label', data.labels.fromLinkedIn);
    // A locale JSON cached from before this section shipped has no `reading`;
    // the shelf then keeps the language it was served in.
    if (readSection && data.reading) {
      readSection.innerHTML = buildReading(data);
      readSection.setAttribute('data-label', data.labels.headings.reading);
    }
    if (connectSection) connectSection.innerHTML = buildConnect(data);

    [
      expSection,
      projSection,
      ossSection,
      skillsAgentSection,
      teachSection,
      eduSection,
      skillsSection,
      recsSection,
      postsSection,
      readSection,
      connectSection,
    ].forEach((sec) => {
      if (!sec || morph) return;
      if (!sec.classList.contains('section-revealed')) return;
      const h2 = sec.querySelector('h2');
      if (h2) typeH2(h2);
    });

    expSection?.setAttribute('data-label', data.labels.headings.experience);
    projSection?.setAttribute('data-label', data.labels.headings.projects);
    ossSection?.setAttribute('data-label', data.labels.headings.openSource);
    skillsAgentSection?.setAttribute('data-label', data.labels.headings.agentSkills);
    teachSection?.setAttribute('data-label', data.labels.headings.teaching);
    eduSection?.setAttribute('data-label', data.labels.headings.education);
    skillsSection?.setAttribute('data-label', data.labels.headings.skills);
    recsSection?.setAttribute('data-label', data.labels.headings.recommendations);
    postsSection?.setAttribute('data-label', data.labels.headings.posts);
    connectSection?.setAttribute('data-label', data.labels.headings.connect);

    initCarousel();

    refreshActiveLink();
  };

  const langWrapper = document.querySelector('.lang-switcher');
  langToggle?.addEventListener('click', (event) => {
    const isOpen = langMenu?.classList.contains('open');
    langMenu?.classList.toggle('open', !isOpen);
    langWrapper?.classList.toggle('open', !isOpen);
    langToggle?.setAttribute('aria-expanded', String(!isOpen));
    // Opening the menu is intent enough: warm the other locales while the
    // visitor reads the options, so the actual switch never waits on the
    // network. ensureLang caches into I18N, making this a no-op after once.
    if (!isOpen) {
      const current = document.documentElement.lang || 'en';
      for (const l of ['en', 'ru', 'az']) if (l !== current) ensureLang(l).catch(() => {});
      // Enter/Space on a <button> synthesize a click with detail === 0 (real
      // pointer clicks are >= 1); that's the signal this open came from the
      // keyboard, so follow it in like ArrowDown does. Mouse users keep focus
      // on the toggle, matching what they'd expect.
      if (event.detail === 0) {
        const items = Array.from(langMenu?.querySelectorAll('[role="menuitemradio"]') || []);
        const checked = items.find((el) => el.getAttribute('aria-checked') === 'true');
        (checked || items[0])?.focus();
      }
    }
  });

  let langSwitchTimer = null;
  langMenu?.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      // The entries are real links to /, /ru/, /az/ so they work without JS.
      // With JS we swap in place instead, same markup either way, because
      // both paths render through the shared builders.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button > 0) return;
      event.preventDefault();
      const lang = btn.getAttribute('data-lang') || 'en';
      const current = document.documentElement.lang || 'en';
      if (lang === current) {
        langMenu.classList.remove('open');
        langWrapper?.classList.remove('open');
        langToggle?.setAttribute('aria-expanded', 'false');
        // The item is about to lose visibility (menu closes -> `visibility:
        // hidden`), which would otherwise strand focus on a hidden node.
        langToggle?.focus();
        return;
      }
      setItem('portfolio-lang', lang);
      langMenu
        .querySelectorAll('[role="menuitemradio"]')
        .forEach((b) => b.setAttribute('aria-checked', b === btn ? 'true' : 'false'));
      langMenu.classList.remove('open');
      langWrapper?.classList.remove('open');
      langToggle?.setAttribute('aria-expanded', 'false');
      langToggle?.focus();
      clearTimeout(langSwitchTimer);
      // With motion allowed the letters morph in place instead of the content
      // fading out and back; reduced motion keeps the fade.
      const morph = !prefersReducedMotion;
      if (!morph) document.body.classList.add('lang-switching');
      ensureLang(lang).catch(() => {}); // usually already warm: opening the menu prefetches
      langSwitchTimer = setTimeout(
        async () => {
          await applyLanguage(lang, morph);
          // A failed fetch falls back to the current locale: nothing to morph.
          if (morph && document.documentElement.lang !== current) {
            morphScript(current, document.documentElement.lang);
          }
          // The URL follows the swap, so the address bar, a copied link and the
          // back button all agree with what's on screen, and each of those URLs
          // is a real prerendered page if it's ever loaded cold.
          const target = localePath(document.documentElement.lang || lang);
          if (location.pathname !== target) {
            history.pushState({ lang: document.documentElement.lang }, '', target + location.hash);
          }
          document.body.classList.remove('lang-switching');
          langSwitchTimer = null;
        },
        morph ? 0 : 200,
      );
    });
  });

  document.addEventListener('click', (event) => {
    if (!langMenu || !langToggle) return;
    const target = event.target;
    if (target instanceof Node && (langMenu.contains(target) || langToggle.contains(target)))
      return;
    langMenu.classList.remove('open');
    langWrapper?.classList.remove('open');
    langToggle.setAttribute('aria-expanded', 'false');
  });

  // Keyboard contract for the menu/menuitemradio pair above: Enter and Space
  // on the toggle are left to the native click (the click handler above
  // detects the keyboard-synthesized click via `event.detail === 0` and
  // focuses in) so they can't race the existing click-based open/close
  // logic; ArrowDown has no native activation to piggyback on, so it opens
  // and focuses in directly. Inside the menu, arrow keys move focus between
  // items with wraparound and Escape closes and hands focus back to the
  // toggle; Escape is also handled on the toggle itself, since a
  // mouse-opened menu leaves focus there rather than inside.
  const closeLangMenu = () => {
    langMenu?.classList.remove('open');
    langWrapper?.classList.remove('open');
    langToggle?.setAttribute('aria-expanded', 'false');
  };
  langToggle?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (langMenu?.classList.contains('open')) {
        event.preventDefault();
        closeLangMenu();
        langToggle?.focus();
      }
      return;
    }
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    if (!langMenu?.classList.contains('open')) {
      langMenu?.classList.add('open');
      langWrapper?.classList.add('open');
      langToggle?.setAttribute('aria-expanded', 'true');
      const current = document.documentElement.lang || 'en';
      for (const l of ['en', 'ru', 'az']) if (l !== current) ensureLang(l).catch(() => {});
    }
    const items = Array.from(langMenu?.querySelectorAll('[role="menuitemradio"]') || []);
    const checked = items.find((el) => el.getAttribute('aria-checked') === 'true');
    (checked || items[0])?.focus();
  });
  langMenu?.addEventListener('keydown', (event) => {
    const items = Array.from(langMenu.querySelectorAll('[role="menuitemradio"]'));
    if (event.key === 'Escape') {
      event.preventDefault();
      closeLangMenu();
      langToggle?.focus();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const current = items.indexOf(document.activeElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const next = items[(current + step + items.length) % items.length];
    next?.focus();
  });

  // Back/forward between locale URLs swaps in place rather than reloading.
  window.addEventListener('popstate', () => {
    const lang = (location.pathname.match(/^\/(ru|az)(\/|$)/) || [])[1] || 'en';
    if (lang !== (document.documentElement.lang || 'en')) applyLanguage(lang);
  });

  // The URL is the strongest statement of intent: someone who opened /ru/
  // (from a search result, a shared link, a bookmark) gets Russian regardless
  // of what this browser picked last time, and that choice becomes the new
  // saved preference. On / the saved preference still wins.
  const urlLang = (location.pathname.match(/^\/(ru|az)(\/|$)/) || [])[1];
  if (urlLang) {
    setItem('portfolio-lang', urlLang);
  }
  const initialLang = urlLang || getItem('portfolio-lang') || 'en';

  // Already correct on the server, so don't re-render the page we just painted.
  if (initialLang === ssrLang) {
    const btn = langMenu?.querySelector(`[data-lang="${ssrLang}"]`);
    langMenu
      ?.querySelectorAll('[role="menuitemradio"]')
      .forEach((b) => b.setAttribute('aria-checked', b === btn ? 'true' : 'false'));
    if (langCurrent) langCurrent.textContent = languageLabels[ssrLang] || 'English';
  }
  applyLanguage(initialLang);
};
