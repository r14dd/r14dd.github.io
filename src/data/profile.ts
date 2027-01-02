export type Project = {
  /** Stable key used to attach RU/AZ translations, never rendered. */
  id: string;
  name: string;
  tech: string[];
  date?: string;
  impact?: string;
  bullets: string[];
  /** A headline project: full-width card with its bullets open. */
  feature?: boolean;
  /** Two pictures shown side by side; they link to `links.demo`, else to the repo. */
  pictures?: { caption: string; items: { src: string; alt: string }[] };
  links?: {
    github?: string;
    /** Separate mobile-client repo, labelled with its repo name. */
    mobile?: string;
    demo?: string;
    film?: string;
    crates?: string;
    docs?: string;
  };
  /** `count` is typed here once, on the line after `api`: CI finds it there and refreshes it before each build. */
  badges?: { api: string; count: number; pillLabel: string; platform: string; link?: string }[];
};

export type OssBullet = { text: string; prs: number[]; advisories?: string[] };

export type OpenSource = {
  name: string;
  /** owner/repo; the bullets' PR numbers link to its pull pages. */
  repo: string;
  /** Merged-PR search for the repo, so the count stays checkable. */
  url: string;
  /** Merged upstream PRs; labels.mergedPrs renders it and the hero stat sums it. */
  merged: number;
  /** false keeps it off the résumé (site and hero count still include it). */
  onResume?: boolean;
  /** Bullets kept on the résumé, from the top; the site shows them all. */
  resumeBullets?: number;
  tech: string[];
  period: string;
  bullets: OssBullet[];
};

export type Teaching = {
  title: string;
  skills: string;
};

export type Testimonial = {
  name: string;
  title: string;
  course: string;
  headTA?: boolean;
  quote: string;
  linkedin?: string;
};

export type Shelf = {
  /** Stable key used to attach RU/AZ translations, never rendered. */
  id: string;
  writer: string;
  /** A book's `id` also names its cover, public/covers/<id>.jpg; `about` is one line on what it is about, `more` the two sentences its modal adds. */
  books: {
    id: string;
    title: string;
    year: number;
    about: string;
    more: string;
    favorite?: boolean;
  }[];
};

export type Profile = {
  hero: {
    name: string;
  };
  about: string;
  email: string;
  links: {
    resume: string;
    linkedin: string;
    github: string;
  };
  experience: {
    role: string;
    org: string;
    location: string;
    period: string;
    bullets: string[];
  }[];
  projects: Project[];
  openSource: OpenSource[];
  teaching: Teaching[];
  skills: {
    category: string;
    groups: { label: string; tier?: string; items: string[] }[];
  }[];
  testimonials: Testimonial[];
  /** Books read, one shelf per writer; a shelf lists its books oldest first. */
  reading: Shelf[];
  /** Resume-only facts. Everything else in the PDF comes from the fields above. */
  resume: {
    phone: string;
    /** Project ids to include, in order. The site shows all projects; the PDF fits two. */
    projects: string[];
    /** Bullets kept per role, by position in `experience`; every role is listed. */
    roleBullets: number[];
    /** Bullets kept per project, by position in `projects`. */
    projectBullets: number[];
    /** The CV's short skills list; the site shows the full one. */
    skills: { category: string; items: string[] }[];
  };
};

export const profile: Profile = {
  hero: {
    name: 'Riad Mukhtarov',
  },

  about:
    'builds the agent platform for 4,000 people at the International Bank of Azerbaijan, and the sandbox that contains it. Off the clock, he fixes bugs upstream in container runtimes and LLM gateways, and maintains open-source Rust tools of his own.',

  email: 'riad@riad.cc',

  links: {
    resume: '/resume/',
    linkedin: 'https://linkedin.com/in/riadmukhtarov',
    github: 'https://github.com/r14dd',
  },

  experience: [
    {
      role: 'Artificial Intelligence Engineer II',
      org: 'ABB - International Bank of Azerbaijan',
      location: 'Baku, Azerbaijan',
      period: 'Apr 2026 – Present',
      bullets: [
        "Leading development of the bank's internal agentic platform, built for 4,000 employees",
        'Isolated each agent action in a per-chat sandbox (NVIDIA OpenShell, Kata on OpenShift): no egress, Landlock, audit',
        'Built a 28-case LLM-as-judge eval (memory, language, safety, skills, tools) with regression detection, Langfuse datasets and an emailed report; 28/28 passing as of Oct 2026, and it caught web search blocked on the bank network',
        'Made it observable: Langfuse tracing per turn and GitLab CI with lint, ~1,700 backend tests and audit',
        'Kept data in the bank: guardrails on web search, server-side spend and token limits, ETL into Postgres',
        "Integrated LibreChat as the bank's chat front end with LDAP sign-in and service-desk forms in chat",
        'Serves users in Azerbaijani, Russian and English',
        'Write and send AI-Newsletter, a weekly issue since April 2026 to C-levels, departments and tribes: 17 issues so far',
      ],
    },
    {
      role: 'AI Engineering Instructor',
      org: 'Banking sector',
      location: 'Baku, Azerbaijan',
      period: 'Nov 2026 – Present',
      bullets: [
        'Teaching 2-, 5- and 10-week courses across AI Engineering, Generative AI and AI in Banking: RAG, embeddings, fine-tuning, RLHF, agent harnesses, golden-set evals',
        'Trained ~90 people: data analysts, technical staff, chapter leads, group leaders, section heads, branch managers',
      ],
    },
    {
      role: 'Head of IT',
      org: 'European Youth Parliament Azerbaijan',
      location: 'Baku, Azerbaijan',
      period: 'Feb 2026 – Present',
      bullets: [
        'Leading a team of 2 on the website and member tools; owning domains, hosting, email, access',
        'Coordinating the website renewal, internal platform improvements, and new technology rollouts',
        'Got the new website approved by the board before launch',
      ],
    },
    {
      role: 'Software Engineer',
      org: 'Ministry of Defense of the Republic of Azerbaijan',
      location: 'Baku, Azerbaijan',
      period: 'Jan 2025 – Jan 2026',
      bullets: [
        'Mandatory military service: built and maintained internal Linux and Python services (under NDA)',
      ],
    },
    {
      role: 'Information and Communication Technology (ICT) Assistant',
      org: 'COP29 United Nations Climate Change Conference',
      location: 'Baku, Azerbaijan',
      period: 'Oct 2024 – Nov 2024',
      bullets: [
        'Supported IT infrastructure for 500+ delegates under strict SLAs',
        'Resolved real-time infrastructure and hybrid session incidents under strict availability requirements',
        'Assisted with access control, device hardening, and secure system handling',
        'Collaborated with vendors and technical teams to ensure uninterrupted operations',
      ],
    },
    {
      role: 'Head Teaching Assistant: Data Structures',
      org: 'State University of New York at Buffalo',
      location: 'Buffalo, NY',
      period: 'Aug 2022 – May 2024',
      bullets: [
        'Taught data structures and algorithms in Scala and Java to ~1000 students; managed 20 TAs',
        'Coordinated course logistics with faculty',
        'Oversaw grading with emphasis on academic integrity',
        'Provided weekly reviews and debugging support to ~200 students',
      ],
    },
    {
      role: 'Software Engineer',
      org: 'EZ Pro Billing and Collection Inc.',
      location: 'New York, NY',
      period: 'Sep 2021 – May 2023',
      bullets: [
        'Built Python and MongoDB backends: authentication and a task-based point allocation system',
        'Optimized WebSockets for instant client sync; built ADA-compliant frontend components',
      ],
    },
  ],

  projects: [
    {
      id: 'caspian',
      name: 'Caspian: Measuring a Retreating Sea from Space',
      feature: true,
      tech: ['Python', 'JavaScript', 'Landsat', 'PyTorch', 'scikit-learn', 'Playwright'],
      impact:
        "Since 1995 the Caspian Sea has uncovered about 640 km² of seabed (±150) along Azerbaijan's coast. I measured it from free satellite images and built a map that shows every year from 1990 to 2026.",
      date: 'Dec 2026',
      bullets: [
        'Turned Landsat images from 37 summers into one water map a year; the images of each summer vote on every 60 m pixel',
        "Measured how far the water's edge has moved at named places, up to 1.4 km at Nərimanabad, while the sea level fell 2.59 m",
        'Extended it to the whole sea with more than 8,300 satellite scenes: about 22,600 km² of 1995 water was land by 2026 (±3,000)',
        'Checked the maps against outside data: the 2021 coastline is within one pixel of ESA WorldCover. The page also lists the checks that failed',
        'Built the page in plain HTML, CSS and JavaScript, in English and Azerbaijani: a year slider, three close-ups, and the water or land history of any spot you point at',
        'Trained two models: a PyTorch neural network you can run in the browser, and a scikit-learn forecast behind a what-if view of the sea falling up to 1 m more',
        'Made a two-minute narrated film, with every frame drawn in Python from the same maps and satellite photos',
        'Covered the page with 22 Playwright test suites and published the code, the methods and a full list of known limits',
      ],
      pictures: {
        caption:
          'Gizil-Aghaj bay in 1995 and 2026. Yellow is the 1995 shoreline, red is seabed uncovered since.',
        items: [
          { src: '/projects/caspian-1995.jpg', alt: 'Satellite view of Gizil-Aghaj bay in 1995' },
          { src: '/projects/caspian-2026.jpg', alt: 'The same view of Gizil-Aghaj bay in 2026' },
        ],
      },
      links: {
        demo: 'https://riad.cc/caspian/',
        film: 'https://riad.cc/caspian/#film',
        github: 'https://github.com/r14dd/caspian',
      },
    },
    {
      id: 'patent',
      name: 'patent',
      feature: true,
      tech: ['Rust', 'Tokio', 'Ollama', 'ratatui', 'fastembed'],
      impact:
        'Before you build a dev tool, find out whether someone already shipped it. Describe the idea in plain English; it searches 19 sources and reports only what it found, never that nothing exists.',
      date: 'Jun 2026',
      bullets: [
        'Rust CLI that checks if a dev tool exists: 19 concurrent adapters, 500+ GitHub stars, official ratatui showcase',
        'Independently ported to Go by a third-party developer and presented at a Leipzig Gophers meetup',
        'Designed integrity-scoped verdict system that never asserts absence, only reports what was found in sources checked',
        'Added interactive ratatui TUI with detail view, browser open, and structured JSON output for CI pipelines',
      ],
      pictures: {
        caption:
          'You type the idea as a sentence; patent answers with a verdict and the closest tools it found.',
        items: [
          {
            src: '/projects/patent-idea.png',
            alt: 'patent in a terminal with an idea typed in: fuzzy finder for searching files and text in the terminal',
          },
          {
            src: '/projects/patent-verdict.png',
            alt: 'The answer: a Saturated verdict above a ranked table of similar tools, scout and fzf first',
          },
        ],
      },
      links: {
        crates: 'https://crates.io/crates/patent',
        docs: 'https://docs.rs/patent',
        github: 'https://github.com/r14dd/patent',
      },
      badges: [
        {
          api: 'https://api.github.com/repos/r14dd/patent',
          count: 572,
          pillLabel: 'stars',
          platform: 'on GitHub',
          link: 'https://github.com/r14dd/patent',
        },
        {
          api: 'https://crates.io/api/v1/crates/patent',
          count: 1113,
          pillLabel: 'downloads',
          platform: 'on crates.io',
          link: 'https://crates.io/crates/patent',
        },
      ],
    },
    {
      id: 'quorumrag',
      name: 'QuorumRAG.rs: Consensus-Based RAG',
      tech: ['Rust', 'Ollama', 'Tokio'],
      impact:
        'Evidence reaches the answer only when at least two independent retrievers agree on it. Recalls 19 of 20 answers against 14 for the baseline.',
      date: 'May 2026',
      bullets: [
        'Built a multi-retriever ensemble with rank fusion and quorum filtering: 19/20 recall vs 14/20 baseline',
        'Published to crates.io as an installable Rust crate (cargo add quorumrag)',
        'Implemented overlapping chunk processing with 50% stride to prevent boundary-split answers',
        'Added parallel embedding with caching to optimize cold-start performance',
        'Clustered evidence via cosine-similarity centroids so the quorum vote operates on semantic groups rather than raw chunks',
      ],
      links: {
        crates: 'https://crates.io/crates/quorumrag',
        docs: 'https://docs.rs/quorumrag',
        github: 'https://github.com/r14dd/quorumRAG.rs',
      },
    },
    {
      id: 'tappad',
      name: 'TapPad: Tap-to-Pay for Desktop Games',
      tech: ['Rust', 'Tauri', 'ESP32', 'Xsolla', 'WebSocket'],
      impact:
        'Tap a card on a USB NFC pad, pay inside the game window, get the item: tap-to-pay for desktop games built on Xsolla. Built at the Xsolla Baku GameTech Hackathon with a 5-person team.',
      date: 'Sep 2026',
      bullets: [
        'Built the Rust (axum) server: per-card spending limits, order creation against the Xsolla Pay Station sandbox, API key kept server-side behind a PaymentProvider trait with Xsolla and Mock implementations',
        'Integrated Xsolla checkout as an iframe inside a Tauri 2 desktop game client, polling order status to completion',
        'Wired ESP32 + RC522 NFC firmware through a Rust serial-to-WebSocket bridge into a shared tappad-protocol crate with Rust and JS client SDKs',
        '114 Rust tests, clippy pedantic, no unwrap/expect/panic outside tests, CI running fmt, clippy, and cargo audit',
      ],
      links: {
        github: 'https://github.com/xsolla-baku-gametech-hackathon/team-InlandEmpire',
      },
    },
    {
      id: 'aicell',
      name: 'aicell+: Self-Service App for a Mobile Operator',
      tech: ['Django', 'Celery', 'Gemini', 'Milvus', 'React Native'],
      impact:
        'Self-service app for a mobile operator that shows each subscriber, in manats, where they overpay and fixes it in one tap through Laya, a voice assistant in Azerbaijani and English. The Expo mobile client lives in a separate repo.',
      date: 'Oct 2026',
      bullets: [
        'Built Laya, an LLM voice assistant that throws away any answer carrying a number the backend did not supply',
        'Added usage insights: eight detectors read per-day and per-app usage, catch repeat pack buys, overage, unused data and short balances before renewal, and price the fix from the live catalogue as a card with a one-tap action',
        'Built the Django REST backend: billing, tariffs, packs, SIM and credit products behind 86 documented endpoints, with one row-locked, idempotent code path for every balance change',
        "Built Laya's plan, narrate and done endpoints: the LLM picks the intent and words the sentence, the backend supplies every number",
        'Added a Gemini support assistant with a Milvus knowledge base and per-subscriber memory, streaming replies over SSE and answering voice notes with speech',
        'Built the Expo / React Native client with on-device speech-to-text and TTS, running every voice task through the same code path as a manual tap',
      ],
      links: {
        github: 'https://github.com/r14dd/aicell-api',
        mobile: 'https://github.com/r14dd/aicell-mobile',
      },
    },
    {
      id: 'almostaykhan',
      name: 'almostAykhan: ABB Bank RAG Chatbot',
      tech: ['Python', 'FastAPI', 'OpenAI', 'FAISS', 'Docker'],
      impact:
        "A chatbot that says 'Bunu bilmirəm' (I don't know) rather than guess: it answers only from ABB Bank's public content, in three languages.",
      date: 'May 2026',
      bullets: [
        'Built a two-service RAG pipeline (gateway + QA) that scrapes, chunks, and indexes bank pages via FAISS',
        'Implemented multilingual support across Azerbaijani, English, and Russian with prompt injection blocking',
        "Applied distance-gated out-of-scope detection to prevent hallucination, returning 'Bunu bilmirəm' for off-topic queries",
        'Added SQLite observability and Chart.js query analytics dashboard for monitoring chatbot usage',
      ],
      links: {
        github: 'https://github.com/r14dd/almostAykhan',
      },
    },
    {
      id: 'matchsentinel',
      name: 'MatchSentinel: Transaction Monitoring Platform',
      tech: ['Java', 'Spring Boot', 'RabbitMQ', 'PostgreSQL', 'Docker'],
      impact:
        'A transaction RabbitMQ delivers twice is still counted once in reporting: event-driven scoring and notifications, safe to reprocess.',
      date: 'Jan 2026',
      bullets: [
        'Designed event-driven architecture for scoring, notifications, and reporting',
        'Built async processing with RabbitMQ and safe reprocessing',
        'Implemented per-service databases with Liquibase migrations and environment-based configuration',
        'Deployed to AWS EC2 with Docker Compose, Linux networking, and public endpoints',
      ],
      links: {
        github: 'https://github.com/r14dd/matchsentinel',
      },
    },
    {
      id: 'fplbot',
      name: 'fplbot: Fantasy Premier League Squad Optimizer',
      tech: ['Python', 'Fantasy Premier League', 'Markdown'],
      impact:
        'Fantasy Premier League assistant for the terminal: pulls live data from the public FPL API, projects points for every player, and picks the best legal squad, captain and transfers over a 5-gameweek horizon. Python stdlib only, no dependencies, no credentials.',
      date: 'Sep 2026',
      bullets: [
        'Projects points per player per gameweek as shrunk points-per-90 × expected minutes × fixture multiplier × availability, summed over the horizon: a transparent heuristic, not ML',
        'Builds the squad greedily, then improves it by local search with paired swaps, since the budget couples every position; enforces squad quotas, three per club and every legal formation',
        'Writes a weekly Markdown report (XI, captain, bench order, ranked transfers) with --lock, --exclude and --budget overrides and a disk cache that keeps weekly runs off the API',
      ],
      links: {
        github: 'https://github.com/r14dd/fplbot',
      },
    },
    {
      id: 'raft',
      name: 'Raft-Based Consensus Algorithm',
      tech: ['Go', 'UDP', 'Protobuf'],
      impact:
        'A cluster that keeps serving through leader crashes and network partitions: up to ⌊n/2⌋ nodes can fail without a committed entry being lost.',
      date: 'May 2024',
      bullets: [
        'Handled node failures and network partitions while tolerating up to ⌊n/2⌋ server failures',
        'Implemented leader election with randomized timeouts and term-based logical clocks to prevent split votes',
        'Built log replication via AppendEntries RPC with consistency checks and quorum-based commitment',
        'Enforced safety guarantees ensuring elected leaders always contain all previously committed entries',
        'Designed custom RPC framework over UDP with Protobuf serialization, retransmission, and message deduplication',
      ],
    },
    {
      id: 'kademlia',
      name: 'Distributed Hash Table (Kademlia)',
      tech: ['Go', 'TCP', 'Protobuf'],
      impact:
        'Any key is found in O(log n) hops and stays findable as nodes join and leave, with every value held on the k closest peers.',
      date: 'Feb 2024',
      bullets: [
        'Implemented XOR-based distance metric with k-bucket routing tables for peer organization',
        'Built iterative node lookup with α concurrent queries refining toward target keys in O(log n) hops',
        'Designed join and bootstrap protocol for routing table population from seed nodes',
        'Added key-value republishing and redundant storage across k closest nodes for fault tolerance',
      ],
    },
    {
      id: 'redis',
      name: 'Redis Redesign',
      tech: ['Rust', 'Tokio', 'Redis'],
      impact:
        'Every entry expires on its TTL and dangling cross-layer references are collected, so reads stop returning stale data at no cost to the hot path.',
      date: 'Dec 2025',
      bullets: [
        'Replaced a monolithic cache with two layers: key-subkey to id mapping and id to value storage',
        'Applied TTL lifecycle control to expire stale entries predictably',
        'Implemented garbage collection to remove expired entries and dangling cross-layer references',
        'Preserved low-latency access while improving consistency in distributed workloads',
      ],
    },
  ],
  teaching: [
    {
      title: 'Data Structures',
      skills: 'Java · Algorithms & Complexity · Scala · Git · Data Structures',
    },
    {
      title: 'Web Applications',
      skills: 'Python · Flask · FastAPI · REST APIs · HTTP(S) · Back-End Web Development',
    },
    {
      title: 'Software Quality in Practice',
      skills: 'Git · Linux · GDB · QA Engineering · Code Coverage · Trello · Make',
    },
    {
      title: 'Discrete Structures',
      skills: 'Logic · Proofs · Discrete Mathematics',
    },
    {
      title: 'Introduction to Computer Science',
      skills: 'Python',
    },
    {
      title: 'Computer Organization',
      skills: 'MIPS Assembly · SystemVerilog · Computer Architecture',
    },
    {
      title: 'AI in Banking',
      skills: 'Prompting · Context & Documents · Long Chats · Catching Mistakes',
    },
    {
      title: 'Generative AI',
      skills: 'How Models Work · Training & Fine-Tuning · Embeddings · RAG',
    },
    {
      title: 'AI Engineering',
      skills: 'What Sits Around the Model · Context & Tools · Testing Answers',
    },
  ],
  skills: [
    {
      category: 'Programming Languages',
      groups: [{ label: '', items: ['Rust', 'Python', 'TypeScript', 'C'] }],
    },
    {
      category: 'Backend & Runtimes',
      groups: [
        {
          label: '',
          items: [
            'Axum',
            'Actix-web',
            'Tokio',
            'ratatui',
            'FastAPI',
            'Django',
            'Celery',
            'Flask',
            'Node.js',
          ],
        },
      ],
    },
    {
      category: 'AI, ML & Agentic Systems',
      groups: [
        {
          label: '',
          items: [
            'LangGraph',
            'LangChain',
            'Deep Agents',
            'MCP',
            'A2A',
            'Langfuse',
            'OpenAI API',
            'Anthropic API',
            'Gemini',
            'Google Cloud (Vertex AI / Gemini: speech APIs)',
            'FAISS',
            'Milvus',
            'RAG',
            'MLflow',
            'Ollama',
            'LangSmith',
            'NVIDIA OpenShell',
          ],
        },
      ],
    },
    {
      category: 'Protocols, APIs & Messaging',
      groups: [
        {
          label: '',
          items: [
            'gRPC',
            'RESTful APIs',
            'GraphQL',
            'WebSockets',
            'WebRTC',
            'Server-Sent Events',
            'LDAP',
            'Apache Kafka',
            'RabbitMQ',
          ],
        },
      ],
    },
    {
      category: 'Databases & Persistence',
      groups: [
        { label: '', items: ['PostgreSQL', 'MySQL', 'SQLite', 'MongoDB', 'Redis', 'pgvector'] },
      ],
    },
    {
      category: 'Cloud, Infrastructure & DevOps',
      groups: [
        {
          label: '',
          items: [
            'AWS',
            'Supabase',
            'Docker',
            'Kubernetes',
            'OpenShift',
            'Kata Containers',
            'GitHub Actions',
            'GitLab CI/CD',
            'Linux',
            'Linux namespaces & cgroups',
            'seccomp-BPF',
            'OpenTelemetry',
          ],
        },
      ],
    },
    {
      category: 'Testing & Quality Assurance',
      groups: [
        { label: '', items: ['Pytest', 'rstest', 'Playwright', 'Jest', 'Selenium', 'Postman'] },
      ],
    },
  ],
  openSource: [
    {
      name: 'MLflow',
      repo: 'mlflow/mlflow',
      url: 'https://github.com/mlflow/mlflow/pulls?q=is%3Apr+author%3Ar14dd+is%3Amerged',
      merged: 9,
      tech: ['Python', 'AI Gateway'],
      period: 'Sep – Nov 2026',
      bullets: [
        {
          text: "Fixed streamed tool calls in the AI Gateway's Anthropic, Gemini, LiteLLM and Bedrock adapters: parallel calls shared one index, so OpenAI-style clients lost or merged all but the first",
          prs: [26269, 26270, 26526],
        },
        {
          text: 'Fixed Gemini replies that silently dropped text or tool calls, and Anthropic and Gemini tool calls reported as finish_reason "stop", ending agent loops early',
          prs: [26109, 26446, 26390],
        },
        {
          text: 'Reported Bedrock prompt-cache tokens in gateway usage, which hid cache hits',
          prs: [26835],
        },
        {
          text: 'Kept traced string outputs that look like JSON as strings in the SQL store and OTLP export, so re-scoring stored traces returns what the app returned',
          prs: [26968, 27085],
        },
      ],
    },
    {
      name: 'youki',
      repo: 'youki-dev/youki',
      url: 'https://github.com/youki-dev/youki/pulls?q=is%3Apr+author%3Ar14dd+is%3Amerged',
      merged: 5,
      tech: ['Rust', 'OCI runtime', 'cgroups'],
      period: 'Sep – Nov 2026',
      bullets: [
        {
          text: 'Fixed a D-Bus socket opened without SOCK_CLOEXEC leaking its fd into containers under systemd cgroups',
          prs: [3744],
        },
        {
          text: 'Fixed rootless create succeeding while the process stayed outside its requested cgroup: it now fails with the permission error',
          prs: [3803],
        },
      ],
    },
    {
      name: 'MCP Rust SDK',
      repo: 'modelcontextprotocol/rust-sdk',
      url: 'https://github.com/modelcontextprotocol/rust-sdk/pulls?q=is%3Apr+author%3Ar14dd+is%3Amerged',
      merged: 2,
      tech: ['Rust', 'MCP', 'Streamable HTTP'],
      period: 'Dec 2026',
      bullets: [
        {
          text: 'Made the HTTP server reject duplicate session id and protocol version headers, which silently used the first value',
          prs: [1668],
        },
      ],
    },
    {
      name: 'actix-web',
      repo: 'actix/actix-web',
      url: 'https://github.com/actix/actix-web/pulls?q=is%3Apr+author%3Ar14dd+is%3Amerged',
      merged: 5,
      tech: ['Rust', 'HTTP'],
      period: 'Dec 2026',
      bullets: [
        {
          text: 'Made Cache-Control directive names match case-insensitively, so No-Store no longer parses as an unknown extension',
          prs: [4558],
        },
        {
          text: 'Kept the query string on the actix-files trailing-slash redirect: /dir?x=1 no longer loses its parameters',
          prs: [4564],
        },
        {
          text: 'Fixed actix-http returning an empty body for an HTTP/1.1 response with no Content-Length or chunked encoding: it now reads until the server closes the connection',
          prs: [4601],
        },
        {
          text: 'Fixed actix-http closing a keep-alive connection after an empty response while the next request was already queued',
          prs: [4597],
        },
        {
          text: 'Made actix-files replace control characters in the Content-Disposition filename',
          prs: [4583],
        },
        {
          text: 'Reported two vulnerabilities privately, both fixed and published as advisories with me credited as reporter: an awc request kept its explicit server address across a cross-origin redirect and could reach the wrong server (high, fixed in awc 3.11.3), and actix-http did not bound chunk extension and trailer bytes, so they got past payload size limits (medium, fixed in actix-http 3.23.2)',
          prs: [],
          advisories: ['GHSA-9pph-vqmg-8283', 'GHSA-whjw-r68g-gpmf'],
        },
      ],
    },
    {
      name: 'a2a-python',
      repo: 'a2aproject/a2a-python',
      url: 'https://github.com/a2aproject/a2a-python/pulls?q=is%3Apr+author%3Ar14dd+is%3Amerged',
      merged: 1,
      tech: ['Python', 'SQLAlchemy'],
      period: 'Dec 2026',
      bullets: [
        {
          text: 'Made database table creation safe when replicas initialize at once: the ones that lost the race failed with duplicate-key or duplicate-table errors',
          prs: [1660],
        },
      ],
    },
  ],

  resume: {
    phone: '+994 (50) 899-8676',
    projects: ['patent', 'quorumrag', 'aicell', 'tappad', 'raft'],
    roleBullets: [8, 2, 1, 1, 1, 1, 2],
    projectBullets: [3, 2, 3, 2, 2],
    skills: [
      { category: 'Languages', items: ['Python', 'Rust', 'TypeScript', 'C'] },
      {
        category: 'AI & Agents',
        items: [
          'LangGraph',
          'LangChain',
          'RAG',
          'Guardrails',
          'MCP',
          'A2A',
          'OpenAI/Anthropic/Gemini APIs',
          'Ollama',
        ],
      },
      {
        category: 'LLMOps',
        items: ['Milvus', 'FAISS', 'MLflow', 'Langfuse', 'LangSmith', 'OpenTelemetry'],
      },
      {
        category: 'Backend & Data',
        items: [
          'FastAPI',
          'Django',
          'Celery',
          'Node.js',
          'Axum',
          'Tokio',
          'WebSockets',
          'SSE',
          'PostgreSQL',
          'Redis',
          'MongoDB',
        ],
      },
      {
        category: 'Infra & Security',
        items: [
          'Docker',
          'Kubernetes',
          'OpenShift',
          'Kata Containers',
          'AWS',
          'GitLab CI',
          'namespaces, cgroups, seccomp',
        ],
      },
    ],
  },

  testimonials: [
    {
      name: 'Oliver Kennedy',
      title: 'Associate Professor, State University of New York at Buffalo',
      course: 'Data Structures',
      headTA: true,
      quote:
        'Put him into a Project Manager/Team Lead role, and I guarantee to you that he will shine.',
      linkedin: 'https://www.linkedin.com/in/oliver-kennedy-04602217/',
    },
    {
      name: 'Jesse Hartloff',
      title: 'Associate Professor of Teaching, State University of New York at Buffalo',
      course: 'Web Applications',
      quote:
        'He not only demonstrated a great technical understanding of the content but was able to explain these concepts in a simple manner to students who were struggling to apply the material.',
      linkedin: 'https://www.linkedin.com/in/jesse-hartloff-a8309212/',
    },
    {
      name: 'Carl Alphonce',
      title: 'Professor of Teaching, State University of New York at Buffalo',
      course: 'Software Quality in Practice',
      quote:
        'He was very responsive to requests, professional in all his interactions with students and course staff, and technically competent in all the tools and processes covered in the course.',
      linkedin: 'https://www.linkedin.com/in/carl-alphonce-9b7b323/',
    },
    {
      name: 'Nasrin Akhter',
      title: 'Assistant Professor of Teaching, State University of New York at Buffalo',
      course: 'Discrete Structures',
      quote:
        'I was impressed by his strong work ethic, positive attitude, professionalism, and dedication. He proved himself to be an organized, efficient, and hardworking TA.',
      linkedin: 'https://www.linkedin.com/in/nasrinakhter/',
    },
    {
      name: 'Sean Mackay',
      title: 'Assistant Professor of Computer Science, University of Oklahoma',
      course: 'Introduction to Computer Science',
      quote:
        'Riad is one of the best individuals I have ever had the opportunity to work with. His ability to communicate complex concepts to a range of skill levels continually impressed me.',
      linkedin: 'https://www.linkedin.com/in/sean-mackay-phd-784905140/',
    },
    {
      name: 'Farshad Ghanei',
      title: 'Associate Teaching Professor, Illinois Institute of Technology',
      course: 'Computer Organization',
      quote:
        "I attest to Riad's work ethics, skill, performance, and communication. I do not hesitate to recommend Riad to any employer.",
      linkedin: 'https://www.linkedin.com/in/farshad-ghanei/',
    },
  ],

  reading: [
    {
      id: 'remarque',
      writer: 'Erich Maria Remarque',
      books: [
        {
          id: 'quiet',
          title: 'All Quiet on the Western Front',
          year: 1929,
          about: 'A class of German schoolboys goes to the trenches of the First World War.',
          more: 'Paul Bäumer and his classmates enlist at the urging of their teacher, Kantorek. On home leave Paul finds that the town he grew up in no longer feels like his.',
        },
        {
          id: 'comrades',
          title: 'Three Comrades',
          year: 1936,
          about: 'Three veterans run a garage in late-1920s Germany; one of them falls in love.',
          more: 'Robert Lohkamp, Otto Köster and Gottfried Lenz share the workshop and a racing car they call Karl. When Patrice Hollmann needs a sanatorium, Köster sells Karl to pay for it.',
        },
        {
          id: 'arch',
          title: 'Arch of Triumph',
          year: 1945,
          about: 'A German surgeon without papers operates in secret in Paris on the eve of war.',
          more: 'Ravic falls in with Joan Madou, an actress as adrift in Paris as he is. Then Haake, the Gestapo man from his past, turns up in the city, and Ravic starts planning revenge.',
        },
        {
          id: 'spark',
          title: 'Spark of Life',
          year: 1952,
          about: 'The last weeks of a German concentration camp, seen by its prisoners.',
          more: 'The camp is Mellern, and the man at the centre is known only by his number, 509. In the Little Camp, where prisoners too weak to work are sent, he and a few other veterans begin to resist.',
        },
        {
          id: 'time',
          title: 'A Time to Love and a Time to Die',
          year: 1954,
          about: 'A German soldier comes home on leave from the Russian front to a bombed city.',
          more: "Ernst Graeber gets three weeks of leave in 1944 and finds his parents' house gone and his parents missing. Searching for them he meets Elisabeth Kruse, and the three weeks become the time to love of the title.",
        },
        {
          id: 'obelisk',
          title: 'The Black Obelisk',
          year: 1956,
          about: 'A young veteran sells tombstones through the German hyperinflation of 1923.',
          more: 'Ludwig Bodmer works for the firm of Heinrich Kroll and Sons in the town of Werdenbrück, where money loses value by the day. He earns extra playing the organ in the chapel of an asylum, and grows close to a patient who calls herself Isabelle.',
        },
        {
          id: 'heaven',
          title: 'Heaven Has No Favorites',
          year: 1961,
          about: 'A racing driver and a woman who leaves a sanatorium to live the time she has.',
          more: 'Clerfayt comes to a sanatorium in the Swiss Alps to visit his former co-driver and meets Lillian, who has tuberculosis. She leaves with him for Paris, set on spending her life rather than saving it.',
        },
        {
          id: 'lisbon',
          title: 'The Night in Lisbon',
          year: 1962,
          about:
            'One night in 1942, a stranger trades two ship tickets for a listener to his story.',
          more: "The stranger calls himself Josef Schwarz, a name that came with a dead man's passport. His story is of going back into Germany for his wife Helen, and of their flight across Europe to Lisbon.",
          favorite: true,
        },
        {
          id: 'shadows',
          title: 'Shadows in Paradise',
          year: 1971,
          about: 'German exiles in New York during the last years of the war.',
          more: "Robert Ross arrives in New York, finds work with an art dealer and meets Natasha. The novel came out after Remarque's death, cut and reworked by its publisher from a manuscript he never finished.",
        },
        {
          id: 'promised',
          title: 'The Promised Land',
          year: 1998,
          about: 'His last novel, left unfinished: a refugee arrives in New York in 1944.',
          more: "Ludwig Sommer, carrying a dead friend's name and passport, is held on Ellis Island within sight of New York. This is the same story as Shadows in Paradise as Remarque left it, reconstructed from his papers.",
        },
      ],
    },
  ],
};
