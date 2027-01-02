import { profile } from './profile';
import type { Profile, Project } from './profile';

type ProjectTr = {
  name: string;
  impact?: string;
  date?: string;
  bullets: string[];
  badges?: Omit<NonNullable<Project['badges']>[number], 'count'>[];
  pictures?: { caption: string; alts: string[] };
};

// The hero stat sums the per-repo counts, so the number is typed once per repo.
const mergedTotal = profile.openSource.reduce((n, o) => n + o.merged, 0);

// Translated open-source bullets carry only words; each takes its PR numbers
// from the EN bullet at the same position, so the numbers are typed once.
const ossBullets = (i: number, texts: string[]) => {
  const base = profile.openSource[i].bullets;
  if (texts.length !== base.length) {
    throw new Error(
      `profile-i18n: openSource[${i}] has ${base.length} bullets, got ${texts.length}`,
    );
  }
  return texts.map((text, j) => ({ text, prs: base[j].prs, advisories: base[j].advisories }));
};

// Merge a language's project translations over the canonical EN projects by
// stable id. Positional (index-based) coupling silently attached the wrong
// links/tech when EN projects were reordered; this throws at build time when
// a translation is missing instead.
const translateProjects = (tr: Record<string, ProjectTr>) =>
  profile.projects.map((p) => {
    const t = tr[p.id];
    if (!t) throw new Error(`profile-i18n: missing project translation for "${p.id}"`);
    // A translated badge carries words only; its number comes from the EN
    // badge with the same `api`, so each count is typed once.
    const { badges: words, pictures: picWords, ...rest } = t;
    const badges = words?.map((b) => {
      const base = p.badges?.find((x) => x.api === b.api);
      if (!base) throw new Error(`profile-i18n: "${p.id}" badge ${b.api} has no EN badge`);
      return { ...b, count: base.count };
    });
    // Same for pictures: a language brings the caption and alts, not the files.
    if (p.pictures && picWords?.alts.length !== p.pictures.items.length) {
      throw new Error(`profile-i18n: "${p.id}" needs ${p.pictures.items.length} picture alts`);
    }
    const pictures = p.pictures &&
      picWords && {
        caption: picWords.caption,
        items: p.pictures.items.map((x, i) => ({ ...x, alt: picWords.alts[i] })),
      };
    return { ...p, ...rest, ...(badges && { badges }), ...(pictures && { pictures }) };
  });

// Same merge by stable id for the reading shelves: a language supplies the
// writer's name, and one title, one `about` line and one `more` per book; ids, years and the favorite flag are
// typed once, in profile.ts.
const translateReading = (
  tr: Record<
    string,
    {
      writer: string;
      titles: Record<string, string>;
      about: Record<string, string>;
      more: Record<string, string>;
    }
  >,
) =>
  profile.reading.map((s) => {
    const t = tr[s.id];
    if (!t) throw new Error(`profile-i18n: missing shelf translation for "${s.id}"`);
    return {
      ...s,
      writer: t.writer,
      books: s.books.map((b) => {
        const title = t.titles[b.id];
        const about = t.about[b.id];
        const more = t.more?.[b.id];
        if (!title) throw new Error(`profile-i18n: shelf "${s.id}" has no title for "${b.id}"`);
        if (!about) throw new Error(`profile-i18n: shelf "${s.id}" has no about for "${b.id}"`);
        if (!more) throw new Error(`profile-i18n: shelf "${s.id}" has no more for "${b.id}"`);
        return { ...b, title, about, more };
      }),
    };
  });

type Labels = {
  nav: {
    experience: string;
    projects: string;
    openSource: string;
    teaching: string;
    education: string;
    skills: string;
    recommendations: string;
    posts: string;
    connect: string;
  };
  links: {
    writing: string;
    resume: string;
    linkedin: string;
    github: string;
    email: string;
    heading: string;
  };
  headings: {
    experience: string;
    projects: string;
    openSource: string;
    agentSkills: string;
    teaching: string;
    education: string;
    skills: string;
    recommendations: string;
    posts: string;
    reading: string;
    connect: string;
  };
  eyebrows: {
    experience: string;
    projects: string;
    openSource: string;
    skills: string;
    teaching: string;
    education: string;
    recommendations: string;
    posts: string;
    reading: string;
  };
  heroEyebrow: string;
  // Document title suffix and meta description per locale. /ru/ and /az/ are
  // prerendered as real indexable pages, so a crawler that finds them must get
  // the description in the language it is about to read, not the English one.
  meta: { titleSuffix: string; description: string };
  timeGreetings: { morning: string; afternoon: string; evening: string; night: string };
  connectTagline: string;
  connectLocation: string;
  taRole: string;
  headTARole: string;
  simulate: string;
  projectDetails: string;
  projectDemo: string;
  projectFilm: string;
  favoriteBook: string;
  // {n}
  mergedPrs: string;
  agentSkillsIntro: string;
  agentSkillSummaries: Record<string, string>;
  simLegends: { raft: string; kademlia: string; redis: string };
  teachingRows: { tools: string; topics: string };
  skillCategories: Record<string, string>;
  terminal: {
    role1: string;
    role2: string;
    stat1: string;
    stat2: string;
    stat3: string;
    throughLine: string;
    noProjectsLoaded: string;
    noManualEntry: string;
    openingResumePdf: string;
    openingGithub: string;
  };
  // The site's own chrome: overlays, aria-labels, the command palette, the
  // footer. Everything here is control vocabulary, not Riad's prose, but a
  // screen reader on /ru/ or /az/ reads it just as loudly as the content.
  chrome: {
    skipToContent: string;
    controls: string;
    openCommandPalette: string;
    selectLanguage: string;
    currentWorkTerminal: string;
    terminalCommandInput: string;
    sectionNavigation: string;
    commandSearchPlaceholder: string;
    commandSearch: string;
    commandPaletteLabel: string;
    navigateGroup: string;
    projectsGroup: string;
    linksGroup: string;
    actionsGroup: string;
    findGroup: string;
    toggleTheme: string;
    toggleSound: string;
    copyEmail: string;
    emailCopied: string;
    keyboardShortcutsLabel: string;
    // {count}: filled in at render time, not a printf spec.
    matchesOnPage: string;
    cmdHintNavigate: string;
    cmdHintSelect: string;
    cmdHintShortcuts: string;
    cmdHintClose: string;
    thisMenu: string;
    jumpToSection: string;
    // The "g then e" connective inside the jump-to-section shortcut row.
    then: string;
    closeOverlays: string;
    leaveTerminalInput: string;
    previousMatch: string;
    nextMatch: string;
    closeLabel: string;
    projectDetail: string;
    closeProjectDetail: string;
    studentRecommendations: string;
    // {name}
    linkedinProfileOf: string;
    prevSlide: string;
    nextSlide: string;
    // {current}, {total}
    slideOf: string;
    // {n}
    carouselSlide: string;
    switchToLightMode: string;
    switchToDarkMode: string;
    footerRights: string;
    footerColophon: string;
    // /resume: the toolbar above the sheet.
    resumePrint: string;
    resumePdf: string;
    resumeBuiltFrom: string;
    resumeBack: string;
    resumePageEnd: string;
    carouselRole: string;
    slideRole: string;
  };
  // The first-visit tour. Steps are keyed by the section they light up; the
  // route through them depends on who the visitor says they are.
  tour: {
    cta: string;
    title: string;
    question: string;
    roles: { hiring: string; engineer: string; curious: string };
    skip: string;
    back: string;
    next: string;
    done: string;
    steps: Record<string, { title: string; text: string; link?: string; linkLabel?: string }>;
  };
};

type EducationInfo = {
  title: string;
  meta: string;
  bullets: string[];
};

export type I18nProfile = Profile & { labels: Labels; education: EducationInfo };

export const profiles: Record<string, I18nProfile> = {
  en: {
    ...profile,
    labels: {
      nav: {
        experience: 'Experience',
        projects: 'Projects',
        openSource: 'Open Source',
        teaching: 'Teaching',
        education: 'Education',
        skills: 'Skills',
        recommendations: 'Recommendations',
        posts: 'Writing',
        connect: 'Connect',
      },
      links: {
        writing: 'Writing',
        resume: 'Resume',
        linkedin: 'LinkedIn',
        github: 'GitHub',
        email: 'Email',
        heading: 'Links',
      },
      headings: {
        experience: 'Experience',
        projects: 'Projects',
        openSource: 'Open Source',
        agentSkills: 'Agent skills',
        teaching: 'Teaching',
        education: 'Education',
        skills: 'Technical Skills',
        recommendations: 'Recommendations',
        posts: 'Writing',
        reading: 'Reading',
        connect: 'Connect',
      },
      eyebrows: {
        experience: '2021 to now',
        projects: 'Strongest first',
        openSource: 'Merged upstream',
        skills: 'Toolbox',
        teaching: 'Courses taught',
        education: 'BS, Computer Science',
        recommendations: 'What colleagues say',
        posts: 'Writing',
        reading: 'By writer',
      },
      heroEyebrow: 'AI & Software Engineer · Baku, Azerbaijan',
      meta: {
        titleSuffix: 'AI & Software Engineer, Baku',
        description:
          'Riad Mukhtarov: AI & software engineer. Builds the internal AI infrastructure at the International Bank of Azerbaijan. Previously wrote Python and Linux services for governmental institutions and led a TA team at SUNY Buffalo.',
      },
      timeGreetings: {
        morning: 'Good morning from Baku',
        afternoon: 'Good afternoon from Baku',
        evening: 'Good evening from Baku',
        night: 'After sundown in Baku',
      },
      connectTagline: "Let's talk.",
      connectLocation: 'Baku, Azerbaijan',
      taRole: 'Teaching Assistant',
      headTARole: 'Head Teaching Assistant',
      simulate: 'Simulate',
      projectDetails: 'Details',
      projectDemo: 'Open the map',
      projectFilm: 'Watch the film',
      favoriteBook: 'Favorite',
      mergedPrs: 'Merged PRs: {n}',
      agentSkillsIntro:
        'Skills I wrote and use with coding agents. Each one is a folder with a SKILL.md that tells the agent how to do one job. All mine, MIT licensed.',
      agentSkillSummaries: {},
      simLegends: {
        raft: 'Leader replicates log entries via AppendEntries RPC',
        kademlia: 'Iterative FIND_NODE lookup converges via XOR distance',
        redis: 'Two-layer TTL-aware cache with garbage collection',
      },
      teachingRows: { tools: 'tools', topics: 'topics' },
      skillCategories: {
        Languages: 'Languages',
        'AI & Agents': 'AI & Agents',
        'Backend & Data': 'Backend & Data',
        'Infra & Security': 'Infra & Security',
        'Programming Languages': 'Programming Languages',
        'Backend & Runtimes': 'Backend & Runtimes',
        'AI, ML & Agentic Systems': 'AI, ML & Agentic Systems',
        'Protocols, APIs & Messaging': 'Protocols, APIs & Messaging',
        'Databases & Persistence': 'Databases & Persistence',
        'Cloud, Infrastructure & DevOps': 'Cloud, Infrastructure & DevOps',
        'Testing & Quality Assurance': 'Testing & Quality Assurance',
      },
      terminal: {
        role1: 'AI Engineer @ ABB · International Bank of Azerbaijan',
        role2: 'Head of IT @ European Youth Parliament AZ',
        stat1: `${mergedTotal} merged PRs`,
        stat2: '500+ GitHub stars',
        stat3: '1000+ students taught',
        throughLine: 'The through-line:',
        noProjectsLoaded: 'No projects loaded.',
        noManualEntry: 'No manual entry for {who}. Try: man riad',
        openingResumePdf: 'Opening /resume.pdf…',
        openingGithub: 'Opening github.com/r14dd...',
      },
      chrome: {
        skipToContent: 'Skip to content',
        controls: 'Controls',
        openCommandPalette: 'Open command palette (⌘K)',
        selectLanguage: 'Select language',
        currentWorkTerminal: 'Current work terminal',
        terminalCommandInput: 'Terminal command input',
        sectionNavigation: 'Section navigation',
        commandSearchPlaceholder: 'Search or jump to...',
        commandSearch: 'Command search',
        commandPaletteLabel: 'Command palette',
        navigateGroup: 'Navigate',
        projectsGroup: 'Projects',
        linksGroup: 'Links',
        actionsGroup: 'Actions',
        findGroup: 'Find',
        toggleTheme: 'Toggle theme',
        toggleSound: 'Toggle sound',
        copyEmail: 'Copy email',
        emailCopied: 'Email copied',
        keyboardShortcutsLabel: 'Keyboard shortcuts',
        matchesOnPage: '{count} matches on page',
        cmdHintNavigate: 'navigate',
        cmdHintSelect: 'select',
        cmdHintShortcuts: 'shortcuts',
        cmdHintClose: 'close',
        thisMenu: 'This menu',
        jumpToSection: 'Jump to section',
        then: 'then',
        closeOverlays: 'Close overlays',
        leaveTerminalInput: 'Leave terminal input',
        previousMatch: 'Previous match',
        nextMatch: 'Next match',
        closeLabel: 'Close',
        projectDetail: 'Project detail',
        closeProjectDetail: 'Close project detail',
        studentRecommendations: 'Student recommendations',
        linkedinProfileOf: '{name} on LinkedIn',
        prevSlide: 'Previous',
        nextSlide: 'Next',
        slideOf: '{current} of {total}',
        carouselSlide: 'Slide {n}',
        switchToLightMode: 'Switch to light mode',
        switchToDarkMode: 'Switch to dark mode',
        footerRights: 'All rights reserved.',
        footerColophon: 'Colophon',
        resumePrint: 'Print',
        resumePdf: 'Download PDF',
        resumeBuiltFrom: 'built from',
        resumeBack: 'riad.cc',
        resumePageEnd: 'page 1 ends here',
        carouselRole: 'carousel',
        slideRole: 'slide',
      },
      tour: {
        cta: 'New here? Take the tour',
        title: 'A short tour',
        question: 'What brings you here?',
        roles: { hiring: "I'm hiring", engineer: "I'm an engineer", curious: 'Just looking' },
        skip: 'Skip',
        back: 'Back',
        next: 'Next',
        done: 'Done',
        steps: {
          terminal: {
            title: 'A terminal, for real',
            text: 'Type help. It runs commands and pipes, and a little Rust compiled to WebAssembly.',
          },
          experience: {
            title: 'Where I have worked',
            text: 'Most recent first. The day job is AI infrastructure at a bank.',
          },
          projects: {
            title: 'Things I built',
            text: 'Open a card for the details. The Raft one runs a real consensus cluster in your browser.',
          },
          skills: {
            title: 'What I work with',
            text: 'Grouped by layer. Every logo is a tool I have shipped with, not a word cloud.',
          },
          teaching: {
            title: 'Teaching',
            text: 'AI courses for people in banking now; before that, two years as head teaching assistant for data structures at Buffalo.',
          },
          recommendations: {
            title: 'In other words',
            text: 'From professors and people I have worked with.',
          },
          connect: {
            title: 'Say hello',
            text: 'Email, GitHub, LinkedIn. Or throw a paper airplane; it lands in my inbox.',
          },
          resume: {
            title: 'The two-page version',
            text: 'The resume is a page on this site. It prints to two sheets, in three languages.',
            link: '/resume/',
            linkLabel: 'Open the resume',
          },
          more: {
            title: 'There is more',
            text: 'Writing, a colophon on how this site is built, and a lab of experiments. Press ? for the shortcuts.',
            link: '/writing/',
            linkLabel: 'Read the writing',
          },
        },
      },
    },
    education: {
      title: 'State University of New York at Buffalo, BS in Computer Science',
      meta: 'Aug 2020 – May 2024 · Buffalo, New York',
      bullets: ['Awards: Undergraduate Teaching Assistant Award'],
    },
  },
  ru: {
    ...profile,
    links: { ...profile.links, resume: '/ru/resume/' },
    hero: {
      ...profile.hero,
      name: 'Риад Мухтаров',
    },
    about:
      'строит агентную платформу для 4 000 сотрудников Международного банка Азербайджана и песочницу, которая её изолирует. В свободное время он исправляет ошибки в open source, в контейнерных рантаймах и LLM-шлюзах, и поддерживает собственные инструменты на Rust.',
    experience: [
      {
        role: 'Инженер по искусственному интеллекту II',
        org: 'ABB - International Bank of Azerbaijan',
        location: 'Баку, Азербайджан',
        period: 'Апр 2026 – Настоящее время',
        bullets: [
          'Руковожу разработкой внутренней агентной платформы банка для 4 000 сотрудников',
          'Изолировал каждое действие агента в песочнице на чат (NVIDIA OpenShell, Kata на OpenShift): без сети, Landlock, аудит',
          'Написал оценку из 28 кейсов на LLM-as-judge (память, язык, безопасность, навыки, инструменты) с отслеживанием регрессий, датасетами Langfuse и отчётом на почту; 28/28 проходят на октябрь 2026, оценка нашла, что веб-поиск заблокирован в сети банка',
          'Сделал систему наблюдаемой: Langfuse на каждый ход, GitLab CI с линтером, ~1 700 бэкенд-тестов и аудитом',
          'Сохранил данные внутри банка: guardrails для веб-поиска, лимиты расходов и токенов на сервере, ETL в Postgres',
          'Интегрировал LibreChat как чат-интерфейс банка со входом через LDAP и формами сервис-деска в чате',
          'Работает на азербайджанском, русском и английском',
          'Пишу и рассылаю AI-Newsletter: еженедельный выпуск с апреля 2026 для C-level, департаментов и трайбов, уже 17 выпусков',
        ],
      },
      {
        role: 'Преподаватель AI-инженерии',
        org: 'Банковский сектор',
        location: 'Баку, Азербайджан',
        period: 'Ноя 2026 – Настоящее время',
        bullets: [
          'Веду курсы «AI-инженерия», «Генеративный ИИ» и «ИИ в банковском деле» (2, 5 и 10 недель): RAG, эмбеддинги, дообучение, RLHF, обвязка агентов, проверка на эталонных вопросах',
          'Обучил уже ~90 человек: аналитиков данных, технических специалистов, чаптер-лидов, руководителей групп, отделов и филиалов',
        ],
      },
      {
        role: 'Руководитель IT',
        org: 'European Youth Parliament Azerbaijan',
        location: 'Баку, Азербайджан',
        period: 'Фев 2026 – Настоящее время',
        bullets: [
          'Руковожу командой из 2 человек по сайту и инструментов для участников; отвечаю за домены, хостинг, почту и доступ',
          'Координация обновления веб-сайта, улучшения внутренних платформ и внедрения новых технологий',
          'Новый сайт утверждён советом до запуска',
        ],
      },
      {
        role: 'Инженер-программист',
        org: 'Ministry of Defense of the Republic of Azerbaijan',
        location: 'Баку, Азербайджан',
        period: 'Янв 2025 – Янв 2026',
        bullets: [
          'Обязательная военная служба: разрабатывал и поддерживал внутренние сервисы на Linux и Python (под NDA)',
        ],
      },
      {
        role: 'Специалист по ИТ‑поддержке',
        org: 'COP29 United Nations Climate Change Conference',
        location: 'Баку, Азербайджан',
        period: 'Окт 2024 – Ноя 2024',
        bullets: [
          'Поддерживал ИТ-инфраструктуру для 500+ делегатов при жёстких SLA',
          'Решал инциденты инфраструктуры и гибридных сессий при жёстких требованиях доступности',
          'Помогал с контролем доступа, усилением устройств и безопасным обращением с системами',
          'Сотрудничал с вендорами и техническими командами для бесперебойной работы',
        ],
      },
      {
        role: 'Старший ассистент преподавателя: Структуры данных',
        org: 'State University of New York at Buffalo',
        location: 'Buffalo, NY',
        period: 'Авг 2022 – Май 2024',
        bullets: [
          'Проводил занятия по структурам данных и алгоритмам на Scala и Java для ~1000 студентов; руководил 20 ассистентами',
          'Координировал организацию курса с преподавателями',
          'Контролировал оценивание с акцентом на академическую честность',
          'Проводил еженедельные разборы и поддержку отладки для ~200 студентов',
        ],
      },
      {
        role: 'Разработчик программного обеспечения',
        org: 'EZ Pro Billing and Collection Inc.',
        location: 'New York, NY',
        period: 'Сен 2021 – Май 2023',
        bullets: [
          'Разрабатывал backend-системы на Python и MongoDB: аутентификация и система распределения баллов по задачам',
          'Оптимизировал WebSockets для мгновенной синхронизации клиентов; создал ADA-совместимые фронтенд-компоненты',
        ],
      },
    ],
    openSource: [
      {
        ...profile.openSource[0],
        period: 'Сен – Ноя 2026',
        bullets: ossBullets(0, [
          'Исправил потоковую передачу вызовов инструментов в адаптерах AI Gateway для Anthropic, Gemini, LiteLLM и Bedrock: параллельные вызовы делили один индекс, и OpenAI-совместимые клиенты теряли или склеивали все вызовы, кроме первого',
          'Исправил ответы Gemini, в которых молча пропадали текст или вызовы инструментов, а также вызовы инструментов Anthropic и Gemini, которые отдавались с finish_reason "stop" и преждевременно завершали циклы агента',
          'Начал передавать токены prompt-кэша Bedrock в usage шлюза: попадания в кэш раньше были невидимы',
          'Сохранил трассируемые строковые результаты, похожие на JSON, строками в SQL-хранилище и экспорте OTLP, чтобы повторная оценка сохранённых трейсов через mlflow.genai.evaluate возвращала то, что вернуло приложение',
        ]),
      },
      {
        ...profile.openSource[1],
        period: 'Сен – Ноя 2026',
        bullets: ossBullets(1, [
          'Исправил утечку файлового дескриптора D-Bus без SOCK_CLOEXEC в контейнеры при systemd cgroups',
          'Исправил rootless create, который завершался успешно, пока процесс оставался вне запрошенной cgroup: теперь он падает с ошибкой прав доступа',
        ]),
      },
      {
        ...profile.openSource[2],
        period: 'Дек 2026',
        bullets: ossBullets(2, [
          'Сделал так, что HTTP-сервер отклоняет повторяющиеся заголовки с id сессии и версией протокола: раньше он молча брал первое значение',
        ]),
      },
      {
        ...profile.openSource[3],
        period: 'Дек 2026',
        bullets: ossBullets(3, [
          'Сделал имена директив Cache-Control нечувствительными к регистру: No-Store больше не разбирается как неизвестное расширение',
          'Сохранил строку запроса в редиректе actix-files на путь со слешем в конце: /dir?x=1 больше не теряет параметры',
          'Исправил actix-http, который возвращал пустое тело для ответа HTTP/1.1 без Content-Length и chunked: теперь тело читается, пока сервер не закроет соединение',
          'Исправил actix-http: после пустого ответа он закрывал keep-alive соединение, хотя следующий запрос уже стоял в очереди',
          'actix-files теперь заменяет управляющие символы в имени файла в Content-Disposition',
          'Сообщил о двух уязвимостях в закрытом порядке; обе исправлены и опубликованы как advisories с указанием меня автором отчёта: запрос awc сохранял явный адрес сервера после редиректа на другой origin и мог попасть не на тот сервер (высокая, исправлено в awc 3.11.3), а actix-http не ограничивал байты расширений чанков и трейлеров, и они обходили лимиты размера тела (средняя, исправлено в actix-http 3.23.2)',
        ]),
      },
      {
        ...profile.openSource[4],
        period: 'Дек 2026',
        bullets: ossBullets(4, [
          'Сделал создание таблиц базы данных безопасным при одновременной инициализации реплик: проигравшие гонку падали с ошибками дубликата ключа или таблицы',
        ]),
      },
    ],
    projects: translateProjects({
      aicell: {
        name: 'aicell+: приложение самообслуживания для мобильного оператора',
        impact:
          'Приложение самообслуживания для мобильного оператора: показывает каждому абоненту, сколько манатов он переплачивает, и исправляет это в одно касание через Laya, голосового ассистента на азербайджанском и английском. Мобильный клиент на Expo в отдельном репозитории.',
        date: 'Окт 2026',
        bullets: [
          'Построил Laya, голосового ассистента на LLM, который отбрасывает любой ответ с числом, которого не дал бэкенд',
          'Добавил инсайты по расходу: восемь детекторов читают расход по дням и приложениям, замечают повторные покупки пакетов, оплату сверх пакета, неиспользованный интернет и нехватку баланса перед продлением и считают решение по актуальному каталогу в виде карточки с действием в одно касание',
          'Построил бэкенд на Django REST: баланс, тарифы, пакеты, SIM и кредитные продукты за 86 документированными эндпоинтами, один путь с блокировкой строки и идемпотентностью для любого изменения баланса',
          'Построил эндпоинты plan, narrate и done для Laya: LLM выбирает намерение и формулирует фразу, а ответ с числом, которого не дал бэкенд, отбрасывается',
          'Добавил ассистента поддержки на Gemini с базой знаний в Milvus и памятью по каждому абоненту, потоковыми ответами через SSE и озвученными ответами на голосовые сообщения',
          'Построил клиент на Expo / React Native с распознаванием и синтезом речи на устройстве: каждая голосовая задача идёт тем же путём, что и ручное нажатие',
        ],
      },
      tappad: {
        name: 'TapPad: Tap-to-Pay для десктопных игр',
        impact:
          'Прикладываешь карту к USB NFC-пэду, платишь прямо в окне игры, получаешь предмет: tap-to-pay для десктопных игр на базе Xsolla. Сделано на Xsolla Baku GameTech Hackathon командой из 5 человек.',
        date: 'Сен 2026',
        bullets: [
          'Построил сервер на Rust (axum): лимиты трат по карте, создание заказов в песочнице Xsolla Pay Station, API-ключ только на сервере за трейтом PaymentProvider с реализациями Xsolla и Mock',
          'Встроил чекаут Xsolla как iframe внутри десктопного игрового клиента на Tauri 2 с опросом статуса заказа до завершения',
          'Связал прошивку ESP32 + RC522 NFC через Rust-мост serial-to-WebSocket с общим крейтом tappad-protocol и клиентскими SDK на Rust и JS',
          '114 тестов на Rust, clippy pedantic, без unwrap/expect/panic вне тестов, CI с fmt, clippy и cargo audit',
        ],
      },
      fplbot: {
        name: 'fplbot: оптимизатор состава для Fantasy Premier League',
        impact:
          'Ассистент Fantasy Premier League для терминала: берёт живые данные из публичного FPL API, прогнозирует очки каждого игрока и подбирает лучший допустимый состав, капитана и трансферы на 5 туров вперёд. Только стандартная библиотека Python, без зависимостей и без учётных данных.',
        date: 'Сен 2026',
        bullets: [
          'Прогнозирует очки игрока на тур как сглаженные очки за 90 минут × ожидаемые минуты × коэффициент соперника × доступность, суммируя по горизонту: прозрачная эвристика, не ML',
          'Собирает состав жадно, затем улучшает локальным поиском с парными заменами, потому что бюджет связывает все позиции; соблюдает квоты по позициям, не больше трёх игроков из клуба и все допустимые схемы',
          'Пишет еженедельный отчёт в Markdown (основа, капитан, порядок запасных, ранжированные трансферы) с флагами --lock, --exclude и --budget и дисковым кэшем, который бережёт API от еженедельных запусков',
        ],
      },
      caspian: {
        name: 'Caspian: отступающее море, измеренное из космоса',
        impact:
          'С 1995 года Каспийское море обнажило около 640 км² дна (±150) у берегов Азербайджана. Я измерил это по бесплатным спутниковым снимкам и сделал карту, на которой виден каждый год с 1990 по 2026.',
        date: 'Дек 2026',
        bullets: [
          'Превратил снимки Landsat за 37 летних сезонов в карты воды, по одной на год; снимки каждого лета голосуют за каждый пиксель 60 м',
          'Измерил, насколько сдвинулась кромка воды у конкретных мест: до 1,4 км у Нариманабада, пока уровень моря упал на 2,59 м',
          'Расширил измерение на всё море, больше 8300 спутниковых сцен: около 22 600 км² воды 1995 года к 2026 году стали сушей (±3000)',
          'Проверил карты по внешним данным: береговая линия 2021 года расходится с ESA WorldCover меньше чем на пиксель. Неудачные проверки тоже перечислены на странице',
          'Сделал страницу на чистом HTML, CSS и JavaScript, на английском и азербайджанском: ползунок по годам, три крупных плана и история «вода или суша» для любой точки',
          'Обучил две модели: нейросеть на PyTorch, которую можно запустить в браузере, и прогноз на scikit-learn для сценария, где море опускается ещё на 1 м',
          'Сделал двухминутный фильм с закадровым голосом: каждый кадр нарисован на Python по тем же картам и спутниковым снимкам',
          'Покрыл страницу 22 наборами тестов Playwright и опубликовал код, методы и полный список известных ограничений',
        ],
        pictures: {
          caption:
            'Гызылагаджский залив в 1995 и 2026 годах. Жёлтым показан берег 1995 года, красным дно, обнажившееся с тех пор.',
          alts: [
            'Спутниковый вид Гызылагаджского залива в 1995 году',
            'Тот же вид Гызылагаджского залива в 2026 году',
          ],
        },
      },
      patent: {
        name: 'patent',
        impact:
          'Прежде чем писать dev-инструмент, узнай, не выпустил ли его уже кто-то. Опиши идею простыми словами: он ищет по 19 источникам и сообщает только о найденном, никогда не утверждая, что ничего нет.',
        date: 'Июн 2026',
        bullets: [
          'Rust CLI, проверяющий, есть ли dev-инструмент: 19 параллельных адаптеров, 500+ звёзд, официальный ratatui showcase',
          'Независимо портирован на Go сторонним разработчиком и представлен на митапе Leipzig Gophers',
          'Спроектировал систему вердиктов с ограниченной областью, которая никогда не утверждает отсутствие, а только сообщает о найденном в проверенных источниках',
          'Добавил интерактивный ratatui TUI с детальным просмотром, открытием браузера и структурированным JSON-выводом для CI-пайплайнов',
        ],
        pictures: {
          caption:
            'Идея вводится одной фразой; в ответ patent выдаёт вердикт и самые похожие из найденных инструментов.',
          alts: [
            'patent в терминале с введённой идеей: нечёткий поиск по файлам и тексту в терминале',
            'Ответ: вердикт Saturated и таблица похожих инструментов по убыванию сходства, первые scout и fzf',
          ],
        },
        badges: [
          {
            api: 'https://api.github.com/repos/r14dd/patent',
            pillLabel: 'звёзд',
            platform: 'на GitHub',
            link: 'https://github.com/r14dd/patent',
          },
          {
            api: 'https://crates.io/api/v1/crates/patent',
            pillLabel: 'загрузок',
            platform: 'на crates.io',
            link: 'https://crates.io/crates/patent',
          },
        ],
      },
      quorumrag: {
        name: 'QuorumRAG.rs: RAG на основе консенсуса',
        impact:
          'Доказательство попадает в ответ, только когда на нём сходятся хотя бы два независимых ретривера. Находит 19 ответов из 20 против 14 у baseline.',
        date: 'Май 2026',
        bullets: [
          'Построил мульти-ретриверный ансамбль с rank fusion и кворумной фильтрацией: recall 19/20 против 14/20 у baseline',
          'Опубликован на crates.io как устанавливаемый Rust-крейт (cargo add quorumrag)',
          'Реализовал обработку перекрывающихся чанков с 50% шагом для предотвращения потери ответов на границах',
          'Добавил параллельное создание эмбеддингов с кэшированием для оптимизации холодного старта',
          'Кластеризовал доказательства через центроиды косинусного сходства, чтобы кворумное голосование работало по семантическим группам, а не по отдельным фрагментам',
        ],
      },
      almostaykhan: {
        name: 'almostAykhan: RAG чат-бот ABB Bank',
        impact:
          'Чат-бот, который скажет «Bunu bilmirəm» («Этого не знаю»), но не станет выдумывать: отвечает только по публичному контенту ABB Bank, на трёх языках.',
        date: 'Май 2026',
        bullets: [
          'Построил двухсервисный RAG-пайплайн (API-шлюз + QA-сервис) со скрейпингом, чанкингом и индексацией через FAISS',
          'Реализовал мультиязычную поддержку (азербайджанский, английский, русский) с блокировкой prompt-инъекций',
          'Применил distance-gate для обнаружения внеконтекстных запросов, возвращающий «Bunu bilmirəm» при выходе за рамки',
          'Добавил наблюдаемость через SQLite и дашборд аналитики запросов на Chart.js',
        ],
      },
      matchsentinel: {
        name: 'MatchSentinel: Платформа мониторинга транзакций',
        impact:
          'Транзакция, которую RabbitMQ доставил дважды, попадает в отчётность один раз: event-driven скоринг и уведомления, безопасная повторная обработка.',
        date: 'Янв 2026',
        bullets: [
          'Спроектировал event‑driven архитектуру для скоринга, уведомлений и отчетности',
          'Построил асинхронную обработку через RabbitMQ с безопасной повторной обработкой',
          'Реализовал per‑service БД с миграциями Liquibase и конфигурацией по окружениям',
          'Развернул на AWS EC2 через Docker Compose, Linux‑сети и публичные сервисные endpoints',
        ],
      },
      raft: {
        name: 'Алгоритм консенсуса Raft',
        impact:
          'Кластер продолжает обслуживать запросы при падении лидера и разделении сети: выдерживает отказ ⌊n/2⌋ узлов, не теряя ни одной зафиксированной записи.',
        date: 'Май 2024',
        bullets: [
          'Обработал отказы узлов и сетевые разделения с толерантностью до ⌊n/2⌋ серверных сбоев',
          'Реализовал выбор лидера с рандомизированными таймаутами и term-based логическими часами для предотвращения split vote',
          'Построил репликацию логов через AppendEntries RPC с проверками консистентности и кворумным подтверждением',
          'Обеспечил гарантии безопасности: избранные лидеры всегда содержат все ранее зафиксированные записи',
          'Спроектировал кастомный RPC-фреймворк поверх UDP с Protobuf-сериализацией, ретрансмиссией и дедупликацией сообщений',
        ],
      },
      kademlia: {
        name: 'Распределенная хеш‑таблица (Kademlia)',
        impact:
          'Любой ключ находится за O(log n) переходов и остаётся доступным, пока узлы приходят и уходят: каждое значение хранится на k ближайших узлах.',
        date: 'Фев 2024',
        bullets: [
          'Реализовал XOR-метрику расстояния с k-bucket таблицами маршрутизации для организации пиров',
          'Построил итеративный поиск узлов с α параллельными запросами, сходящимися к целевым ключам за O(log n) переходов',
          'Спроектировал протокол присоединения и bootstrap для заполнения таблиц маршрутизации от seed-узлов',
          'Добавил переиздание ключей и избыточное хранение на k ближайших узлах для отказоустойчивости',
        ],
      },
      redis: {
        name: 'Redis Redesign',
        impact:
          'Каждая запись истекает по своему TTL, а сборщик убирает висячие ссылки между слоями: чтения перестают отдавать устаревшие данные без потери скорости на горячем пути.',
        date: 'Дек 2025',
        bullets: [
          'Заменил монолитный кэш на два слоя: key-subkey to id и id to value',
          'Добавил TTL-управление жизненным циклом для предсказуемого истечения данных',
          'Реализовал garbage collection для удаления просроченных записей и висячих ссылок',
          'Сохранил низкую latency при усилении консистентности в распределенной нагрузке',
        ],
      },
    }),
    teaching: [
      {
        title: 'Структуры данных',
        skills: profile.teaching[0].skills,
      },
      {
        title: 'Веб‑приложения',
        skills: profile.teaching[1].skills,
      },
      {
        title: 'Качество ПО на практике',
        skills: profile.teaching[2].skills,
      },
      {
        title: 'Дискретные структуры',
        skills: profile.teaching[3].skills,
      },
      {
        title: 'Основы компьютерных наук',
        skills: profile.teaching[4].skills,
      },
      {
        title: 'Организация компьютера',
        skills: profile.teaching[5].skills,
      },
      {
        title: 'ИИ в банковском деле',
        skills: 'Промптинг · Контекст и документы · Длинные чаты · Поиск ошибок',
      },
      {
        title: 'Генеративный ИИ',
        skills: 'Как устроены модели · Обучение и дообучение · Эмбеддинги · RAG',
      },
      {
        title: 'AI-инженерия',
        skills: 'Что окружает модель · Контекст и инструменты · Проверка ответов',
      },
    ],
    reading: translateReading({
      remarque: {
        writer: 'Эрих Мария Ремарк',
        titles: {
          quiet: 'На Западном фронте без перемен',
          comrades: 'Три товарища',
          arch: 'Триумфальная арка',
          spark: 'Искра жизни',
          time: 'Время жить и время умирать',
          obelisk: 'Чёрный обелиск',
          heaven: 'Жизнь взаймы',
          lisbon: 'Ночь в Лиссабоне',
          shadows: 'Тени в раю',
          promised: 'Земля обетованная',
        },
        about: {
          quiet: 'Класс немецких школьников уходит в окопы Первой мировой.',
          comrades:
            'Трое ветеранов держат автомастерскую в Германии конца двадцатых; один из них влюбляется.',
          arch: 'Немецкий хирург без документов тайно оперирует в Париже накануне войны.',
          spark: 'Последние недели немецкого концлагеря глазами заключённых.',
          time: 'Немецкий солдат приезжает в отпуск с русского фронта в разбомблённый город.',
          obelisk: 'Молодой ветеран продаёт надгробия в Германии времён гиперинфляции 1923 года.',
          heaven:
            'Автогонщик и женщина, которая уходит из санатория, чтобы прожить оставшееся время.',
          lisbon:
            'Одна ночь 1942 года: незнакомец отдаёт два билета на пароход за то, чтобы его выслушали.',
          shadows: 'Немецкие эмигранты в Нью-Йорке в последние годы войны.',
          promised: 'Последний, неоконченный роман: беженец приезжает в Нью-Йорк в 1944 году.',
        },
        more: {
          quiet:
            'Пауль Боймер и его одноклассники идут добровольцами по настоянию учителя Канторека. В отпуске Пауль понимает, что дома он теперь чужой.',
          comrades:
            'Роберт Локамп, Отто Кестер и Готфрид Ленц делят мастерскую и гоночный автомобиль по имени «Карл». Когда Патриции Хольман нужен санаторий, Кестер продаёт «Карла», чтобы за него заплатить.',
          arch: 'Равик сходится с Жоан Маду, актрисой, такой же неприкаянной в Париже, как он сам. Потом в городе появляется Хааке, гестаповец из его прошлого, и Равик начинает готовить месть.',
          spark:
            'Лагерь называется Меллерн, а главного героя знают только по номеру: 509. В той части лагеря, куда отправляют тех, кто уже не может работать, он и ещё несколько ветеранов начинают сопротивляться.',
          time: 'Эрнст Гребер получает три недели отпуска в 1944 году и находит на месте родительского дома развалины; родители пропали без вести. Разыскивая их, он встречает Элизабет Крузе, и эти три недели становятся тем самым временем жить.',
          obelisk:
            'Людвиг Бодмер служит в фирме «Генрих Кроль и сыновья» в городке Верденбрюк, где деньги дешевеют с каждым днём. Он подрабатывает органистом в часовне лечебницы для душевнобольных и сближается с одной из пациенток.',
          heaven:
            'Клерфэ приезжает в санаторий в швейцарских Альпах навестить бывшего напарника и знакомится с Лилиан, больной туберкулёзом. Она уезжает с ним в Париж: жизнь она намерена тратить, а не беречь.',
          lisbon:
            'Незнакомец называет себя Иосифом Шварцем: это имя досталось ему вместе с паспортом умершего. Он рассказывает, как вернулся в Германию за женой Еленой и как они вдвоём бежали через Европу в Лиссабон.',
          shadows:
            'Рассказчик приезжает в Нью-Йорк, находит работу у торговца картинами и знакомится с манекенщицей. Роман вышел после смерти Ремарка: издательство сократило и переработало рукопись, которую он не закончил.',
          promised:
            'Людвиг Зоммер, с именем и паспортом погибшего друга, ждёт на острове Эллис, откуда виден Нью-Йорк. Это та же история, что и «Тени в раю», но в том виде, в каком её оставил Ремарк: текст восстановлен по его бумагам.',
        },
      },
    }),
    testimonials: [
      {
        name: 'Oliver Kennedy',
        title: 'Доцент, State University of New York at Buffalo',
        course: 'Структуры данных',
        headTA: true,
        quote:
          'Поставьте его на позицию Project Manager или Team Lead, и я гарантирую, что он проявит себя блестяще.',
        linkedin: 'https://www.linkedin.com/in/oliver-kennedy-04602217/',
      },
      {
        name: 'Jesse Hartloff',
        title: 'Доцент кафедры преподавания, State University of New York at Buffalo',
        course: 'Веб‑приложения',
        quote:
          'Он не только продемонстрировал глубокое техническое понимание материала, но и умел объяснять эти концепции просто и доступно студентам, которым было трудно применить их на практике.',
        linkedin: 'https://www.linkedin.com/in/jesse-hartloff-a8309212/',
      },
      {
        name: 'Carl Alphonce',
        title: 'Профессор кафедры преподавания, State University of New York at Buffalo',
        course: 'Качество ПО на практике',
        quote:
          'Он оперативно реагировал на запросы, профессионально взаимодействовал со студентами и сотрудниками курса и был технически компетентен во всех инструментах и процессах курса.',
        linkedin: 'https://www.linkedin.com/in/carl-alphonce-9b7b323/',
      },
      {
        name: 'Nasrin Akhter',
        title: 'Ассистент-профессор кафедры преподавания, State University of New York at Buffalo',
        course: 'Дискретные структуры',
        quote:
          'Меня впечатлили его сильная трудовая этика, позитивный настрой, профессионализм и преданность делу. Он проявил себя как организованный, эффективный и трудолюбивый ассистент.',
        linkedin: 'https://www.linkedin.com/in/nasrinakhter/',
      },
      {
        name: 'Sean Mackay',
        title: 'Ассистент-профессор кафедры компьютерных наук, University of Oklahoma',
        course: 'Основы компьютерных наук',
        quote:
          'Риад входит в число лучших людей, с которыми мне доводилось работать. Его способность объяснять сложные концепции людям с разным уровнем подготовки неизменно меня впечатляла.',
        linkedin: 'https://www.linkedin.com/in/sean-mackay-phd-784905140/',
      },
      {
        name: 'Farshad Ghanei',
        title: 'Доцент кафедры преподавания, Illinois Institute of Technology',
        course: 'Организация компьютера',
        quote:
          'Я подтверждаю трудовую этику, навыки, результативность и коммуникабельность Риада. Я без колебаний рекомендую его любому работодателю.',
        linkedin: 'https://www.linkedin.com/in/farshad-ghanei/',
      },
    ],
    labels: {
      nav: {
        experience: 'Опыт',
        projects: 'Проекты',
        openSource: 'Открытый код',
        teaching: 'Преподавание',
        education: 'Образование',
        skills: 'Навыки',
        recommendations: 'Рекомендации',
        posts: 'Статьи',
        connect: 'Связь',
      },
      links: {
        writing: 'Статьи',
        resume: 'Резюме',
        linkedin: 'LinkedIn',
        github: 'GitHub',
        email: 'Эл. почта',
        heading: 'Ссылки',
      },
      headings: {
        experience: 'Опыт',
        projects: 'Проекты',
        openSource: 'Открытый исходный код',
        agentSkills: 'Скиллы для агентов',
        teaching: 'Преподавание',
        education: 'Образование',
        skills: 'Технические навыки',
        recommendations: 'Рекомендации',
        posts: 'Статьи',
        reading: 'Чтение',
        connect: 'Связь',
      },
      eyebrows: {
        experience: 'С 2021 года',
        projects: 'Сначала сильнейшие',
        openSource: 'Принято в upstream',
        skills: 'Инструменты',
        teaching: 'Курсы, которые я вёл',
        education: 'Бакалавр компьютерных наук',
        recommendations: 'Отзывы коллег',
        posts: 'Статьи',
        reading: 'По авторам',
      },
      heroEyebrow: 'Инженер ИИ и ПО · Баку, Азербайджан',
      meta: {
        titleSuffix: 'AI & Software инженер, Баку',
        description:
          'Риад Мухтаров: AI и software инженер. Строит внутреннюю AI-инфраструктуру в Международном банке Азербайджана. Ранее писал Python- и Linux-сервисы для государственных учреждений и руководил командой ассистентов в SUNY Buffalo.',
      },
      timeGreetings: {
        morning: 'Доброе утро из Баку',
        afternoon: 'Добрый день из Баку',
        evening: 'Добрый вечер из Баку',
        night: 'После заката в Баку',
      },
      connectTagline: 'Давайте поговорим.',
      connectLocation: 'Баку, Азербайджан',
      taRole: 'Ассистент преподавателя',
      headTARole: 'Старший ассистент преподавателя',
      simulate: 'Симуляция',
      projectDetails: 'Подробнее',
      projectDemo: 'Открыть карту',
      projectFilm: 'Смотреть фильм',
      favoriteBook: 'Любимая',
      mergedPrs: 'Принятые PR: {n}',
      agentSkillsIntro:
        'Скиллы, которые я написал сам и использую с кодинг-агентами. Каждый скилл: папка с файлом SKILL.md, который объясняет агенту, как выполнить одну задачу. Все мои, лицензия MIT.',
      agentSkillSummaries: {
        'find-existing':
          'Проверяет, нет ли уже такого инструмента, прежде чем агент начнёт его писать. Если находит похожий, показывает его и спрашивает, стоит ли писать свой.',
        gate: 'Тихо запускает линтер, сборку и тесты. Ждёт, пока у машины появится запас, работает с низким приоритетом и лимитом задач, выводит одну строку PASS или FAIL на шаг.',
        preflight:
          'Проверяет, коммитит и пушит готовое изменение, затем следит за CI до результата.',
        premortem:
          'Перед началом работы называет три самых вероятных причины провала плана, у каждой есть ранний признак и дешёвая проверка.',
        handoff:
          'Сохраняет состояние сессии в HANDOFF.md, сверенное с диском, чтобы новая сессия продолжила с того же места.',
        'browser-checks':
          'Автоматизация браузера, которая возвращает вердикты, а не страницы: скрипт или браузерный MCP на каждую задачу, один вход за сессию.',
        'yt-brief':
          'Превращает ссылку на YouTube в конспект идей и рассуждений автора по субтитрам.',
        'wait-what':
          'Только вручную. Просит заново объяснить последнее сообщение простыми словами и терминами самого проекта.',
      },
      simLegends: {
        raft: 'Лидер реплицирует записи лога через AppendEntries RPC',
        kademlia: 'Итеративный поиск FIND_NODE сходится по XOR-расстоянию',
        redis: 'Двухуровневый кэш с учётом TTL и сборкой мусора',
      },
      teachingRows: { tools: 'инструменты', topics: 'темы' },
      skillCategories: {
        Languages: 'Языки',
        'AI & Agents': 'AI и агенты',
        'Backend & Data': 'Бэкенд и данные',
        'Infra & Security': 'Инфраструктура и безопасность',
        'Programming Languages': 'Языки программирования',
        'Backend & Runtimes': 'Backend и среды выполнения',
        'AI, ML & Agentic Systems': 'ИИ, ML и агентные системы',
        'Protocols, APIs & Messaging': 'Протоколы, API и очереди сообщений',
        'Databases & Persistence': 'Базы данных и хранилища',
        'Cloud, Infrastructure & DevOps': 'Облако, инфраструктура и DevOps',
        'Testing & Quality Assurance': 'Тестирование и QA',
      },
      terminal: {
        role1: 'Инженер ИИ @ ABB · Международный Банк Азербайджана',
        role2: 'Руководитель IT @ Европейский Молодёжный Парламент AZ',
        stat1: `${mergedTotal} принятых PR`,
        stat2: '500+ звёзд на GitHub',
        stat3: '1000+ студентов обучено',
        throughLine: 'Красная нить:',
        noProjectsLoaded: 'Проекты не загружены.',
        noManualEntry: 'Нет статьи руководства для «{who}». Попробуйте: man riad',
        openingResumePdf: 'Открываю /resume.pdf…',
        openingGithub: 'Открываю github.com/r14dd...',
      },
      chrome: {
        skipToContent: 'Перейти к содержимому',
        controls: 'Управление',
        openCommandPalette: 'Открыть командную палитру (⌘K)',
        selectLanguage: 'Выбрать язык',
        currentWorkTerminal: 'Терминал текущей работы',
        terminalCommandInput: 'Поле ввода команд терминала',
        sectionNavigation: 'Навигация по разделам',
        commandSearchPlaceholder: 'Поиск или переход...',
        commandSearch: 'Поиск команд',
        commandPaletteLabel: 'Командная палитра',
        navigateGroup: 'Навигация',
        projectsGroup: 'Проекты',
        linksGroup: 'Ссылки',
        actionsGroup: 'Действия',
        findGroup: 'Поиск',
        toggleTheme: 'Сменить тему',
        toggleSound: 'Вкл/выкл звук',
        copyEmail: 'Скопировать эл. почту',
        emailCopied: 'Эл. почта скопирована',
        keyboardShortcutsLabel: 'Горячие клавиши',
        matchesOnPage: 'Совпадений на странице: {count}',
        cmdHintNavigate: 'навигация',
        cmdHintSelect: 'выбрать',
        cmdHintShortcuts: 'горячие клавиши',
        cmdHintClose: 'закрыть',
        thisMenu: 'Это меню',
        jumpToSection: 'Перейти к разделу',
        then: 'затем',
        closeOverlays: 'Закрыть окна',
        leaveTerminalInput: 'Выйти из поля ввода терминала',
        previousMatch: 'Предыдущее совпадение',
        nextMatch: 'Следующее совпадение',
        closeLabel: 'Закрыть',
        projectDetail: 'Детали проекта',
        closeProjectDetail: 'Закрыть детали проекта',
        studentRecommendations: 'Рекомендации',
        linkedinProfileOf: '{name} в LinkedIn',
        prevSlide: 'Назад',
        nextSlide: 'Вперёд',
        slideOf: '{current} из {total}',
        carouselSlide: 'Слайд {n}',
        switchToLightMode: 'Включить светлую тему',
        switchToDarkMode: 'Включить тёмную тему',
        footerRights: 'Все права защищены.',
        footerColophon: 'Колофон',
        resumePrint: 'Печать',
        resumePdf: 'Скачать PDF',
        resumeBuiltFrom: 'собрано из',
        resumeBack: 'riad.cc',
        resumePageEnd: 'здесь заканчивается первая страница',
        carouselRole: 'карусель',
        slideRole: 'слайд',
      },
      tour: {
        cta: 'Впервые здесь? Небольшая экскурсия',
        title: 'Короткая экскурсия',
        question: 'Что вас привело?',
        roles: { hiring: 'Я нанимаю', engineer: 'Я инженер', curious: 'Просто смотрю' },
        skip: 'Пропустить',
        back: 'Назад',
        next: 'Дальше',
        done: 'Готово',
        steps: {
          terminal: {
            title: 'Настоящий терминал',
            text: 'Наберите help. Он выполняет команды и конвейеры, а немного Rust скомпилировано в WebAssembly.',
          },
          experience: {
            title: 'Где я работал',
            text: 'Сначала свежее. Основная работа: AI-инфраструктура в банке.',
          },
          projects: {
            title: 'Что я построил',
            text: 'Откройте карточку, чтобы увидеть детали. Проект Raft запускает настоящий кластер консенсуса прямо в браузере.',
          },
          skills: {
            title: 'С чем я работаю',
            text: 'Сгруппировано по слоям. Каждый логотип обозначает инструмент, с которым я реально выпускал продукт.',
          },
          teaching: {
            title: 'Преподавание',
            text: 'Сейчас веду курсы по ИИ для банковских сотрудников; до этого два года был старшим ассистентом преподавателя по структурам данных в Буффало.',
          },
          recommendations: {
            title: 'Чужими словами',
            text: 'От профессоров и людей, с которыми я работал.',
          },
          connect: {
            title: 'Напишите мне',
            text: 'Эл. почта, GitHub, LinkedIn. Или запустите бумажный самолётик: он прилетит ко мне во входящие.',
          },
          resume: {
            title: 'Версия на две страницы',
            text: 'Резюме представляет собой страницу на этом сайте. Печатается на двух листах, на трёх языках.',
            link: '/ru/resume/',
            linkLabel: 'Открыть резюме',
          },
          more: {
            title: 'Это не всё',
            text: 'Заметки, колофон о том, как устроен сайт, и лаборатория экспериментов. Нажмите ?, чтобы увидеть горячие клавиши.',
            link: '/writing/',
            linkLabel: 'Читать заметки',
          },
        },
      },
    },
    education: {
      title: 'State University of New York at Buffalo, Бакалавр по направлению Компьютерные Науки',
      meta: 'Авг 2020 – Май 2024 · Buffalo, NY',
      bullets: ['Награды: Премия старшего ассистента преподавателя'],
    },
  },
  az: {
    ...profile,
    links: { ...profile.links, resume: '/az/resume/' },
    hero: {
      ...profile.hero,
      name: 'Riad Muxtarov',
    },
    about:
      'Azərbaycan Beynəlxalq Bankının 4000 əməkdaşı üçün agentik platformanı və onu təcrid edən sandbox-u qurur. Boş vaxtlarında açıq mənbəli konteyner runtime-larında və LLM gateway-lərində xətaları düzəldir və öz Rust alətlərini dəstəkləyir.',
    experience: [
      {
        role: 'Süni İntellekt üzrə Mühəndis II',
        org: 'ABB - International Bank of Azerbaijan',
        location: 'Bakı, Azərbaycan',
        period: 'Apr 2026 – indiyə kimi',
        bullets: [
          'Bankın daxili agentik platformasının 4000 əməkdaş üçün hazırlanmasına rəhbərlik edirəm',
          'Hər agent əməliyyatını hər çat üçün sandbox-da təcrid etdim (NVIDIA OpenShell, OpenShift-də Kata): şəbəkəsiz, Landlock, audit',
          '28 hallıq LLM-as-judge qiymətləndirməsi yazdım (yaddaş, dil, təhlükəsizlik, bacarıqlar, alətlər): reqressiya aşkarlanması, Langfuse datasetləri və e-poçtla hesabat; 2026-cı ilin oktyabrına 28/28 keçir, qiymətləndirmə veb-axtarışın bank şəbəkəsində bloklandığını tapdı',
          'Sistemi müşahidə edilə bilən etdim: Langfuse izləməsi, lint, ~1 700 backend testi və auditli GitLab CI',
          'Məlumatları bankın daxilində saxladım: veb-axtarışa guardrail-lər, server tərəfində xərc və token limitləri, Postgres-ə ETL',
          'LibreChat-i bankın çat interfeysi kimi inteqrasiya etdim: LDAP ilə giriş və çatda servis-desk formaları',
          'Azərbaycan, rus və ingilis dillərində xidmət göstərir',
          'AI-Newsletter yazıb göndərirəm: 2026-cı ilin aprelindən C-level, departamentlər və tribelər üçün həftəlik buraxılış, 17 buraxılış',
        ],
      },
      {
        role: 'AI Mühəndisliyi üzrə Təlimçi',
        org: 'Bank sektoru',
        location: 'Bakı, Azərbaycan',
        period: 'Noy 2026 – indiyə kimi',
        bullets: [
          '“AI mühəndisliyi”, “Generativ süni intellekt” və “Bankçılıqda süni intellekt” kurslarını keçirəm (2, 5 və 10 həftə): RAG, embedding-lər, fine-tuning, RLHF, agent harness-ləri, etalon suallarla yoxlama',
          'İndiyədək ~90 nəfərə təlim keçmişəm: data analitikləri, texniki mütəxəssislər, chapter lead-lər, qrup rəhbərləri, şöbə müdirləri və filial müdirləri',
        ],
      },
      {
        role: 'İT Rəhbəri',
        org: 'European Youth Parliament Azerbaijan',
        location: 'Bakı, Azərbaycan',
        period: 'Fev 2026 – indiyə kimi',
        bullets: [
          'Veb-sayt və üzvlər üçün alətlər üzərində 2 nəfərlik komandaya rəhbərlik edirəm; domen, hostinq, poçt və girişə cavabdehəm',
          'Veb-saytın yenilənməsi, daxili platformaların təkmilləşdirilməsi və yeni texnologiyaların tətbiqinin koordinasiyası',
          'Yeni veb-sayt işə düşməzdən əvvəl şura tərəfindən təsdiq edildi',
        ],
      },
      {
        role: 'Proqram Mühəndisi',
        org: 'Ministry of Defense of the Republic of Azerbaijan',
        location: 'Bakı, Azərbaycan',
        period: 'Yan 2025 – Yan 2026',
        bullets: [
          'Həqiqi hərbi xidmət: Linux və Python üzərində daxili xidmətlər qurdum və dəstəklədim (NDA çərçivəsində)',
        ],
      },
      {
        role: 'İT‑dəstək üzrə mütəxəssis',
        org: 'COP29 United Nations Climate Change Conference',
        location: 'Bakı, Azərbaycan',
        period: 'Okt 2024 – Noy 2024',
        bullets: [
          '500+ nümayəndə üçün İT infrastrukturunu sərt SLA‑lar çərçivəsində dəstəklədim',
          'İnfrastruktur və hibrid sessiya insidentlərini real vaxtda həll etdim',
          'Giriş nəzarəti, cihazların sərtləşdirilməsi və təhlükəsiz sistem istifadəsində kömək etdim',
          'Fasiləsiz əməliyyatlar üçün vendor və texniki komandalarla işlədim',
        ],
      },
      {
        role: 'Baş tədris assistenti: Verilənlər strukturları',
        org: 'State University of New York at Buffalo',
        location: 'Buffalo, NY',
        period: 'Avq 2022 – May 2024',
        bullets: [
          'Scala və Java ilə verilənlər strukturları və alqoritmlər üzrə ~1000 tələbəyə dərs keçdim; 20 TA-ya rəhbərlik etdim',
          'Kurs logistikasını müəllimlərlə koordinasiya etdim',
          'Qiymətləndirməni akademik dürüstlük üzrə nəzarət etdim',
          'Həftəlik icmallar və debugging dəstəyi göstərdim (~200 tələbə)',
        ],
      },
      {
        role: 'Proqram mühəndisi',
        org: 'EZ Pro Billing and Collection Inc.',
        location: 'New York, NY',
        period: 'Sen 2021 – May 2023',
        bullets: [
          'Python və MongoDB backend-ləri qurdum: autentifikasiya və tapşırıq əsaslı xal bölüşdürmə sistemi',
          'WebSocket-ləri optimallaşdırıb ani klient sinxronizasiyası təmin etdim; ADA-uyğun frontend komponentləri qurdum',
        ],
      },
    ],
    openSource: [
      {
        ...profile.openSource[0],
        period: 'Sen – Noy 2026',
        bullets: ossBullets(0, [
          'AI Gateway-in Anthropic, Gemini, LiteLLM və Bedrock adapterlərində tool-call axınını düzəltdim: paralel çağırışlar eyni indeksi bölüşürdü, ona görə OpenAI üslublu klientlər birincidən başqa hamısını itirir və ya birləşdirirdi',
          'Mətni və ya tool-call-ları səssizcə atan Gemini cavablarını, həmçinin finish_reason "stop" kimi bildirilən və agent dövrlərini vaxtından əvvəl bitirən Anthropic və Gemini tool-call-larını düzəltdim',
          'Bedrock prompt-cache tokenlərini gateway usage-ında göstərməyə başladım: cache-ə düşmələr əvvəl görünmürdü',
          'JSON-a bənzəyən izlənmiş string nəticələri SQL anbarında və OTLP ixracında string kimi saxladım ki, saxlanmış trace-lərin mlflow.genai.evaluate ilə yenidən qiymətləndirilməsi tətbiqin qaytardığını geri versin',
        ]),
      },
      {
        ...profile.openSource[1],
        period: 'Sen – Noy 2026',
        bullets: ossBullets(1, [
          'SOCK_CLOEXEC olmadan açılan D-Bus soketinin fd-sinin systemd cgroups altında konteynerlərə sızmasını düzəltdim',
          'Prosesin tələb olunan cgroup-dan kənarda qalmasına baxmayaraq uğurla bitən rootless create-i düzəltdim: indi icazə xətası ilə uğursuz olur',
        ]),
      },
      {
        ...profile.openSource[2],
        period: 'Dek 2026',
        bullets: ossBullets(2, [
          'HTTP serverin təkrarlanan sessiya id-si və protokol versiyası başlıqlarını rədd etməsini təmin etdim: əvvəllər səssizcə birinci dəyəri götürürdü',
        ]),
      },
      {
        ...profile.openSource[3],
        period: 'Dek 2026',
        bullets: ossBullets(3, [
          'Cache-Control direktiv adlarının böyük-kiçik hərfdən asılı olmadan tanınmasını təmin etdim: No-Store artıq naməlum genişlənmə kimi oxunmur',
          'actix-files-in sonunda slaş olan yola yönləndirməsində sorğu sətrini saxladım: /dir?x=1 artıq parametrlərini itirmir',
          'actix-http-nin Content-Length və chunked olmayan HTTP/1.1 cavabı üçün boş gövdə qaytarmasını düzəltdim: indi server bağlantını bağlayana qədər oxuyur',
          'actix-http-də növbəti sorğu artıq növbədə olduğu halda boş cavabdan sonra keep-alive bağlantısının bağlanmasını düzəltdim',
          'actix-files indi Content-Disposition fayl adındakı idarəedici simvolları əvəz edir',
          'İki zəifliyi bağlı qaydada bildirdim; hər ikisi düzəldilib və müəllif kimi mənim adımla advisory kimi dərc olunub: awc sorğusu açıq server ünvanını başqa origin-ə yönləndirmədən sonra da saxlayır və səhv serverə çata bilirdi (yüksək, awc 3.11.3-də düzəldilib), actix-http isə chunk uzantı və trailer baytlarını məhdudlaşdırmırdı, onlar gövdə ölçüsü limitlərindən yayınırdı (orta, actix-http 3.23.2-də düzəldilib)',
        ]),
      },
      {
        ...profile.openSource[4],
        period: 'Dek 2026',
        bullets: ossBullets(4, [
          'Replikalar eyni vaxtda işə düşəndə verilənlər bazası cədvəllərinin yaradılmasını təhlükəsiz etdim: yarışı uduzanlar təkrarlanan açar və ya cədvəl xətası ilə uğursuz olurdu',
        ]),
      },
    ],
    projects: translateProjects({
      aicell: {
        name: 'aicell+: Mobil operator üçün özünəxidmət tətbiqi',
        impact:
          'Mobil operator üçün özünəxidmət tətbiqi: hər abunəçiyə harada neçə manat artıq ödədiyini göstərir və Azərbaycan və ingilis dilində danışan səsli köməkçi Laya ilə bunu bir toxunuşla düzəldir. Expo mobil klienti ayrıca repozitoriyadadır.',
        date: 'Okt 2026',
        bullets: [
          'Backend-in vermədiyi rəqəmi daşıyan hər cavabı atan LLM səsli köməkçisi Laya-nı qurdum',
          'İstifadə insaytları əlavə etdim: səkkiz detektor gündəlik və tətbiq üzrə istifadəni oxuyur, təkrar paket alışlarını, paketdən kənar ödənişi, istifadə olunmayan interneti və yenilənmədən əvvəl balans çatışmazlığını tapır, həlli canlı kataloqdan qiymətləndirib bir toxunuşla icra olunan kart kimi göstərir',
          'Django REST backend-ini qurdum: balans, tariflər, paketlər, SIM və kredit məhsulları 86 sənədləşdirilmiş endpoint arxasında, balansın hər dəyişikliyi üçün sətir kilidli, idempotent vahid yol',
          'Laya üçün plan, narrate və done endpoint-lərini qurdum: LLM niyyəti seçir və cümləni qurur, backend-in vermədiyi rəqəmi daşıyan cavab atılır',
          'Milvus bilik bazası və hər abunəçi üçün yaddaşı olan Gemini dəstək köməkçisi əlavə etdim: cavablar SSE ilə axınla gəlir, səsli mesajlara səsli cavab verilir',
          'Cihazda nitq tanıma və səsləndirmə ilə Expo / React Native klientini qurdum: hər səsli tapşırıq əl ilə toxunuşla eyni yoldan keçir',
        ],
      },
      tappad: {
        name: 'TapPad: Masaüstü oyunlar üçün tap-to-pay',
        impact:
          'USB NFC pedinə kart toxundur, ödənişi oyun pəncərəsinin içində et, əşyanı al: Xsolla əsasında masaüstü oyunlar üçün tap-to-pay. Xsolla Baku GameTech Hackathon-da 5 nəfərlik komanda ilə hazırlanıb.',
        date: 'Sen 2026',
        bullets: [
          'Rust (axum) serverini qurdum: kart üzrə xərcləmə limitləri, Xsolla Pay Station sandbox-ında sifariş yaradılması, API açarı yalnız server tərəfdə, Xsolla və Mock implementasiyalı PaymentProvider trait arxasında',
          'Xsolla checkout-u Tauri 2 masaüstü oyun klientində iframe kimi inteqrasiya etdim, sifariş statusunu tamamlanana qədər sorğuladım',
          'ESP32 + RC522 NFC proqram təminatını Rust serial-to-WebSocket körpüsü ilə Rust və JS klient SDK-larına malik ortaq tappad-protocol crate-inə bağladım',
          '114 Rust testi, clippy pedantic, testlərdən kənarda unwrap/expect/panic yoxdur, fmt, clippy və cargo audit ilə CI',
        ],
      },
      fplbot: {
        name: 'fplbot: Fantasy Premier League üçün heyət optimallaşdırıcısı',
        impact:
          'Terminal üçün Fantasy Premier League köməkçisi: açıq FPL API-dən canlı məlumatları götürür, hər oyunçunun xalını proqnozlaşdırır və 5 tur irəliyə ən yaxşı qaydalara uyğun heyəti, kapitanı və transferləri seçir. Yalnız Python standart kitabxanası, asılılıq və giriş məlumatı yoxdur.',
        date: 'Sen 2026',
        bullets: [
          'Oyunçunun turda xalını hamarlanmış 90 dəqiqəlik xal × gözlənilən dəqiqələr × rəqib əmsalı × oyuna hazırlıq kimi hesablayır və üfüq boyunca toplayır: şəffaf evristika, ML deyil',
          'Heyəti acgöz alqoritmlə qurur, sonra cüt dəyişmələrlə lokal axtarışla yaxşılaşdırır, çünki büdcə bütün mövqeləri bir-birinə bağlayır; mövqe kvotalarına, klubdan ən çox üç oyunçu qaydasına və bütün icazəli sxemlərə əməl edir',
          '--lock, --exclude və --budget parametrləri ilə həftəlik Markdown hesabatı yazır (əsas heyət, kapitan, ehtiyat sırası, sıralanmış transferlər); disk keşi həftəlik işə salınmaları API-dən uzaq tutur',
        ],
      },
      caspian: {
        name: 'Caspian: geri çəkilən dənizin kosmosdan ölçülməsi',
        impact:
          'Xəzər dənizi 1995-ci ildən bəri Azərbaycan sahilində təxminən 640 km² (±150) dəniz dibini üzə çıxarıb. Bunu pulsuz peyk şəkilləri ilə ölçdüm və 1990-cı ildən 2026-cı ilədək hər ili göstərən xəritə hazırladım.',
        date: 'Dek 2026',
        bullets: [
          '37 yayın Landsat şəkillərindən hər il üçün bir su xəritəsi hazırladım; hər yayın şəkilləri 60 m-lik hər piksel üçün səs verir',
          'Suyun kənarının ayrı-ayrı yerlərdə nə qədər çəkildiyini ölçdüm: Nərimanabadda 1,4 km-ə qədər; bu müddətdə dəniz səviyyəsi 2,59 m enib',
          'Ölçməni 8300-dən çox peyk səhnəsi ilə bütün dənizə genişləndirdim: 1995-ci ildə su olan təxminən 22 600 km² sahə 2026-cı ildə quru idi (±3000)',
          'Xəritələri kənar məlumatlarla yoxladım: 2021-ci ilin sahil xətti ESA WorldCover-dən bir pikseldən az fərqlənir. Uğursuz yoxlamalar da səhifədə göstərilib',
          'Səhifəni sadə HTML, CSS və JavaScript ilə, ingilis və Azərbaycan dillərində qurdum: illər üzrə sürüşdürücü, üç yaxın plan və istənilən nöqtənin su və ya quru tarixçəsi',
          'İki model öyrətdim: brauzerdə işə salına bilən PyTorch neyron şəbəkəsi və dənizin daha 1 m-ə qədər enməsi ssenarisi üçün scikit-learn proqnozu',
          'Diktor səsi ilə iki dəqiqəlik film hazırladım: hər kadr eyni xəritələr və peyk şəkilləri əsasında Python ilə çəkilib',
          'Səhifəni 22 Playwright test dəsti ilə yoxladım, kodu, metodları və məlum məhdudiyyətlərin tam siyahısını dərc etdim',
        ],
        pictures: {
          caption:
            'Qızılağac körfəzi 1995 və 2026-cı illərdə. Sarı 1995-ci ilin sahil xəttidir, qırmızı o vaxtdan üzə çıxan dəniz dibidir.',
          alts: [
            'Qızılağac körfəzinin 1995-ci ildə peykdən görünüşü',
            'Qızılağac körfəzinin 2026-cı ildə eyni görünüşü',
          ],
        },
      },
      patent: {
        name: 'patent',
        impact:
          'Developer aləti yazmazdan əvvəl onu artıq kiminsə buraxıb-buraxmadığını öyrən. İdeyanı sadə dildə təsvir et: 19 mənbədə axtarır və yalnız tapdığını bildirir, heç vaxt yoxluğu iddia etmir.',
        date: 'İyun 2026',
        bullets: [
          'Developer alətinin artıq mövcud olub-olmadığını yoxlayan Rust CLI: 19 paralel adapter, 500+ ulduz, rəsmi ratatui showcase',
          'Üçüncü tərəf developer tərəfindən müstəqil olaraq Go-ya port edilib və Leipzig Gophers görüşündə təqdim olunub',
          'Heç vaxt yoxluğu iddia etməyən, yalnız yoxlanılmış mənbələrdə tapılanları bildirən bütövlük əhatəli qərar sistemi qurdum',
          'Detallı baxış, brauzer açma və CI pipeline-ları üçün strukturlaşdırılmış JSON çıxışı olan interaktiv ratatui TUI əlavə etdim',
        ],
        pictures: {
          caption:
            'İdeyanı bir cümlə ilə yazırsan; patent cavabında qərarını və tapdığı ən oxşar alətləri göstərir.',
          alts: [
            'Terminalda patent və yazılmış ideya: terminalda fayl və mətn üzrə qeyri-dəqiq axtarış',
            'Cavab: Saturated qərarı və oxşarlığa görə sıralanmış alətlər cədvəli, ilk ikisi scout və fzf',
          ],
        },
        badges: [
          {
            api: 'https://api.github.com/repos/r14dd/patent',
            pillLabel: 'ulduz',
            platform: 'GitHub-da',
            link: 'https://github.com/r14dd/patent',
          },
          {
            api: 'https://crates.io/api/v1/crates/patent',
            pillLabel: 'yükləmə',
            platform: 'crates.io-da',
            link: 'https://crates.io/crates/patent',
          },
        ],
      },
      quorumrag: {
        name: 'QuorumRAG.rs: Konsensus əsaslı RAG',
        impact:
          'Sübut cavaba yalnız ən azı iki müstəqil retriver onun üzərində razılaşanda çatır. 20 cavabdan 19-unu tapır, baseline isə 14-ünü.',
        date: 'May 2026',
        bullets: [
          'Rank fusion və kvorum filtrasiyası ilə multi-retriver ansambl qurdum: 14/20 baseline-a qarşı 19/20 recall',
          'crates.io-da quraşdırıla bilən Rust crate olaraq nəşr edilib (cargo add quorumrag)',
          'Sərhəd bölünmə cavablarının qarşısını almaq üçün 50% addımlı üst-üstə düşən chunk emalı tətbiq etdim',
          'Soyuq başlanğıc performansını optimallaşdırmaq üçün keşləmə ilə paralel embedding əlavə etdim',
          'Kvorum səsverməsinin ayrı-ayrı fraqmentlər deyil, semantik qruplar üzərində işləməsi üçün kosinus oxşarlığı sentroidləri ilə sübutları klasterləşdirdim',
        ],
      },
      almostaykhan: {
        name: 'almostAykhan: ABB Bank RAG Chatbotu',
        impact:
          "Uydurmaq əvəzinə 'Bunu bilmirəm' deyən chatbot: yalnız ABB Bank-ın ictimai məzmunundan cavab verir, üç dildə.",
        date: 'May 2026',
        bullets: [
          'FAISS vasitəsilə scraping, chunking və indeksləmə ilə iki xidmətli RAG pipeline qurdum (API gateway + QA xidməti)',
          'Prompt injection bloklama ilə Azərbaycan, İngilis və Rus dillərini dəstəklədim',
          "Kontekst xaricindəki sorğuları aşkar etmək üçün distance-gate tətbiq etdim, nəticədə 'Bunu bilmirəm' qaytarır",
          'SQLite müşahidə imkanı və Chart.js sorğu analitika dashboardu əlavə etdim',
        ],
      },
      matchsentinel: {
        name: 'MatchSentinel: Tranzaksiya monitorinq platforması',
        impact:
          'RabbitMQ-nun iki dəfə çatdırdığı tranzaksiya reportinqdə bir dəfə sayılır: event-driven skorinq və bildirişlər, təhlükəsiz təkrar emal.',
        date: 'Yan 2026',
        bullets: [
          'Skorinq, bildiriş və reportinq üçün event‑driven arxitektura qurdum',
          'RabbitMQ ilə asinxron emal və təhlükəsiz təkrar emalı təmin etdim',
          'Liquibase ilə per‑service DB və mühit‑əsaslı konfiqurasiyanı tətbiq etdim',
          'Docker Compose, Linux şəbəkəsi və public endpoint‑lərlə AWS EC2‑yə yerləşdirdim',
        ],
      },
      raft: {
        name: 'Raft əsaslı konsensus alqoritmi',
        impact:
          'Klaster lider çökəndə və şəbəkə bölünəndə işləməyə davam edir: ⌊n/2⌋ qovşağın sıradan çıxmasına dözür və heç bir təsdiqlənmiş yazını itirmir.',
        date: 'May 2024',
        bullets: [
          'Node nasazlıqlarını və şəbəkə bölünmələrini ⌊n/2⌋ server nasazlığına tolerantlıqla idarə etdim',
          'Randomizə edilmiş taymautlar və term-əsaslı məntiqi saatlarla lider seçimi tətbiq etdim',
          'AppendEntries RPC ilə konsistensiya yoxlamaları və kvorum təsdiqli log replikasiyası qurdum',
          'Seçilmiş liderlərin həmişə bütün əvvəlcədən təsdiqlənmiş qeydləri ehtiva etməsini təmin etdim',
          'UDP üzərindən Protobuf serializasiyası, retransmissiya və mesaj deduplikasiyası ilə xüsusi RPC framework-u qurdum',
        ],
      },
      kademlia: {
        name: 'Paylanmış Hash Table (Kademlia)',
        impact:
          'İstənilən açar O(log n) addıma tapılır və qovşaqlar gəlib-getdikcə tapılmağa davam edir: hər dəyər ən yaxın k qovşaqda saxlanılır.',
        date: 'Fev 2024',
        bullets: [
          'Peer təşkilatı üçün k-bucket marşrutlaşdırma cədvəlləri ilə XOR-əsaslı məsafə metriki tətbiq etdim',
          'Hədəf açarlara O(log n) addımda yaxınlaşan α paralel sorğulu iterativ node axtarışı qurdum',
          'Seed node-lardan marşrutlaşdırma cədvəllərinin doldurulması üçün qoşulma və bootstrap protokolu qurdum',
          'Nasazlıq tolerantlığı üçün k ən yaxın node-da açar-dəyər yenidən nəşri və ehtiyat saxlama əlavə etdim',
        ],
      },
      redis: {
        name: 'Redis Redesign',
        impact:
          'Hər yazı öz TTL-i ilə bitir, toplayıcı isə qatlar arasındakı asılı istinadları silir: oxumalar isti yolda gecikmə artmadan köhnəlmiş məlumat qaytarmağı dayandırır.',
        date: 'Dek 2025',
        bullets: [
          'Monolit cache-i iki laylı modelə çevirdim: key-subkey to id və id to value',
          'Məlumatların müddətini idarə etmək üçün TTL lifecycle nəzarəti tətbiq etdim',
          'Expired qeyd və asılı istinadları təmizləmək üçün garbage collection reallaşdırdım',
          'Paylanmış yüklərdə konsistensiyanı artırarkən aşağı latency-ni saxladım',
        ],
      },
    }),
    teaching: [
      {
        title: 'Verilənlər strukturları',
        skills: profile.teaching[0].skills,
      },
      {
        title: 'Veb tətbiqləri',
        skills: profile.teaching[1].skills,
      },
      {
        title: 'Proqram keyfiyyəti praktikada',
        skills: profile.teaching[2].skills,
      },
      {
        title: 'Diskret strukturlar',
        skills: profile.teaching[3].skills,
      },
      {
        title: 'Kompüter Elmlərinə giriş',
        skills: profile.teaching[4].skills,
      },
      {
        title: 'Kompüter təşkilatı',
        skills: profile.teaching[5].skills,
      },
      {
        title: 'Bankçılıqda süni intellekt',
        skills: 'Promptinq · Kontekst və sənədlər · Uzun çatlar · Səhvlərin tapılması',
      },
      {
        title: 'Generativ süni intellekt',
        skills: 'Modellər necə işləyir · Öyrətmə və fine-tuning · Embedding-lər · RAG',
      },
      {
        title: 'AI mühəndisliyi',
        skills: 'Modelin ətrafında nə var · Kontekst və alətlər · Cavabların yoxlanması',
      },
    ],
    reading: translateReading({
      remarque: {
        writer: 'Erix Maria Remark',
        titles: {
          quiet: 'Qərb cəbhəsində yenilik yoxdur',
          comrades: 'Üç yoldaş',
          arch: 'Zəfər tağı',
          spark: 'Həyat qığılcımı',
          time: 'Yaşamaq və ölmək zamanı',
          obelisk: 'Qara obelisk',
          heaven: 'Borc həyat',
          lisbon: 'Lissabon gecəsi',
          shadows: 'Cənnətdə kölgələr',
          promised: 'Vəd edilmiş torpaq',
        },
        about: {
          quiet:
            'Alman məktəblilərindən ibarət bir sinif Birinci Dünya müharibəsinin səngərlərinə yollanır.',
          comrades:
            'Üç veteran iyirminci illərin sonunda Almaniyada avtomobil emalatxanası işlədir; onlardan biri aşiq olur.',
          arch: 'Sənədsiz alman cərrahı müharibə ərəfəsində Parisdə gizlicə əməliyyat aparır.',
          spark: 'Alman konsentrasiya düşərgəsinin son həftələri, məhbusların gözü ilə.',
          time: 'Alman əsgəri rus cəbhəsindən məzuniyyətə, bombalanmış şəhərə gəlir.',
          obelisk:
            '1923-cü ilin hiperinflyasiyası dövründə Almaniyada gənc veteran qəbir daşları satır.',
          heaven:
            'Avtomobil yarışçısı və qalan vaxtını yaşamaq üçün sanatoriyadan çıxıb gedən qadın.',
          lisbon:
            '1942-ci ilin bir gecəsi: yad bir adam dinlənilmək müqabilində gəmiyə iki bilet verir.',
          shadows: 'Müharibənin son illərində Nyu-Yorkda alman mühacirləri.',
          promised: 'Son, yarımçıq qalmış roman: qaçqın 1944-cü ildə Nyu-Yorka gəlir.',
        },
        more: {
          quiet:
            'Paul Boymer və sinif yoldaşları müəllimlərinin təkidi ilə cəbhəyə könüllü gedirlər. Məzuniyyətə gələn Paul anlayır ki, evdə artıq yaddır.',
          comrades:
            'Robert Lokamp, Otto Kester və onların cəbhə yoldaşı emalatxananı və «Karl» adlı yarış avtomobilini bölüşürlər. Patrisiya Holmana sanatoriya lazım olanda Kester xərcini ödəmək üçün «Karl»ı satır.',
          arch: 'Ravik Parisdə özü kimi yersiz-yurdsuz qalmış aktrisa Joan Madu ilə yaxınlaşır. Sonra şəhərdə onun keçmişindən olan gestapoçu Xaake peyda olur və Ravik qisas almağa hazırlaşır.',
          spark:
            'Düşərgənin adı Mellerndir, baş qəhrəmanı isə yalnız nömrəsi ilə tanıyırlar: 509. Düşərgənin artıq işləyə bilməyənlərin göndərildiyi hissəsində o və daha bir neçə köhnə məhbus müqavimət göstərməyə başlayır.',
          time: 'Əsgər 1944-cü ildə üç həftəlik məzuniyyət alır və valideynlərinin evinin yerində xarabalıq tapır; valideynləri itkin düşüb. Onları axtararkən bir qızla rastlaşır və bu üç həftə elə həmin yaşamaq zamanına çevrilir.',
          obelisk:
            'Baş qəhrəman pulun gündən-günə dəyərdən düşdüyü kiçik bir şəhərdə qəbir daşları firmasında işləyir. Əlavə qazanc üçün ruhi xəstəxananın kilsəsində orqan çalır və orada müalicə alan gənc bir qadınla yaxınlaşır.',
          heaven:
            'Yarışçı keçmiş komanda yoldaşına baş çəkmək üçün İsveçrə Alplarındakı sanatoriyaya gəlir və vərəmli bir qadınla tanış olur. Qadın onunla Parisə gedir: həyatı qorumaq yox, xərcləmək niyyətindədir.',
          lisbon:
            'Yad adam özünü Yozef Şvars kimi təqdim edir: bu ad ona ölmüş bir adamın pasportu ilə birlikdə qalıb. O, arvadı Helenin dalınca Almaniyaya necə qayıtdığını və ikisinin Avropanı keçib Lissabona necə qaçdığını danışır.',
          shadows:
            'Hekayəçi Nyu-Yorka gəlir, rəsm tacirinin yanında iş tapır və bir manekençi qızla tanış olur. Roman Remarkın ölümündən sonra çıxıb: nəşriyyat onun bitirmədiyi əlyazmanı ixtisar edib yenidən işləyib.',
          promised:
            'Qaçqın həlak olmuş dostunun adı və pasportu ilə Nyu-Yorkun göründüyü Ellis adasında gözləyir. Bu, «Cənnətdə kölgələr» ilə eyni hekayədir, amma Remarkın qoyub getdiyi şəkildə: mətn onun kağızları əsasında bərpa olunub.',
        },
      },
    }),
    testimonials: [
      {
        name: 'Oliver Kennedy',
        title: 'Dosent, State University of New York at Buffalo',
        course: 'Verilənlər strukturları',
        headTA: true,
        quote:
          'Onu Project Manager və ya Team Lead vəzifəsinə qoyun, zəmanət verirəm ki, parlayacaq.',
        linkedin: 'https://www.linkedin.com/in/oliver-kennedy-04602217/',
      },
      {
        name: 'Jesse Hartloff',
        title: 'Tədris üzrə dosent, State University of New York at Buffalo',
        course: 'Veb tətbiqləri',
        quote:
          'O, təkcə materialın texniki tərəfini dərindən başa düşməklə kifayətlənmədi, həm də bu anlayışları çətinlik çəkən tələbələrə sadə şəkildə izah edə bildi.',
        linkedin: 'https://www.linkedin.com/in/jesse-hartloff-a8309212/',
      },
      {
        name: 'Carl Alphonce',
        title: 'Tədris üzrə professor, State University of New York at Buffalo',
        course: 'Proqram keyfiyyəti praktikada',
        quote:
          'O, sorğulara operativ cavab verirdi, tələbələr və kurs heyəti ilə peşəkar davranırdı və kursdakı bütün alətlər və proseslərdə texniki bacarıq nümayiş etdirirdi.',
        linkedin: 'https://www.linkedin.com/in/carl-alphonce-9b7b323/',
      },
      {
        name: 'Nasrin Akhter',
        title: 'Tədris üzrə assistent professor, State University of New York at Buffalo',
        course: 'Diskret strukturlar',
        quote:
          'Onun güclü iş etikası, müsbət münasibəti, peşəkarlığı və fədakarlığı məni heyran etdi. O, mütəşəkkil, səmərəli və zəhmətkeş bir assistent olduğunu sübut etdi.',
        linkedin: 'https://www.linkedin.com/in/nasrinakhter/',
      },
      {
        name: 'Sean Mackay',
        title: 'Kompüter elmləri üzrə assistent professor, University of Oklahoma',
        course: 'Kompüter Elmlərinə giriş',
        quote:
          'Riad əməkdaşlıq etdiyim ən yaxşı insanlardan biridir. Mürəkkəb anlayışları müxtəlif bacarıq səviyyələrinə sadə şəkildə çatdırmaq qabiliyyəti məni daima heyran edirdi.',
        linkedin: 'https://www.linkedin.com/in/sean-mackay-phd-784905140/',
      },
      {
        name: 'Farshad Ghanei',
        title: 'Tədris üzrə dosent, Illinois Institute of Technology',
        course: 'Kompüter təşkilatı',
        quote:
          'Riadın iş etikasını, bacarıqlarını, nəticələrini və ünsiyyət qabiliyyətini təsdiq edirəm. Onu istənilən işəgötürənə tövsiyə etməkdə tərəddüd etmirəm.',
        linkedin: 'https://www.linkedin.com/in/farshad-ghanei/',
      },
    ],
    labels: {
      nav: {
        experience: 'Təcrübə',
        projects: 'Layihələr',
        openSource: 'Açıq mənbə',
        teaching: 'Tədris',
        education: 'Təhsil',
        skills: 'Bacarıqlar',
        recommendations: 'Tövsiyələr',
        posts: 'Yazılar',
        connect: 'Əlaqə',
      },
      links: {
        writing: 'Yazılar',
        resume: 'CV',
        linkedin: 'LinkedIn',
        github: 'GitHub',
        email: 'E-poçt',
        heading: 'Keçidlər',
      },
      headings: {
        experience: 'Təcrübə',
        projects: 'Layihələr',
        openSource: 'Açıq mənbə',
        agentSkills: 'Agent skill-ləri',
        teaching: 'Tədris',
        education: 'Təhsil',
        skills: 'Texniki bacarıqlar',
        recommendations: 'Tövsiyələr',
        posts: 'Yazılar',
        reading: 'Mütaliə',
        connect: 'Əlaqə',
      },
      eyebrows: {
        experience: '2021-dən bu günə',
        projects: 'Əvvəlcə ən güclülər',
        openSource: 'Upstream-də qəbul olunub',
        skills: 'Alətlər',
        teaching: 'Tədris etdiyim kurslar',
        education: 'Kompüter elmləri, bakalavr',
        recommendations: 'Həmkarların rəyləri',
        posts: 'Yazılar',
        reading: 'Müəlliflər üzrə',
      },
      heroEyebrow: 'AI və Proqram Mühəndisi · Bakı, Azərbaycan',
      meta: {
        titleSuffix: 'AI və Proqram Mühəndisi, Bakı',
        description:
          'Riad Muxtarov: AI və proqram mühəndisi. Azərbaycan Beynəlxalq Bankında daxili AI infrastrukturunu qurur. Əvvəllər dövlət qurumları üçün Python və Linux xidmətləri yazıb, SUNY Buffalo-da müəllim assistentləri komandasına rəhbərlik edib.',
      },
      timeGreetings: {
        morning: 'Bakıdan sabahınız xeyir',
        afternoon: 'Bakıdan günortanız xeyir',
        evening: 'Bakıdan axşamınız xeyir',
        night: 'Bakıda gün batandan sonra',
      },
      connectTagline: 'Əlaqə saxlayaq.',
      connectLocation: 'Bakı, Azərbaycan',
      taRole: 'Tədris assistenti',
      headTARole: 'Baş tədris assistenti',
      simulate: 'Simulyasiya',
      projectDetails: 'Ətraflı',
      projectDemo: 'Xəritəni aç',
      projectFilm: 'Filmə bax',
      favoriteBook: 'Sevimli',
      mergedPrs: '{n} qəbul edilmiş PR',
      agentSkillsIntro:
        'Kodlaşdırma agentləri ilə istifadə etdiyim, özümün yazdığım skill-lər. Hər biri agentə tək bir işi necə görməyi izah edən SKILL.md faylı olan qovluqdur. Hamısı mənimdir, MIT lisenziyası ilə.',
      agentSkillSummaries: {
        'find-existing':
          'Agent alət yazmazdan əvvəl onun artıq mövcud olub-olmadığını yoxlayır. Oxşarını tapsa, göstərir və yazmağa başlamazdan əvvəl soruşur.',
        gate: 'Lint, build və testləri səssiz işə salır. Maşında yer açılmasını gözləyir, aşağı prioritetlə və iş limiti ilə işləyir, hər addım üçün bir PASS və ya FAIL sətri çıxarır.',
        preflight:
          'Hazır dəyişikliyi yoxlayır, commit və push edir, sonra CI-ı nəticəyə qədər izləyir.',
        premortem:
          'İşə başlamazdan əvvəl planın ən ehtimallı üç uğursuzluğunu adlandırır, hər birinin erkən əlaməti və ucuz yoxlaması ilə.',
        handoff:
          'Sessiyanın vəziyyətini diskə qarşı yoxlanmış şəkildə HANDOFF.md-yə yazır ki, yeni sessiya qaldığı yerdən davam etsin.',
        'browser-checks':
          'Səhifə yox, hökm qaytaran brauzer avtomatlaşdırması: hər iş üçün skript və ya brauzer MCP, sessiyada bir giriş.',
        'yt-brief':
          'YouTube linkini altyazılara əsasən natiqin fikirlərinin və mühakimələrinin qısa xülasəsinə çevirir.',
        'wait-what':
          'Yalnız əl ilə. Son mesajı sadə dillə və layihənin öz terminləri ilə yenidən izah etməyi xahiş edir.',
      },
      simLegends: {
        raft: 'Lider log qeydlərini AppendEntries RPC ilə replikasiya edir',
        kademlia: 'İterativ FIND_NODE axtarışı XOR məsafəsi ilə hədəfə yaxınlaşır',
        redis: 'TTL-ə əsaslanan ikiqat keş və garbage collection',
      },
      teachingRows: { tools: 'alətlər', topics: 'mövzular' },
      skillCategories: {
        Languages: 'Dillər',
        'AI & Agents': 'AI və agentlər',
        'Backend & Data': 'Backend və verilənlər',
        'Infra & Security': 'İnfra və təhlükəsizlik',
        'Programming Languages': 'Proqramlaşdırma dilləri',
        'Backend & Runtimes': 'Backend və Runtime',
        'AI, ML & Agentic Systems': 'AI, ML və Agent sistemləri',
        'Protocols, APIs & Messaging': 'Protokollar, API və Mesajlaşma',
        'Databases & Persistence': 'Verilənlər bazaları',
        'Cloud, Infrastructure & DevOps': 'Bulud, İnfrastruktur və DevOps',
        'Testing & Quality Assurance': 'Test və Keyfiyyət Təminatı',
      },
      terminal: {
        role1: 'Süni İntellekt üzrə Mühəndis @ ABB · Azərbaycan Beynəlxalq Bankı',
        role2: 'İT Rəhbəri @ Avropa Gənclər Parlamenti AZ',
        stat1: `${mergedTotal} qəbul edilmiş PR`,
        stat2: '500+ GitHub ulduzu',
        stat3: '1000+ tələbə tədris edilib',
        throughLine: 'Əsas fikir:',
        noProjectsLoaded: 'Layihələr yüklənməyib.',
        noManualEntry: '{who} üçün təlimat maddəsi yoxdur. Cəhd edin: man riad',
        openingResumePdf: '/resume.pdf açılır…',
        openingGithub: 'github.com/r14dd açılır...',
      },
      chrome: {
        skipToContent: 'Məzmuna keç',
        controls: 'İdarəetmə',
        openCommandPalette: 'Əmr paletini aç (⌘K)',
        selectLanguage: 'Dili seç',
        currentWorkTerminal: 'Cari iş terminalı',
        terminalCommandInput: 'Terminal əmr sahəsi',
        sectionNavigation: 'Bölmə naviqasiyası',
        commandSearchPlaceholder: 'Axtar və ya keç...',
        commandSearch: 'Əmr axtarışı',
        commandPaletteLabel: 'Əmr paleti',
        navigateGroup: 'Naviqasiya',
        projectsGroup: 'Layihələr',
        linksGroup: 'Keçidlər',
        actionsGroup: 'Əməliyyatlar',
        findGroup: 'Axtarış',
        toggleTheme: 'Temanı dəyiş',
        toggleSound: 'Səsi aç/bağla',
        copyEmail: 'E-poçtu kopyala',
        emailCopied: 'E-poçt kopyalandı',
        keyboardShortcutsLabel: 'Klaviatura qısayolları',
        matchesOnPage: 'Səhifədə uyğunluq: {count}',
        cmdHintNavigate: 'naviqasiya',
        cmdHintSelect: 'seç',
        cmdHintShortcuts: 'qısayollar',
        cmdHintClose: 'bağla',
        thisMenu: 'Bu menyu',
        jumpToSection: 'Bölməyə keç',
        then: 'sonra',
        closeOverlays: 'Pəncərəni bağla',
        leaveTerminalInput: 'Terminal sahəsindən çıx',
        previousMatch: 'Əvvəlki uyğunluq',
        nextMatch: 'Növbəti uyğunluq',
        closeLabel: 'Bağla',
        projectDetail: 'Layihə təfərrüatı',
        closeProjectDetail: 'Layihə təfərrüatını bağla',
        studentRecommendations: 'Tövsiyələr',
        linkedinProfileOf: '{name}: LinkedIn profili',
        prevSlide: 'Əvvəlki',
        nextSlide: 'Növbəti',
        slideOf: '{current} / {total}',
        carouselSlide: 'Slayd {n}',
        switchToLightMode: 'İşıqlı temaya keç',
        switchToDarkMode: 'Qaranlıq temaya keç',
        footerRights: 'Bütün hüquqlar qorunur.',
        footerColophon: 'Kolofon',
        resumePrint: 'Çap et',
        resumePdf: 'PDF yüklə',
        resumeBuiltFrom: 'mənbə',
        resumeBack: 'riad.cc',
        resumePageEnd: 'birinci səhifə burada bitir',
        carouselRole: 'karusel',
        slideRole: 'slayd',
      },
      tour: {
        cta: 'İlk dəfəsiniz? Qısa tur',
        title: 'Qısa tur',
        question: 'Sizi bura nə gətirib?',
        roles: { hiring: 'İşə götürürəm', engineer: 'Mühəndisəm', curious: 'Sadəcə baxıram' },
        skip: 'Keç',
        back: 'Geri',
        next: 'İrəli',
        done: 'Hazır',
        steps: {
          terminal: {
            title: 'Əsl terminal',
            text: 'help yazın. Əmrləri və onların ardıcıl birləşmələrini icra edir, bir az Rust isə WebAssembly-yə kompilyasiya olunub.',
          },
          experience: {
            title: 'Harada işləmişəm',
            text: 'Ən yenisi əvvəldə. Əsas iş: bankda AI infrastrukturu.',
          },
          projects: {
            title: 'Qurduqlarım',
            text: 'Təfərrüat üçün kartı açın. Raft layihəsi brauzerinizdə əsl konsensus klasteri işlədir.',
          },
          skills: {
            title: 'Nə ilə işləyirəm',
            text: 'Qatlara görə qruplaşdırılıb. Hər loqo real məhsul çıxardığım alətdir.',
          },
          teaching: {
            title: 'Tədris',
            text: 'İndi bank işçilərinə süni intellekt kursları keçirəm; ondan əvvəl Buffalo-da verilənlər strukturları üzrə iki il baş müəllim köməkçisi olmuşam.',
          },
          recommendations: {
            title: 'Başqalarının sözü ilə',
            text: 'Professorlardan və birgə işlədiyim insanlardan.',
          },
          connect: {
            title: 'Salam deyin',
            text: 'E-poçt, GitHub, LinkedIn. Ya da kağız təyyarə atın, birbaşa mənə çatır.',
          },
          resume: {
            title: 'İki səhifəlik versiya',
            text: 'CV bu saytda ayrıca səhifədir. Üç dildə iki vərəqə çap olunur.',
            link: '/az/resume/',
            linkLabel: 'CV-ni aç',
          },
          more: {
            title: 'Davamı var',
            text: 'Yazılar, saytın necə qurulduğu haqqında kolofon və eksperimentlər laboratoriyası. Qısayollar üçün ? basın.',
            link: '/writing/',
            linkLabel: 'Yazıları oxu',
          },
        },
      },
    },
    education: {
      title: 'State University of New York at Buffalo, Kompüter Elmləri üzrə Bakalavr',
      meta: 'Avq 2020 – May 2024 · Buffalo, NY',
      bullets: ['Mükafatlar: Baş Tədris Assistenti Mükafatı'],
    },
  },
};
